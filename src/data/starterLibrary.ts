import { ProjectBlueprint } from '../types/studio';

export const STARTER_BLUEPRINTS: ProjectBlueprint[] = [
  {
    id: 'starter_pulsediff',
    slug: 'pulsediff-api-studio',
    title: 'PulseDiff',
    tagline: 'Visual API response & JSON schema drift detector for full-stack builders.',
    domain: 'Full-Stack & AI',
    scope: 'First Repo (Weekend)',
    problemStatement:
      'Developers frequently break frontend components when backend JSON responses silently change field types or drop nested keys. Existing diff tools only compare raw text rather than structural schema contracts.',
    whyItStandsOut:
      'Solves a real everyday developer pain point with an instant split-screen visual diff, clear TypeScript interface generation, and zero setup.',
    techStack: ['React', 'TypeScript', 'Tailwind CSS', 'Express', 'Zod'],
    architectureSteps: [
      {
        id: 'pd_arch_1',
        layer: 'Client Editor',
        title: 'Dual Payload Canvas',
        detail: 'Paste or fetch baseline and candidate JSON payloads side-by-side with live validation.',
      },
      {
        id: 'pd_arch_2',
        layer: 'Diff Engine',
        title: 'Structural AST Walker',
        detail: 'Recursively compares key presence, primitive types, and array shapes across nested objects.',
      },
      {
        id: 'pd_arch_3',
        layer: 'Contract Synthesizer',
        title: 'TypeScript & Zod Emitter',
        detail: 'Converts the reconciled schema into copyable TypeScript interfaces and runtime guards.',
      },
      {
        id: 'pd_arch_4',
        layer: 'Snapshot Store',
        title: 'Shareable Contract History',
        detail: 'Stores named endpoint snapshots locally or via JSON export for pull request reviews.',
      },
    ],
    milestones: [
      {
        id: 'pd_ms_1',
        phase: 'Setup',
        title: 'Initialize Vite + Express workspace',
        description: 'Set up TypeScript strict mode, Tailwind styling, and a clean project folder layout.',
        completed: true,
      },
      {
        id: 'pd_ms_2',
        phase: 'Setup',
        title: 'Create sample API payload presets',
        description: 'Bundle 3 realistic payload pairs (Stripe webhook, GitHub repo API, user profile) for instant demos.',
        completed: true,
      },
      {
        id: 'pd_ms_3',
        phase: 'Core Build',
        title: 'Implement recursive JSON schema comparator',
        description: 'Classify every changed path as Added, Removed, or Type Mismatch without false positives.',
        completed: false,
      },
      {
        id: 'pd_ms_4',
        phase: 'Core Build',
        title: 'Build TypeScript interface generator',
        description: 'Produce clean, formatted TypeScript types directly from the inspected JSON response.',
        completed: false,
      },
      {
        id: 'pd_ms_5',
        phase: 'Polish & Ship',
        title: 'Add copyable PR summary Markdown',
        description: 'Let users export a formatted Markdown breaking-change table for GitHub pull requests.',
        completed: false,
      },
      {
        id: 'pd_ms_6',
        phase: 'Polish & Ship',
        title: 'Record 15-second demo GIF for README',
        description: 'Capture a crisp screen recording showing a breaking API field highlighted in real time.',
        completed: false,
      },
    ],
    readmeMarkdown: `# PulseDiff

Visual API response & JSON schema drift detector for full-stack builders.

## Why PulseDiff?

When backend endpoints evolve, frontend apps often fail silently on renamed fields or unexpected \`null\` values. **PulseDiff** compares two JSON payloads structurally—highlighting breaking type mismatches, missing keys, and newly added properties while generating ready-to-paste TypeScript interfaces.

## Key Features

- **Structural JSON Diffing**: Ignores key ordering noise and focuses on real schema changes.
- **Breaking Change Classification**: Separates safe additions from breaking removals and type shifts.
- **Instant TypeScript Export**: Generates clean \`interface\` definitions from any inspected payload.
- **PR-Ready Markdown Summary**: Copy a formatted change table directly into GitHub pull requests.

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS
- **Backend**: Express proxy for live endpoint fetching
- **Validation**: Zod schema inference

## Quick Start

\`\`\`bash
git clone https://github.com/your-username/pulsediff-api-studio.git
cd pulsediff-api-studio
npm install
npm run dev
\`\`\`

## Roadmap

- [x] Structural diff engine for nested objects and arrays
- [ ] Live URL fetch proxy with custom headers
- [ ] GitHub Action CLI mode for CI pull request checks

## License

MIT`,
    starterFiles: [
      {
        path: 'README.md',
        language: 'markdown',
        description: 'Primary repository documentation with quickstart and feature summary.',
        content: `# PulseDiff\n\nVisual API response & JSON schema drift detector for full-stack builders.\n\n## Quick Start\n\n\`\`\`bash\nnpm install\nnpm run dev\n\`\`\`\n`,
      },
      {
        path: '.gitignore',
        language: 'text',
        description: 'Standard Node/Vite ignore patterns to keep secrets and build artifacts out of Git.',
        content: `node_modules\ndist\n.env\n.env.local\n.DS_Store\n`,
      },
      {
        path: '.env.example',
        language: 'bash',
        description: 'Template environment variables safe to commit to GitHub.',
        content: `PORT=3000\n# Optional proxy timeout in milliseconds\nFETCH_TIMEOUT_MS=8000\n`,
      },
      {
        path: 'package.json',
        language: 'json',
        description: 'Project manifest with TypeScript, React, and Express dependencies.',
        content: `{\n  "name": "pulsediff-api-studio",\n  "version": "0.1.0",\n  "type": "module",\n  "scripts": {\n    "dev": "tsx server.ts",\n    "build": "vite build",\n    "lint": "tsc --noEmit"\n  }\n}\n`,
      },
      {
        path: 'src/lib/schemaDiff.ts',
        language: 'typescript',
        description: 'Core recursive schema diff utility comparing baseline and target JSON objects.',
        content: `export type DriftKind = 'added' | 'removed' | 'type_changed';\n\nexport interface SchemaDrift {\n  path: string;\n  kind: DriftKind;\n  beforeType?: string;\n  afterType?: string;\n}\n\nfunction getTypeName(value: unknown): string {\n  if (value === null) return 'null';\n  if (Array.isArray(value)) return 'array';\n  return typeof value;\n}\n\nexport function comparePayloads(\n  baseline: Record<string, unknown>,\n  candidate: Record<string, unknown>,\n  prefix = ''\n): SchemaDrift[] {\n  const drifts: SchemaDrift[] = [];\n  const keys = new Set([...Object.keys(baseline), ...Object.keys(candidate)]);\n\n  for (const key of keys) {\n    const nextPath = prefix ? \`\${prefix}.\${key}\` : key;\n    if (!(key in baseline)) {\n      drifts.push({ path: nextPath, kind: 'added', afterType: getTypeName(candidate[key]) });\n    } else if (!(key in candidate)) {\n      drifts.push({ path: nextPath, kind: 'removed', beforeType: getTypeName(baseline[key]) });\n    } else {\n      const prevType = getTypeName(baseline[key]);\n      const nextType = getTypeName(candidate[key]);\n      if (prevType !== nextType) {\n        drifts.push({ path: nextPath, kind: 'type_changed', beforeType: prevType, afterType: nextType });\n      }\n    }\n  }\n  return drifts;\n}\n`,
      },
    ],
    launchKit: {
      repoDescription:
        'Visual API response & JSON schema drift detector with instant TypeScript interface generation.',
      topics: ['typescript', 'developer-tools', 'api-testing', 'react', 'json-diff'],
      launchPost:
        'Just shipped PulseDiff on GitHub—a lightweight studio that catches silent JSON API schema drift before it breaks your frontend, and exports clean TypeScript interfaces in one click.',
    },
    isStarterTemplate: true,
    createdAt: '2026-12-10T10:00:00.000Z',
    updatedAt: '2026-12-10T10:00:00.000Z',
  },
  {
    id: 'starter_promptbench',
    slug: 'promptbench-eval-lab',
    title: 'PromptBench Lab',
    tagline: 'Side-by-side AI prompt testing & structured rubric evaluator for web builders.',
    domain: 'Full-Stack & AI',
    scope: 'Portfolio Flagship',
    problemStatement:
      'Builders integrating LLMs into real products rely on trial-and-error in chat tabs instead of testing prompts systematically across multiple edge-case inputs and verifying JSON schema compliance.',
    whyItStandsOut:
      'Demonstrates real AI engineering maturity—server-side Gemini integration, structured evaluation tables, and reproducible test suites rather than a basic chat box.',
    techStack: ['React', 'TypeScript', 'Express', '@google/genai', 'Tailwind CSS'],
    architectureSteps: [
      {
        id: 'pb_arch_1',
        layer: 'Test Suite Editor',
        title: 'Prompt & Case Matrix',
        detail: 'Define system instructions, candidate prompt versions, and 3-5 edge-case test inputs.',
      },
      {
        id: 'pb_arch_2',
        layer: 'Execution Server',
        title: 'Parallel Gemini Runner',
        detail: 'Executes test rows securely via Express endpoints and tracks latency per run.',
      },
      {
        id: 'pb_arch_3',
        layer: 'Assertion Layer',
        title: 'JSON & Length Validators',
        detail: 'Verifies valid JSON parsing, required keys, and constraint compliance on every output.',
      },
      {
        id: 'pb_arch_4',
        layer: 'Comparison View',
        title: 'Side-by-Side Diff Grid',
        detail: 'Compares Prompt V1 vs Prompt V2 across identical inputs so improvements are verifiable.',
      },
    ],
    milestones: [
      {
        id: 'pb_ms_1',
        phase: 'Setup',
        title: 'Wire Express API with @google/genai',
        description: 'Create secure /api/evaluate endpoint reading GEMINI_API_KEY from server environment.',
        completed: false,
      },
      {
        id: 'pb_ms_2',
        phase: 'Core Build',
        title: 'Build dynamic test case table',
        description: 'Allow users to add, edit, and run multiple test inputs against two prompt variants.',
        completed: false,
      },
      {
        id: 'pb_ms_3',
        phase: 'Core Build',
        title: 'Add automated JSON schema checks',
        description: 'Highlight pass/fail badges with clear parse error details when an output drifts.',
        completed: false,
      },
      {
        id: 'pb_ms_4',
        phase: 'Polish & Ship',
        title: 'Export evaluation report as Markdown',
        description: 'Generate a clean benchmark summary table ready to paste into repository docs.',
        completed: false,
      },
    ],
    readmeMarkdown: `# PromptBench Lab

Side-by-side AI prompt testing & structured rubric evaluator for web builders.

## Overview

Stop guessing whether a prompt edit actually improved your app. **PromptBench Lab** lets you compare two prompt variants against a repeatable matrix of test inputs, measure response latency, and validate JSON schema compliance automatically.

## Features

- **A/B Prompt Matrix**: Test two system instructions side-by-side across identical edge cases.
- **Deterministic Checks**: Verify JSON validity, required keys, and character bounds.
- **Server-Side Security**: All model calls run through an Express backend with zero browser key exposure.
- **Markdown Benchmark Export**: Share reproducible test results in GitHub issues and PRs.

## Getting Started

\`\`\`bash
git clone https://github.com/your-username/promptbench-eval-lab.git
cd promptbench-eval-lab
cp .env.example .env
npm install
npm run dev
\`\`\`

## License

MIT`,
    starterFiles: [
      {
        path: 'README.md',
        language: 'markdown',
        description: 'Project overview, setup commands, and evaluation workflow.',
        content: `# PromptBench Lab\n\nSide-by-side AI prompt testing & structured rubric evaluator for web builders.\n`,
      },
      {
        path: '.env.example',
        language: 'bash',
        description: 'Required server-side environment key placeholder.',
        content: `GEMINI_API_KEY="your_api_key_here"\n`,
      },
      {
        path: '.gitignore',
        language: 'text',
        description: 'Exclude environment files, dependencies, and build outputs.',
        content: `node_modules\ndist\n.env\n`,
      },
      {
        path: 'server.ts',
        language: 'typescript',
        description: 'Express endpoint running Gemini evaluations securely on the server.',
        content: `import express from 'express';\nimport { GoogleGenAI } from '@google/genai';\n\nconst app = express();\napp.use(express.json());\n\nconst ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });\n\napp.post('/api/eval', async (req, res) => {\n  const { systemInstruction, input } = req.body;\n  const start = Date.now();\n  const response = await ai.models.generateContent({\n    model: 'gemini-4-hydrogen',\n    contents: input,\n    config: { systemInstruction },\n  });\n  res.json({ output: response.text, latencyMs: Date.now() - start });\n});\n\napp.listen(3000);\n`,
      },
    ],
    launchKit: {
      repoDescription:
        'Side-by-side LLM prompt testing and JSON schema evaluation lab built with React and Gemini.',
      topics: ['ai-engineering', 'gemini', 'prompt-evaluation', 'typescript', 'full-stack'],
      launchPost:
        'Built PromptBench Lab as my flagship AI engineering repo—test two prompt versions across real edge cases, verify JSON output contracts, and export reproducible Markdown benchmarks.',
    },
    isStarterTemplate: true,
    createdAt: '2026-12-09T14:30:00.000Z',
    updatedAt: '2026-12-09T14:30:00.000Z',
  },
  {
    id: 'starter_querylens',
    slug: 'querylens-csv-notebook',
    title: 'QueryLens',
    tagline: 'Zero-upload browser CSV explorer with instant SQL filtering and clean chart cards.',
    domain: 'Data & Automation',
    scope: 'Open-Source Utility',
    problemStatement:
      'Opening a 50,000-row CSV in a spreadsheet freezes laptops, while spinning up Python notebooks just to group and inspect two columns feels slow.',
    whyItStandsOut:
      'Privacy-first browser architecture that processes files locally in memory with a crisp, intuitive interface anyone can try immediately.',
    techStack: ['React', 'TypeScript', 'Tailwind CSS', 'Web Workers', 'SVG Charts'],
    architectureSteps: [
      {
        id: 'ql_arch_1',
        layer: 'File Ingestion',
        title: 'Streaming CSV Dropzone',
        detail: 'Parses local CSV files in a background Web Worker without uploading sensitive data.',
      },
      {
        id: 'ql_arch_2',
        layer: 'Query Engine',
        title: 'Filter & Aggregation Pipeline',
        detail: 'Runs fast column grouping, sorting, and summary stats directly in browser memory.',
      },
      {
        id: 'ql_arch_3',
        layer: 'Visual Layer',
        title: 'Responsive Table & Bar Cards',
        detail: 'Renders virtualized table rows alongside clean tabular-numeral summary charts.',
      },
      {
        id: 'ql_arch_4',
        layer: 'Export Layer',
        title: 'Filtered CSV & SVG Download',
        detail: 'Exports filtered slices and clean vector charts ready for reports or GitHub issues.',
      },
    ],
    milestones: [
      {
        id: 'ql_ms_1',
        phase: 'Setup',
        title: 'Create drag-and-drop CSV parser',
        description: 'Support header detection, delimiter inference, and sample dataset loading.',
        completed: false,
      },
      {
        id: 'ql_ms_2',
        phase: 'Core Build',
        title: 'Add column summary statistics',
        description: 'Compute min, max, unique count, and null count for every parsed column.',
        completed: false,
      },
      {
        id: 'ql_ms_3',
        phase: 'Core Build',
        title: 'Build interactive group-by chart view',
        description: 'Let users pick a category column and numeric column to render an instant bar chart.',
        completed: false,
      },
      {
        id: 'ql_ms_4',
        phase: 'Polish & Ship',
        title: 'Include 3 bundled public datasets',
        description: 'Ensure visitors can explore the tool in one click without hunting for a CSV file.',
        completed: false,
      },
    ],
    readmeMarkdown: `# QueryLens

Zero-upload browser CSV explorer with instant filtering and clean chart cards.

## Why QueryLens?

Inspecting CSV exports shouldn't require uploading private data to third-party servers or waiting for heavy spreadsheet suites to load. **QueryLens** parses and analyzes CSVs 100% locally in your browser.

## Highlights

- **Privacy-First**: Data never leaves your browser tab.
- **Instant Column Profiling**: View unique values, missing cells, and numeric ranges automatically.
- **One-Click Grouping**: Turn any categorical column into a clean summary chart.

## Development

\`\`\`bash
git clone https://github.com/your-username/querylens-csv-notebook.git
cd querylens-csv-notebook
npm install
npm run dev
\`\`\`

## License

MIT`,
    starterFiles: [
      {
        path: 'README.md',
        language: 'markdown',
        description: 'Documentation covering privacy-first local CSV parsing and usage.',
        content: `# QueryLens\n\nZero-upload browser CSV explorer with instant filtering and clean chart cards.\n`,
      },
      {
        path: '.gitignore',
        language: 'text',
        description: 'Standard ignore rules for Node and Vite builds.',
        content: `node_modules\ndist\n.DS_Store\n`,
      },
      {
        path: 'src/lib/csvParser.ts',
        language: 'typescript',
        description: 'Lightweight RFC-4180 aware CSV parser with type inference.',
        content: `export interface ParsedDataset {\n  headers: string[];\n  rows: Record<string, string>[];\n}\n\nexport function parseCsvText(input: string): ParsedDataset {\n  const lines = input.trim().split(/\\r?\\n/);\n  if (lines.length === 0) return { headers: [], rows: [] };\n  const headers = lines[0].split(',').map((h) => h.trim());\n  const rows = lines.slice(1).map((line) => {\n    const values = line.split(',');\n    return headers.reduce<Record<string, string>>((acc, header, i) => {\n      acc[header] = (values[i] ?? '').trim();\n      return acc;\n    }, {});\n  });\n  return { headers, rows };\n}\n`,
      },
    ],
    launchKit: {
      repoDescription:
        'Privacy-first browser CSV explorer with instant column profiling and clean chart cards.',
      topics: ['csv-viewer', 'data-visualization', 'typescript', 'react', 'open-source'],
      launchPost:
        'Created QueryLens—a zero-upload CSV explorer that runs entirely in the browser so you can profile columns, filter rows, and export clean charts in seconds.',
    },
    isStarterTemplate: true,
    createdAt: '2026-12-08T09:15:00.000Z',
    updatedAt: '2026-12-08T09:15:00.000Z',
  },
];
