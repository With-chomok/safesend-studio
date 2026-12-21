import { FLAGGED_TERMS, type Severity } from "./words";

export interface Match {
  start: number;
  end: number;
  original: string;
  fix: string;
  category: string;
  severity: Severity;
  label: string;
}

const SEVERITY_WEIGHT: Record<Severity, number> = { high: 34, medium: 16, low: 7 };

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

interface PatternRule {
  regex: RegExp;
  fix: string;
  category: string;
  severity: Severity;
  label: string;
  validate?: (value: string) => boolean;
}

const PATTERNS: PatternRule[] = [
  {
    regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
    fix: "[address removed]",
    category: "Contact details",
    severity: "high",
    label: "Email address",
  },
  {
    regex: /\b(?:https?:\/\/|www\.)[^\s<>"')]+/gi,
    fix: "[link removed]",
    category: "Links & handles",
    severity: "medium",
    label: "External link",
  },
  {
    regex: /\+?\d[\d\s().-]{7,}\d/g,
    fix: "[number removed]",
    category: "Contact details",
    severity: "high",
    label: "Phone-like number",
    validate: (value) => {
      const digits = value.replace(/\D/g, "");
      return digits.length >= 9 && digits.length <= 15;
    },
  },
  {
    regex: /@[A-Za-z0-9_.]{2,}/g,
    fix: "[handle removed]",
    category: "Links & handles",
    severity: "medium",
    label: "Social handle",
  },
];

export function scanMessage(text: string): Match[] {
  if (!text) return [];
  const claimed: Array<{ start: number; end: number }> = [];
  const matches: Match[] = [];
  const overlaps = (start: number, end: number) =>
    claimed.some((r) => start < r.end && end > r.start);

  for (const rule of PATTERNS) {
    rule.regex.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = rule.regex.exec(text)) !== null) {
      const original = m[0];
      const start = m.index;
      const end = start + original.length;
      if (rule.validate && !rule.validate(original)) continue;
      if (overlaps(start, end)) continue;
      claimed.push({ start, end });
      matches.push({
        start,
        end,
        original,
        fix: rule.fix,
        category: rule.category,
        severity: rule.severity,
        label: rule.label,
      });
    }
  }

  // Longest phrases first so "phone number" wins over "phone".
  const terms = [...FLAGGED_TERMS].sort((a, b) => b.term.length - a.term.length);
  for (const entry of terms) {
    const regex = new RegExp(`(?<![A-Za-z0-9])${escapeRegExp(entry.term)}(?![A-Za-z0-9])`, "gi");
    let m: RegExpExecArray | null;
    while ((m = regex.exec(text)) !== null) {
      const start = m.index;
      const end = start + m[0].length;
      if (overlaps(start, end)) continue;
      claimed.push({ start, end });
      matches.push({
        start,
        end,
        original: m[0],
        fix: entry.fix,
        category: entry.category,
        severity: entry.severity,
        label: entry.term,
      });
    }
  }

  return matches.sort((a, b) => a.start - b.start);
}

function matchCase(text: string, match: Match): string {
  const { original, fix } = match;
  if (fix.startsWith("[")) return fix;
  const letters = original.replace(/[^A-Za-z]/g, "");
  if (letters.length > 1 && letters === letters.toUpperCase()) return fix.toUpperCase();
  // Capitalise only at the start of a sentence, so proper nouns mid-sentence
  // ("on WhatsApp") become lowercase replacements ("on this inbox").
  const before = text.slice(0, match.start).trimEnd();
  const sentenceStart = before === "" || /[.!?\n]$/.test(before);
  if (sentenceStart && /^[A-Z]/.test(original)) {
    return fix.charAt(0).toUpperCase() + fix.slice(1);
  }
  return fix;
}

export function applyFixes(text: string, matches: Match[]): string {
  let result = text;
  for (const match of [...matches].sort((a, b) => b.start - a.start)) {
    result =
      result.slice(0, match.start) +
      matchCase(text, match) +
      result.slice(match.end);
  }
  return result;
}

export function riskScore(matches: Match[]): number {
  const raw = matches.reduce((sum, m) => sum + SEVERITY_WEIGHT[m.severity], 0);
  return Math.min(100, raw);
}

export function riskLevel(score: number): "safe" | "low" | "medium" | "high" {
  if (score === 0) return "safe";
  if (score < 25) return "low";
  if (score < 60) return "medium";
  return "high";
}
