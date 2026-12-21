# SafeSend Studio — Fiverr Message Checker

Check your message for words that commonly trigger Fiverr warnings **before** you send it, and rewrite them into safe, professional, on-platform wording in one click.

**Live site:** https://safesend-studio.vercel.app/

## Features

- **224 flagged terms** across contact details, messaging apps, social profiles, outside payment, other marketplaces, review requests and off-platform phrases — each with a safe replacement
- **Pattern detection** for email addresses, external links, phone-like numbers and @handles
- **Live scanning** with highlighted preview, risk score ring and per-category safety report
- **Fix one or fix all**, with undo, copy-to-clipboard and character-limit tracking
- **8 ready templates** — first update, progress update, revision update, delivery message, follow-up, meeting follow-up, extension request and thank-you closing
- **Dark / light theme**, fully responsive, glassmorphism design
- **100% private** — everything runs in the browser, no message ever leaves the device

## Tech stack

- Next.js 15 (App Router, static export)
- TypeScript
- Pure CSS design system (no UI library)
- Vercel deployment (auto-deploy on every push to `main`)

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build        # static export into ./out
```

## A note on safety

Fiverr does not publish its official filter list, so no checker can promise a message will never be flagged. SafeSend covers the terms and patterns most commonly reported by sellers and rewrites them into on-platform wording. It is a safety aid — not a way to move communication or payment outside Fiverr. Keep every discussion and transaction on the platform to protect your account.

---

Developed by **Dipol Das Chomok**
