"use client";

import { useMemo, useRef, useState } from "react";
import { FLAGGED_TERMS, CATEGORIES } from "@/lib/words";
import { TEMPLATES, type MessageTemplate } from "@/lib/templates";
import { scanMessage, applyFixes, riskScore, riskLevel, type Match } from "@/lib/scanner";

const RISK_COPY = {
  safe: { label: "Safe to send", text: "No flagged words found. This message looks clean." },
  low: { label: "Low risk", text: "A few mild terms found. Fixing them is still a good idea." },
  medium: { label: "Medium risk", text: "Some terms may trigger a warning. Fix them before sending." },
  high: { label: "High risk", text: "Strong warning triggers found. Please fix these before sending." },
} as const;

export default function Checker() {
  const [text, setText] = useState("");
  const [activeTemplate, setActiveTemplate] = useState<MessageTemplate | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [toast, setToast] = useState("");
  const [copied, setCopied] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const matches = useMemo(() => scanMessage(text), [text]);
  const score = riskScore(matches);
  const level = riskLevel(score);
  const limit = activeTemplate?.limit ?? 2500;
  const overLimit = text.length > limit;
  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const categoryCount = new Set(matches.map((m) => m.category)).size;

  const grouped = useMemo(() => {
    const map = new Map<string, Match[]>();
    for (const m of matches) {
      const list = map.get(m.category) ?? [];
      list.push(m);
      map.set(m.category, list);
    }
    return [...map.entries()];
  }, [matches]);

  function showToast(message: string) {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2600);
  }

  function pushHistory() {
    setHistory((h) => [...h.slice(-19), text]);
  }

  function selectTemplate(template: MessageTemplate) {
    pushHistory();
    setActiveTemplate(template);
    setText(template.content);
    showToast(`Template loaded: ${template.name}`);
  }

  function fixAll() {
    if (!matches.length) return;
    pushHistory();
    setText(applyFixes(text, matches));
    showToast(`${matches.length} flagged item${matches.length > 1 ? "s" : ""} fixed. Message is clean now.`);
  }

  function fixOne(match: Match) {
    pushHistory();
    setText(applyFixes(text, [match]));
    showToast(`Fixed: "${match.original}"`);
  }

  async function copyText() {
    if (!text.trim()) {
      showToast("Nothing to copy yet. Write a message first.");
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    showToast(matches.length ? "Copied. Note: flagged words are still in this message." : "Clean message copied. Ready to send on Fiverr.");
    setTimeout(() => setCopied(false), 2000);
  }

  function undo() {
    setHistory((h) => {
      if (!h.length) return h;
      setText(h[h.length - 1]);
      return h.slice(0, -1);
    });
  }

  function clearAll() {
    if (!text) return;
    pushHistory();
    setText("");
    setActiveTemplate(null);
    showToast("Editor cleared.");
  }

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
  }

  function scanNow() {
    if (!text.trim()) {
      showToast("Write or paste a message first, then scan.");
      return;
    }
    showToast(
      matches.length
        ? `${matches.length} flagged item${matches.length > 1 ? "s" : ""} found. See the safety report.`
        : "All clear. No flagged words found."
    );
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  const ringCircumference = 2 * Math.PI * 34;

  return (
    <>
      <div className="bg-orbs" aria-hidden="true"><span /><span /><span /></div>

      <header className="topbar">
        <a className="brand" href="#">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none"><path d="M12 2.5 4.5 5v6c0 4.8 3.2 8.4 7.5 10.5C16.3 19.4 19.5 15.8 19.5 11V5L12 2.5Z" fill="currentColor" opacity=".22" /><path d="M12 2.5 4.5 5v6c0 4.8 3.2 8.4 7.5 10.5C16.3 19.4 19.5 15.8 19.5 11V5L12 2.5Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /><path d="m8.8 11.8 2.2 2.2 4.3-4.6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </span>
          <span className="brand-text">SafeSend <strong>Studio</strong></span>
          <span className="version">v1.0</span>
        </a>
        <div className="topbar-actions">
          <span className="privacy-pill"><span className="dot" /> 100% private — runs in your browser</span>
          <button className="icon-btn" type="button" onClick={toggleTheme} aria-label="Toggle light and dark theme" title="Toggle theme">
            {theme === "dark" ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z" /></svg>
            )}
          </button>
        </div>
      </header>

      <main className="wrap">
        <section className="hero">
          <p className="eyebrow">Fiverr Message Checker</p>
          <h1>Send it safe.<br /><span className="grad">Keep your account safe.</span></h1>
          <p className="hero-sub">
            Paste your message before sending it on Fiverr. SafeSend instantly highlights words that
            commonly trigger Fiverr warnings — contact details, outside payment, other platforms and
            review requests — and rewrites them into safe, professional wording.
          </p>
          <div className="hero-stats">
            <div className="stat"><strong>{FLAGGED_TERMS.length}+</strong><span>terms &amp; patterns checked</span></div>
            <div className="stat"><strong>{TEMPLATES.length}</strong><span>ready message templates</span></div>
            <div className="stat"><strong>0</strong><span>data sent to any server</span></div>
          </div>
        </section>

        <section className="layout">
          <aside className="panel templates-panel">
            <div className="panel-head">
              <h2>Templates</h2>
              <p>Pick one to load it into the editor</p>
            </div>
            <ul className="template-list">
              {TEMPLATES.map((template) => (
                <li key={template.name}>
                  <button
                    type="button"
                    className={`template-btn${activeTemplate?.name === template.name ? " active" : ""}`}
                    onClick={() => selectTemplate(template)}
                  >
                    <span>{template.name}</span>
                    <span className="template-meta">{template.limit} chars</span>
                  </button>
                </li>
              ))}
            </ul>
            <div className="tip-box">
              <strong>Pro tip</strong>
              <p>Keep every discussion and transaction inside Fiverr. A safe message protects your account and your order.</p>
            </div>
          </aside>

          <section className="panel editor-panel">
            <div className="panel-head row">
              <div>
                <h2>Your message</h2>
                <p>{activeTemplate ? `Template: ${activeTemplate.name}` : "Write or paste your message below"}</p>
              </div>
              <div className="char-box">
                <span className={`char-count${overLimit ? " over" : ""}`}>{text.length} / {limit}</span>
                <div className="char-bar"><span style={{ width: `${Math.min(100, (text.length / limit) * 100)}%` }} className={overLimit ? "over" : ""} /></div>
              </div>
            </div>

            <div className="editor-shell">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={14}
                spellCheck
                placeholder={"Hi there, I hope you are doing well. Regarding your latest instructions, I've completed the following updates:\n\n01. ...\n02. ...\n\nPlease have a look and let me know your thoughts.\n\nBest regards,"}
              />
              {overLimit && <div className="over-limit">Character limit reached for this template. Please shorten the message.</div>}
            </div>

            <div className="actions">
              <button className="btn btn-primary" type="button" onClick={scanNow}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
                Scan message
              </button>
              <button className="btn btn-fix" type="button" onClick={fixAll} disabled={!matches.length}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m5 13 4 4L19 7" /></svg>
                Fix all{matches.length ? ` (${matches.length})` : ""}
              </button>
              <button className="btn btn-ghost" type="button" onClick={copyText}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
                {copied ? "Copied" : "Copy"}
              </button>
              <button className="btn btn-ghost" type="button" onClick={undo} disabled={!history.length}>Undo</button>
              <button className="btn btn-ghost btn-danger-ghost" type="button" onClick={clearAll}>Clear</button>
            </div>

            <div className="preview-block">
              <div className="preview-head">
                <h3>Live preview</h3>
                <div className="legend">
                  <span><i className="swatch sev-high" />High risk</span>
                  <span><i className="swatch sev-medium" />Medium</span>
                  <span><i className="swatch sev-low" />Low</span>
                </div>
              </div>
              <div className={`preview${text ? "" : " empty"}`}>
                {text ? renderPreview(text, matches) : "Your highlighted message will appear here as you type."}
              </div>
            </div>
          </section>

          <aside className="panel results-panel" ref={resultsRef}>
            <div className="panel-head">
              <h2>Safety report</h2>
              <p>Updates live while you type</p>
            </div>

            <div className={`risk-card ${level}`}>
              <div className="risk-ring" aria-hidden="true">
                <svg viewBox="0 0 80 80">
                  <circle className="ring-bg" cx="40" cy="40" r="34" />
                  <circle
                    className="ring-fg"
                    cx="40" cy="40" r="34"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringCircumference - (score / 100) * ringCircumference}
                  />
                </svg>
                <strong>{score}</strong>
              </div>
              <div>
                <p className="risk-label">{text ? RISK_COPY[level].label : "Ready when you are"}</p>
                <p className="risk-text">{text ? RISK_COPY[level].text : "Paste a message or pick a template to start checking."}</p>
              </div>
            </div>

            <div className="mini-stats">
              <div><strong>{matches.length}</strong><span>flagged</span></div>
              <div><strong>{wordCount}</strong><span>words</span></div>
              <div><strong>{categoryCount}</strong><span>categories</span></div>
            </div>

            <div className="result-list">
              {matches.length === 0 ? (
                <div className="empty-state">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2.5 4.5 5v6c0 4.8 3.2 8.4 7.5 10.5C16.3 19.4 19.5 15.8 19.5 11V5L12 2.5Z" /><path d="m8.8 11.8 2.2 2.2 4.3-4.6" /></svg>
                  <p>Nothing flagged. Your message looks clean.</p>
                </div>
              ) : (
                grouped.map(([category, items]) => (
                  <div key={category} className="result-group">
                    <h4>{category} <span>{items.length}</span></h4>
                    {items.map((match) => (
                      <div key={`${match.start}-${match.end}`} className={`result-item sev-${match.severity}`}>
                        <div className="result-main">
                          <p className="result-term">
                            <s>{match.original}</s>
                            <span className="arrow">→</span>
                            <strong>{match.fix}</strong>
                          </p>
                          <p className="result-meta">{match.severity} risk · {match.label}</p>
                        </div>
                        <button type="button" className="fix-one" onClick={() => fixOne(match)}>Fix</button>
                      </div>
                    ))}
                  </div>
                ))
              )}
            </div>

            <details className="word-bank">
              <summary>View the full word bank ({FLAGGED_TERMS.length} terms)</summary>
              <div className="word-bank-body">
                {CATEGORIES.map((category) => (
                  <div key={category}>
                    <h5>{category}</h5>
                    <p>{FLAGGED_TERMS.filter((t) => t.category === category).map((t) => t.term).join(" · ")}</p>
                  </div>
                ))}
                <div>
                  <h5>Patterns</h5>
                  <p>email addresses · external links · phone-like numbers · @handles</p>
                </div>
              </div>
            </details>
          </aside>
        </section>

        <section className="how">
          <div className="how-card"><span>01</span><h3>Paste or pick a template</h3><p>Start from a ready template or paste the exact message you were about to send.</p></div>
          <div className="how-card"><span>02</span><h3>See every risky word</h3><p>Flagged terms are highlighted by risk level, with the category and a safe replacement.</p></div>
          <div className="how-card"><span>03</span><h3>Fix, copy, send</h3><p>Apply one fix or fix everything at once, copy the clean message and send it with confidence.</p></div>
        </section>

        <footer className="footer">
          <p className="disclaimer">
            Fiverr does not publish its official filter list, so no checker can promise a message will never be
            flagged. SafeSend covers the terms and patterns most commonly reported by sellers and rewrites them
            into on-platform wording — it is a safety aid, not a way to move communication or payment outside Fiverr.
          </p>
          <p className="credit">Developed by <strong>Dipol Das Chomok</strong></p>
        </footer>
      </main>

      <div className={`toast${toast ? " show" : ""}`} role="status" aria-live="polite">{toast}</div>
    </>
  );
}

function renderPreview(text: string, matches: Match[]) {
  if (!matches.length) return text;
  const parts: React.ReactNode[] = [];
  let cursor = 0;
  matches.forEach((match, i) => {
    if (match.start > cursor) parts.push(text.slice(cursor, match.start));
    parts.push(
      <mark key={i} className={`hl sev-${match.severity}`} title={`${match.category} — fix: ${match.fix}`}>
        {text.slice(match.start, match.end)}
      </mark>
    );
    cursor = match.end;
  });
  if (cursor < text.length) parts.push(text.slice(cursor));
  return parts;
}
