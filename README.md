# RepoLaunch Studio

An AI-powered developer workspace that helps GitHub newcomers discover original, portfolio-worthy project ideas and transform them into complete repository blueprints with live READMEs, starter file structures, milestone checklists, and launch kits.

Built by [@metahub31](https://github.com/metahub31).

## Why RepoLaunch Studio?

Starting a GitHub portfolio often stalls at two moments: deciding *what* to build beyond generic tutorial clones, and turning an idea into a clean, well-documented repository. **RepoLaunch Studio** brings both steps into one focused workspace:

- **AI Concept Generator**: Choose a technical domain, repository scope, and optional interest prompt to generate three original, non-cliché project ideas powered by Gemini.
- **4-Tab Repository Workbench**:
  - **Blueprint & Milestones**: Review the problem statement, four-layer system architecture, and an interactive checklist whose progress saves locally in your browser.
  - **README Studio**: Edit GitHub-flavored Markdown side-by-side with a live rendered preview, apply quick AI polish edits with undo support, and copy or download `README.md`.
  - **Starter Files**: Inspect and download realistic boilerplate files (`.gitignore`, `.env.example`, `package.json`, `README.md`, and core entry files).
  - **Git Launch Kit**: Copy customized Git initialization and first-push commands for your GitHub handle, along with a 160-character repository description, topic tags, and a launch post draft.
- **Curated Starter Library**: Explore three pre-built flagship blueprints (*PulseDiff*, *PromptBench Lab*, and *QueryLens*) immediately with no setup required.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons
- **Backend**: Express server with Vite dev middleware
- **AI Integration**: Server-side `@google/genai` SDK (`gemini-4-hydrogen`) with structured JSON schema outputs
- **Persistence**: Browser `localStorage` for saved blueprints, milestone progress, and README edits

## Getting Started Locally

### Prerequisites

- Node.js 20+
- A Gemini API key

### Installation

```bash
git clone https://github.com/metahub31/repolaunch-studio.git
cd repolaunch-studio
npm install
```

### Environment Setup

Copy the example environment file and add your Gemini API key:

```bash
cp .env.example .env
```

Edit `.env`:

```env
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
```

### Run the App

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Express + Vite full-stack development server on port 3000 |
| `npm run build` | Build the production frontend bundle into `dist/` |
| `npm run lint` | Type-check the project with TypeScript (`tsc --noEmit`) |
| `npm run start` | Run the server in production |

## Project Structure

- `server.ts` — Express server handling `/api/ideas/generate`, `/api/blueprint/expand`, and `/api/readme/refine`
- `src/App.tsx` — Studio shell, blueprint sidebar, search filter, and `localStorage` persistence
- `src/components/IdeaGenerator.tsx` — Domain/scope ideation form, concept cards, and starter template gallery
- `src/components/Workbench.tsx` — Four-tab repository workbench (Blueprint, README Studio, Starter Files, Git Launch Kit)
- `src/components/MarkdownPreview.tsx` — Safe, live GitHub-flavored Markdown renderer
- `src/data/starterLibrary.ts` — Curated flagship blueprints (*PulseDiff*, *PromptBench Lab*, *QueryLens*)
- `src/types/studio.ts` — Shared TypeScript types

## Security Notes

- All Gemini API calls run exclusively on the server (`server.ts`). The API key is never exposed to the browser.
- `.gitignore` excludes `.env*` files (while keeping `.env.example`) so secrets are never accidentally committed.

## License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
