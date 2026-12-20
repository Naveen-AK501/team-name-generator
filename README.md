# Callsign — Random Team Name Generator

A fast, tactile web app for generating clever team names for **hackathons** and **sports leagues**. Pick a theme (**Tech**, **Space**, **Food**, or **All Themes**), tune the tone, optionally weave in a custom word, pin favorites, and shortlist names with teammate voting and export.

---

## Features

- **Theme Studio**: Dedicated word banks and curated puns for **Tech**, **Space**, **Food**, and cross-theme **All Themes** mashups. Each theme subtly shifts the app’s visual accent.
- **Hackathon & Sports Modes**: Generate names tailored for hackathons, sports leagues, or both together.
- **Tone Controls**: Switch between **Clever**, **Bold**, and **Short** styles, with an optional **Alliteration** boost.
- **Custom Keyword Weaving**: Safely inject your city, mascot, or product word into generated names with live input validation.
- **Pin, Swap & Remix**: Keep winning names pinned across rolls, swap out a single card, or remix new variations inspired by any card.
- **Keyboard Friendly**: Press `Space` anywhere outside inputs to roll a fresh batch.
- **Shortlist & Voting**: Save favorites locally (`localStorage`), upvote contenders, add notes, filter/search, and export as **TXT**, **CSV**, or **JSON**.
- **Recent Rolls**: Quickly restore any of your last 10 generated batches.
- **Shareable Links**: Copy a URL encoding your exact theme, category, tone, keyword, and alliteration settings.
- **Resilient UX**: React Error Boundary, clipboard copy fallback, safe storage wrappers, and accessible ARIA states.

---

## Tech Stack

- **React 18** + **TypeScript** (strict mode)
- **Vite 6**
- **Vanilla CSS** design system with custom properties and responsive layouts
- **Lucide React** icons
- **Vitest** unit tests

---

## Project Structure

```text
team-name-generator/
├── .env.example          # Environment variable placeholders
├── .gitignore
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
└── src/
    ├── main.tsx          # Entry point with ErrorBoundary
    ├── App.tsx           # Layout, shortcuts, and theme syncing
    ├── index.css         # Design system tokens, themes, and animations
    ├── config/
    │   └── env.ts        # Validated Vite env configuration
    ├── types/
    │   └── generator.ts  # Shared TypeScript interfaces
    ├── data/
    │   └── wordBanks.ts  # Curated Tech, Space & Food word banks
    ├── lib/
    │   ├── nameEngine.ts # Procedural name, mashup, & remix engine
    │   ├── validation.ts # Keyword sanitization & validation
    │   ├── storage.ts    # Safe localStorage helpers
    │   └── clipboard.ts  # Clipboard copy fallback & export download
    ├── hooks/
    │   └── useGenerator.ts
    └── components/
        ├── ErrorBoundary.tsx
        ├── Header.tsx
        ├── ControlPanel.tsx
        ├── NameCard.tsx
        ├── ResultsSection.tsx
        ├── ShortlistDrawer.tsx
        ├── HistoryBar.tsx
        └── Toast.tsx
```

---

## Getting Started

### Prerequisites

- **Node.js** 18+ (20 or 22 recommended)
- **npm** 9+

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and adjust any defaults you like:

```bash
cp .env.example .env.local
```

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_APP_NAME` | `Callsign` | Display name used in the header and page title |
| `VITE_DEFAULT_THEME` | `tech` | Initial theme (`tech`, `space`, `food`, `mix`) |
| `VITE_DEFAULT_CATEGORY` | `hackathon` | Initial category (`hackathon`, `sports`, `both`) |
| `VITE_DEFAULT_BATCH_SIZE` | `6` | Default names per roll (`1`, `3`, `6`, `9`) |
| `VITE_MAX_SAVED_NAMES` | `50` | Maximum names allowed in the shortlist |
| `VITE_AI_API_ENDPOINT` | *(empty)* | Optional backend proxy URL for future AI mode |
| `VITE_AI_API_KEY` | *(placeholder)* | Placeholder only — never commit real keys |

> The app runs **100% locally** out of the box with no API keys required.

### 3. Run Locally

```bash
npm run dev
```

Open the local URL printed by Vite (default: `http://localhost:5173`).

---

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run typecheck` | Run TypeScript type checks without emitting files |
| `npm test` | Run unit tests with Vitest |

---

## Security Notes

- Never commit `.env` or `.env.local` files containing real credentials.
- `.gitignore` excludes `node_modules/`, `dist/`, `.env*`, logs, editor configs, and OS files.
- No secrets or tokens are embedded in source code or documentation.
