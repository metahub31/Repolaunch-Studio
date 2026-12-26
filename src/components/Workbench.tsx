import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckSquare,
  Copy,
  Download,
  FileCode2,
  FolderGit2,
  Loader2,
  Plus,
  RotateCcw,
  Square,
  Terminal,
  Wand2,
} from 'lucide-react';
import { ProjectBlueprint, WorkbenchTab } from '../types/studio';
import { MarkdownPreview } from './MarkdownPreview';

interface WorkbenchProps {
  blueprint: ProjectBlueprint;
  activeTab: WorkbenchTab;
  onTabChange: (tab: WorkbenchTab) => void;
  onUpdateBlueprint: (updated: ProjectBlueprint) => void;
  onNotify: (message: string) => void;
}

const TABS: { id: WorkbenchTab; label: string }[] = [
  { id: 'blueprint', label: 'Blueprint & Milestones' },
  { id: 'readme', label: 'README Studio' },
  { id: 'files', label: 'Starter Files' },
  { id: 'launch', label: 'Git Launch Kit' },
];

const README_PRESETS = [
  'Make the summary sharper and add a clear architecture overview',
  'Expand installation steps for absolute GitHub beginners',
  'Add a concise Contributing and License section',
];

export const Workbench: React.FC<WorkbenchProps> = ({
  blueprint,
  activeTab,
  onTabChange,
  onUpdateBlueprint,
  onNotify,
}) => {
  const [selectedFileIndex, setSelectedFileIndex] = useState(0);
  const [refineInstruction, setRefineInstruction] = useState('');
  const [isRefining, setIsRefining] = useState(false);
  const [refineError, setRefineError] = useState<string | null>(null);
  const [previousReadme, setPreviousReadme] = useState<string | null>(null);
  const [newMilestoneTitle, setNewMilestoneTitle] = useState('');
  const [githubUsername, setGithubUsername] = useState('metahub31');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setSelectedFileIndex(0);
    setPreviousReadme(null);
    setRefineError(null);
  }, [blueprint.id]);

  const completedCount = blueprint.milestones.filter((m) => m.completed).length;
  const totalCount = blueprint.milestones.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const copyText = async (text: string, id: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      onNotify(`${label} copied to clipboard`);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1600);
    } catch {
      onNotify('Clipboard access was blocked by the browser');
    }
  };

  const downloadFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename.split('/').pop() || 'file.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify(`Downloaded ${link.download}`);
  };

  const toggleMilestone = (milestoneId: string) => {
    const nextMilestones = blueprint.milestones.map((m) =>
      m.id === milestoneId ? { ...m, completed: !m.completed } : m
    );
    onUpdateBlueprint({
      ...blueprint,
      milestones: nextMilestones,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleAddMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newMilestoneTitle.trim();
    if (!trimmed) return;
    const nextMilestones = [
      ...blueprint.milestones,
      {
        id: `ms_custom_${Date.now()}`,
        phase: 'Core Build' as const,
        title: trimmed,
        description: 'Custom task added in studio.',
        completed: false,
      },
    ];
    onUpdateBlueprint({
      ...blueprint,
      milestones: nextMilestones,
      updatedAt: new Date().toISOString(),
    });
    setNewMilestoneTitle('');
    onNotify('Added milestone task');
  };

  const handleReadmeChange = (value: string) => {
    const updatedStarterFiles = blueprint.starterFiles.map((file) =>
      file.path === 'README.md' ? { ...file, content: value } : file
    );
    onUpdateBlueprint({
      ...blueprint,
      readmeMarkdown: value,
      starterFiles: updatedStarterFiles,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleRefineReadme = async (instructionText?: string) => {
    const instruction = (instructionText ?? refineInstruction).trim();
    if (!instruction || isRefining) return;

    setIsRefining(true);
    setRefineError(null);

    try {
      const response = await fetch('/api/readme/refine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: blueprint.title,
          readmeMarkdown: blueprint.readmeMarkdown,
          instruction,
        }),
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || 'Failed to refine README.');
      }

      setPreviousReadme(blueprint.readmeMarkdown);
      handleReadmeChange(payload.readmeMarkdown);
      if (!instructionText) setRefineInstruction('');
      onNotify('README updated with AI refinement');
    } catch (err) {
      setRefineError(err instanceof Error ? err.message : 'Unable to refine README.');
    } finally {
      setIsRefining(false);
    }
  };

  const handleUndoReadme = () => {
    if (previousReadme === null) return;
    handleReadmeChange(previousReadme);
    setPreviousReadme(null);
    onNotify('Reverted last README refinement');
  };

  const activeFile = blueprint.starterFiles[selectedFileIndex] ?? blueprint.starterFiles[0];
  const cleanUser = githubUsername.trim().replace(/\s+/g, '-') || 'your-username';

  const gitCommands = [
    {
      id: 'git_init',
      label: '01. Create project folder and initialize Git',
      cmd: `mkdir ${blueprint.slug} && cd ${blueprint.slug}\ngit init\ngit branch -M main`,
    },
    {
      id: 'git_commit',
      label: '02. Stage your README and starter files for the first commit',
      cmd: `git add .\ngit commit -m "feat: initial ${blueprint.slug} scaffolding and README"`,
    },
    {
      id: 'git_push',
      label: '03. Connect your empty GitHub repository and push',
      cmd: `git remote add origin https://github.com/${cleanUser}/${blueprint.slug}.git\ngit push -u origin main`,
    },
  ];

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-7 lg:px-10">
      {/* Project Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-800 pb-6 lg:flex-row lg:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span>{blueprint.domain}</span>
            <span aria-hidden="true">·</span>
            <span>{blueprint.scope}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-emerald-400">{blueprint.slug}</span>
          </div>
          <h1 className="mt-2 text-2xl font-bold text-slate-100 sm:text-3xl">
            {blueprint.title}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-400">
            {blueprint.tagline}
          </p>
        </div>

        {/* Completion Summary */}
        <div className="flex items-center gap-4 shrink-0">
          <div className="text-right">
            <div className="font-mono text-xs text-slate-400 tabular-nums">
              {completedCount}/{totalCount} milestones ({progressPercent}%)
            </div>
            <div className="mt-1.5 h-1.5 w-40 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full bg-emerald-500 transition-all duration-200"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="mt-5 flex items-center gap-1 overflow-x-auto rounded-lg border border-slate-800 bg-[#111827] p-1">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTabChange(tab.id)}
            className={`rounded-md px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              activeTab === tab.id
                ? 'bg-[#1E293B] text-slate-100'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: BLUEPRINT & MILESTONES */}
      {activeTab === 'blueprint' && (
        <div className="mt-6 space-y-8">
          {/* Problem & Standout Rationale */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section className="rounded-xl border border-slate-800 bg-[#111827] p-6">
              <h2 className="text-sm font-semibold text-slate-200">Problem Statement</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                {blueprint.problemStatement}
              </p>
            </section>
            <section className="rounded-xl border border-slate-800 bg-[#111827] p-6">
              <h2 className="text-sm font-semibold text-slate-200">Why It Stands Out on GitHub</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                {blueprint.whyItStandsOut}
              </p>
              <p className="mt-4 border-t border-slate-800/80 pt-3 text-xs text-slate-400">
                <span className="font-medium text-slate-300">Stack: </span>
                {blueprint.techStack.join(' · ')}
              </p>
            </section>
          </div>

          {/* 4-Layer Architecture Flow */}
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-100">System Architecture Flow</h2>
              <span className="text-xs text-slate-500">4 modular layers</span>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
              {blueprint.architectureSteps.map((step, index) => (
                <div
                  key={step.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#111827] p-5"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="font-mono tabular-nums">0{index + 1}. {step.layer}</span>
                    </div>
                    <h3 className="mt-2 text-sm font-semibold text-slate-100">{step.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-400">{step.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Interactive Build Checklist */}
          <section className="rounded-xl border border-slate-800 bg-[#111827] p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-base font-semibold text-slate-100">
                  Step-by-Step Build Milestones
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Check off tasks as you build locally—your progress saves automatically.
                </p>
              </div>
              <span className="font-mono text-xs tabular-nums text-emerald-400">
                {completedCount} of {totalCount} completed
              </span>
            </div>

            <div className="mt-4 divide-y divide-slate-800/70">
              {blueprint.milestones.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleMilestone(item.id)}
                  className="flex w-full items-start gap-3.5 py-3.5 text-left transition-colors hover:bg-slate-800/25 px-2 rounded-lg"
                >
                  {item.completed ? (
                    <CheckSquare className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                  ) : (
                    <Square className="mt-0.5 h-5 w-5 shrink-0 text-slate-600" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-sm font-medium ${
                          item.completed ? 'text-slate-500 line-through' : 'text-slate-200'
                        }`}
                      >
                        {item.title}
                      </span>
                      <span className="text-xs text-slate-500">· {item.phase}</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">
                      {item.description}
                    </p>
                  </div>
                </button>
              ))}
            </div>

            <form onSubmit={handleAddMilestone} className="mt-4 flex gap-2 border-t border-slate-800 pt-4">
              <input
                type="text"
                value={newMilestoneTitle}
                onChange={(e) => setNewMilestoneTitle(e.target.value)}
                placeholder="Add your own milestone task (e.g., Deploy live preview)..."
                className="flex-1 rounded-lg border border-slate-800 bg-[#0B0F17] px-3.5 py-2 text-sm text-slate-200 placeholder:text-slate-600 focus:border-emerald-500/60 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/70 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Task</span>
              </button>
            </form>
          </section>
        </div>
      )}

      {/* TAB 2: README STUDIO */}
      {activeTab === 'readme' && (
        <div className="mt-6 space-y-4">
          {/* AI Refinement & Export Bar */}
          <div className="rounded-xl border border-slate-800 bg-[#111827] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-slate-400">Quick AI polish:</span>
                {README_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    disabled={isRefining}
                    onClick={() => handleRefineReadme(preset)}
                    className="rounded-md border border-slate-800 bg-[#0B0F17] px-2.5 py-1.5 text-xs text-slate-300 transition-colors hover:border-slate-700 hover:text-emerald-300 disabled:opacity-50"
                  >
                    {preset}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {previousReadme !== null && (
                  <button
                    type="button"
                    onClick={handleUndoReadme}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Undo</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => copyText(blueprint.readmeMarkdown, 'readme_md', 'README.md')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0"
                >
                  {copiedId === 'readme_md' ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>Copy Markdown</span>
                </button>
                <button
                  type="button"
                  onClick={() => downloadFile('README.md', blueprint.readmeMarkdown)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 whitespace-nowrap shrink-0"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download README.md</span>
                </button>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleRefineReadme();
              }}
              className="mt-3 flex gap-2 border-t border-slate-800/80 pt-3"
            >
              <input
                type="text"
                value={refineInstruction}
                onChange={(e) => setRefineInstruction(e.target.value)}
                placeholder="Ask Gemini to edit your README (e.g., Add a FAQ section or clarify environment setup)..."
                className="flex-1 rounded-lg border border-slate-800 bg-[#0B0F17] px-3.5 py-2 text-xs text-slate-200 placeholder:text-slate-600 focus:border-emerald-500/60 focus:outline-none"
              />
              <button
                type="submit"
                disabled={isRefining || !refineInstruction.trim()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20 disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                {isRefining ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Refining...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="h-3.5 w-3.5" />
                    <span>Apply Edit</span>
                  </>
                )}
              </button>
            </form>
            {refineError && (
              <p className="mt-2 text-xs text-red-400">{refineError}</p>
            )}
          </div>

          {/* Split Source + Live Preview */}
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <div className="flex flex-col overflow-hidden rounded-xl border border-slate-800 bg-[#111827]">
              <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5 text-xs text-slate-400">
                <span className="font-mono">README.md (Source)</span>
                <span className="font-mono tabular-nums">
                  {blueprint.readmeMarkdown.split('\n').length} lines
                </span>
              </div>
              <textarea
                value={blueprint.readmeMarkdown}
                onChange={(e) => handleReadmeChange(e.target.value)}
                spellCheck={false}
                className="min-h-[540px] w-full flex-1 resize-y bg-[#0B0F17] p-4 font-mono text-[13px] leading-relaxed text-slate-200 focus:outline-none"
              />
            </div>

            <div className="flex flex-col overflow-hidden rounded-xl border border-slate-800 bg-[#111827]">
              <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5 text-xs text-slate-400">
                <span>GitHub Rendered Preview</span>
                <span>Live sync</span>
              </div>
              <div className="max-h-[540px] overflow-y-auto p-6">
                <MarkdownPreview markdown={blueprint.readmeMarkdown} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: STARTER FILES */}
      {activeTab === 'files' && (
        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* File Explorer Sidebar */}
          <div className="rounded-xl border border-slate-800 bg-[#111827] p-3 lg:col-span-4">
            <div className="flex items-center gap-2 px-2 py-2 text-xs font-medium text-slate-400">
              <FolderGit2 className="h-4 w-4 text-emerald-400" />
              <span className="font-mono">{blueprint.slug}/</span>
            </div>
            <div className="mt-2 space-y-1">
              {blueprint.starterFiles.map((file, idx) => {
                const isActive = idx === selectedFileIndex;
                return (
                  <button
                    key={file.path}
                    type="button"
                    onClick={() => setSelectedFileIndex(idx)}
                    className={`flex w-full items-start gap-2.5 rounded-lg px-3 py-2.5 text-left transition-colors ${
                      isActive
                        ? 'bg-[#1E293B] text-slate-100'
                        : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
                    }`}
                  >
                    <FileCode2
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        isActive ? 'text-emerald-400' : 'text-slate-500'
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="truncate font-mono text-xs font-medium">{file.path}</div>
                      <div className="mt-0.5 line-clamp-1 text-[11px] text-slate-500">
                        {file.description}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active File Inspector */}
          <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#111827] lg:col-span-8">
            {activeFile ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-5 py-3.5">
                  <div>
                    <div className="font-mono text-sm font-medium text-slate-100">
                      {activeFile.path}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-400">{activeFile.description}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        copyText(activeFile.content, `file_${activeFile.path}`, activeFile.path)
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0"
                    >
                      {copiedId === `file_${activeFile.path}` ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>Copy File</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadFile(activeFile.path, activeFile.content)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 whitespace-nowrap shrink-0"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download</span>
                    </button>
                  </div>
                </div>
                <div className="max-h-[520px] overflow-auto bg-[#070A10] p-4">
                  <table className="w-full border-collapse font-mono text-[13px] leading-relaxed">
                    <tbody>
                      {activeFile.content.split('\n').map((line, lineIdx) => (
                        <tr key={lineIdx} className="hover:bg-slate-900/60">
                          <td className="w-10 select-none pr-4 text-right text-xs text-slate-600 tabular-nums">
                            {lineIdx + 1}
                          </td>
                          <td className="whitespace-pre text-slate-200">{line || ' '}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <div className="p-8 text-sm text-slate-400">No starter files available.</div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: GIT LAUNCH KIT */}
      {activeTab === 'launch' && (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Repo Metadata & Social Pitch */}
          <div className="space-y-5 lg:col-span-5">
            <section className="rounded-xl border border-slate-800 bg-[#111827] p-5">
              <div className="flex items-center justify-between">
                <label htmlFor="repo-desc" className="text-sm font-semibold text-slate-100">
                  GitHub About Description
                </label>
                <span
                  className={`font-mono text-xs tabular-nums ${
                    blueprint.launchKit.repoDescription.length > 160
                      ? 'text-amber-400'
                      : 'text-slate-400'
                  }`}
                >
                  {blueprint.launchKit.repoDescription.length}/160
                </span>
              </div>
              <textarea
                id="repo-desc"
                rows={3}
                value={blueprint.launchKit.repoDescription}
                onChange={(e) =>
                  onUpdateBlueprint({
                    ...blueprint,
                    launchKit: { ...blueprint.launchKit, repoDescription: e.target.value },
                    updatedAt: new Date().toISOString(),
                  })
                }
                className="mt-2.5 w-full rounded-lg border border-slate-800 bg-[#0B0F17] p-3 text-sm text-slate-200 focus:border-emerald-500/60 focus:outline-none"
              />
              <div className="mt-3 flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  Topics: {blueprint.launchKit.topics.join(', ')}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    copyText(
                      blueprint.launchKit.repoDescription,
                      'repo_desc',
                      'Repository description'
                    )
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400 hover:text-emerald-300 whitespace-nowrap shrink-0"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy</span>
                </button>
              </div>
            </section>

            <section className="rounded-xl border border-slate-800 bg-[#111827] p-5">
              <div className="flex items-center justify-between">
                <label htmlFor="launch-post" className="text-sm font-semibold text-slate-100">
                  Launch Post Draft
                </label>
                <button
                  type="button"
                  onClick={() =>
                    copyText(blueprint.launchKit.launchPost, 'launch_post', 'Launch post')
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400 hover:text-emerald-300 whitespace-nowrap shrink-0"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Post</span>
                </button>
              </div>
              <textarea
                id="launch-post"
                rows={4}
                value={blueprint.launchKit.launchPost}
                onChange={(e) =>
                  onUpdateBlueprint({
                    ...blueprint,
                    launchKit: { ...blueprint.launchKit, launchPost: e.target.value },
                    updatedAt: new Date().toISOString(),
                  })
                }
                className="mt-2.5 w-full rounded-lg border border-slate-800 bg-[#0B0F17] p-3 text-sm leading-relaxed text-slate-200 focus:border-emerald-500/60 focus:outline-none"
              />
            </section>
          </div>

          {/* Right: First-Time GitHub CLI Walkthrough */}
          <div className="rounded-xl border border-slate-800 bg-[#111827] p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2.5">
                <Terminal className="h-5 w-5 text-emerald-400" />
                <div>
                  <h2 className="text-base font-semibold text-slate-100">
                    First Commit & Push Guide
                  </h2>
                  <p className="text-xs text-slate-400">
                    Enter your GitHub handle to customize the exact terminal commands.
                  </p>
                </div>
              </div>
              <input
                type="text"
                value={githubUsername}
                onChange={(e) => setGithubUsername(e.target.value)}
                aria-label="GitHub username"
                placeholder="your-username"
                className="w-44 rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-1.5 font-mono text-xs text-slate-200 focus:border-emerald-500/60 focus:outline-none"
              />
            </div>

            <div className="mt-5 space-y-5">
              {gitCommands.map((step) => (
                <div key={step.id}>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-300">{step.label}</span>
                    <button
                      type="button"
                      onClick={() => copyText(step.cmd, step.id, 'Command')}
                      className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-emerald-400 whitespace-nowrap shrink-0"
                    >
                      {copiedId === step.id ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>{copiedId === step.id ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-[#070A10] p-3.5 font-mono text-xs leading-relaxed text-emerald-300">
                    <code>{step.cmd}</code>
                  </pre>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
