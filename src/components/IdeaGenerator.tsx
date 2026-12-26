import React, { useState } from 'react';
import { ArrowRight, Code2, Layers, Loader2, RefreshCw, AlertCircle } from 'lucide-react';
import {
  DomainOption,
  IdeaCandidate,
  ProjectBlueprint,
  ScopeOption,
} from '../types/studio';

interface IdeaGeneratorProps {
  starterBlueprints: ProjectBlueprint[];
  onSelectStarter: (blueprint: ProjectBlueprint) => void;
  onBlueprintCreated: (blueprint: ProjectBlueprint) => void;
}

const DOMAINS: DomainOption[] = [
  'Full-Stack & AI',
  'Developer Tools',
  'Creative UI',
  'Data & Automation',
];

const SCOPES: ScopeOption[] = [
  'First Repo (Weekend)',
  'Portfolio Flagship',
  'Open-Source Utility',
];

const QUICK_PROMPTS = [
  'Help students visualize algorithms or study notes',
  'Developer workflow tool for inspecting APIs or configs',
  'Creative interactive canvas for audio, color, or layout',
  'Local-first productivity app with clean data exports',
];

export const IdeaGenerator: React.FC<IdeaGeneratorProps> = ({
  starterBlueprints,
  onSelectStarter,
  onBlueprintCreated,
}) => {
  const [domain, setDomain] = useState<DomainOption>('Full-Stack & AI');
  const [scope, setScope] = useState<ScopeOption>('First Repo (Weekend)');
  const [interestPrompt, setInterestPrompt] = useState('');
  const [candidates, setCandidates] = useState<IdeaCandidate[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [expandingId, setExpandingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false);

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isGenerating || expandingId) return;

    setIsGenerating(true);
    setError(null);

    try {
      const response = await fetch('/api/ideas/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain, scope, interestPrompt }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || 'Failed to generate project concepts.');
      }

      setCandidates(payload.ideas || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate project ideas.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleBuildBlueprint = async (candidate: IdeaCandidate) => {
    if (expandingId || isGenerating) return;
    setExpandingId(candidate.id);
    setError(null);

    try {
      const response = await fetch('/api/blueprint/expand', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ candidate, domain, scope }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || 'Failed to expand repository blueprint.');
      }

      onBlueprintCreated(payload.blueprint);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create full blueprint.');
    } finally {
      setExpandingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-8 lg:px-10 lg:py-10">
      {/* Hero Split: Generator Controls + Architectural Studio Visual */}
      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-between lg:col-span-7">
          <div>
            <p className="text-xs font-medium text-emerald-400">
              GitHub Portfolio Kickstarter
            </p>
            <h1 className="mt-2 max-w-2xl text-3xl font-bold tracking-tight text-slate-100 sm:text-4xl">
              Build a first repository people actually want to explore.
            </h1>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-slate-400">
              Skip generic tutorial clones. Pick your technical focus and scope to generate
              three original project concepts, then expand any idea into a live README, starter
              file tree, and step-by-step Git launch kit.
            </p>
          </div>

          <form onSubmit={handleGenerate} className="mt-7 space-y-5 rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6">
            <div>
              <label className="block text-xs font-medium text-slate-400">
                Primary Domain
              </label>
              <div className="mt-2 flex flex-wrap gap-1.5 rounded-lg bg-[#0B0F17] p-1 border border-slate-800/80">
                {DOMAINS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setDomain(item)}
                    className={`flex-1 min-w-[120px] rounded-md px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      domain === item
                        ? 'bg-[#1E293B] text-slate-100'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400">
                Repository Scope
              </label>
              <div className="mt-2 flex flex-wrap gap-1.5 rounded-lg bg-[#0B0F17] p-1 border border-slate-800/80">
                {SCOPES.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setScope(item)}
                    className={`flex-1 min-w-[140px] rounded-md px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      scope === item
                        ? 'bg-[#1E293B] text-slate-100'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-4">
                <label htmlFor="interest-prompt" className="block text-xs font-medium text-slate-400">
                  Interests or Audience (Optional)
                </label>
                <span className="font-mono text-[11px] tabular-nums text-slate-500">
                  {interestPrompt.length}/400
                </span>
              </div>
              <textarea
                id="interest-prompt"
                rows={2}
                maxLength={400}
                value={interestPrompt}
                onChange={(e) => setInterestPrompt(e.target.value)}
                placeholder="e.g. Something useful for junior developers learning APIs, or an interactive tool for indie musicians..."
                className="mt-2 w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-slate-200 placeholder:text-slate-600 focus:border-emerald-500/60 focus:outline-none"
              />
              <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1.5 text-xs text-slate-500">
                <span>Try:</span>
                {QUICK_PROMPTS.map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => setInterestPrompt(sample)}
                    className="text-left text-slate-400 underline decoration-slate-700 underline-offset-2 transition-colors hover:text-emerald-400"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <p className="text-xs text-slate-500">
                Generates 3 original repository concepts via Gemini
              </p>
              <button
                type="submit"
                disabled={isGenerating || Boolean(expandingId)}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Generating Ideas...</span>
                  </>
                ) : (
                  <>
                    <span>{candidates.length > 0 ? 'Regenerate 3 Ideas' : 'Generate 3 Project Ideas'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Right Visual Anchor */}
        <div className="lg:col-span-5">
          <div className="relative h-full min-h-[260px] overflow-hidden rounded-xl border border-slate-800 bg-[#111827]">
            {!imgError ? (
              <img
                src="/src/assets/images/studio_blueprint_hero_1797265862698.jpg"
                alt="Isometric architectural diagram representing modular software repositories"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0F172A] via-[#111827] to-[#0B0F17] p-8 text-center">
                <Layers className="h-10 w-10 text-emerald-400/80" />
                <p className="mt-3 text-sm font-medium text-slate-200">RepoLaunch Architecture Studio</p>
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B0F17] via-[#0B0F17]/85 to-transparent p-6 pt-16">
              <p className="text-xs font-medium text-emerald-400">What makes a strong first repo</p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                Clear problem statement, live visual output, scannable README, and a clean folder
                structure anyone can run in under two minutes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Error State */}
      {error && (
        <div
          role="alert"
          className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-red-500/30 bg-red-950/20 px-5 py-4 text-sm text-red-200"
        >
          <div className="flex items-center gap-3">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => handleGenerate()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/40 px-3 py-1.5 text-xs font-medium text-red-200 hover:bg-red-500/10 whitespace-nowrap shrink-0"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Loading Skeletons */}
      {isGenerating && (
        <section className="mt-10">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-100">Drafting Project Concepts</h2>
            <span className="text-xs text-slate-400">Structuring stacks and hooks</span>
          </div>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="flex h-[320px] flex-col justify-between rounded-xl border border-slate-800 bg-[#111827] p-6 animate-pulse"
              >
                <div className="space-y-3">
                  <div className="h-3 w-28 rounded bg-slate-800" />
                  <div className="h-6 w-3/4 rounded bg-slate-800" />
                  <div className="h-4 w-full rounded bg-slate-800/80" />
                  <div className="h-4 w-5/6 rounded bg-slate-800/80" />
                </div>
                <div className="h-10 w-full rounded-lg bg-slate-800" />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Generated Candidates Grid */}
      {!isGenerating && candidates.length > 0 && (
        <section className="mt-10">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="text-xl font-semibold text-slate-100">
                Generated Repository Concepts
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Select any concept below to expand its full README, starter files, and launch roadmap.
              </p>
            </div>
            <span className="font-mono text-xs text-slate-500">
              {domain} · {scope}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {candidates.map((idea, index) => {
              const isExpanding = expandingId === idea.id;
              return (
                <article
                  key={idea.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#111827] p-6 transition-colors hover:border-slate-700"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                      <span className="font-mono tabular-nums">0{index + 1}. Concept</span>
                      <span>{idea.estimatedTime}</span>
                    </div>

                    <h3 className="mt-2.5 text-lg font-semibold text-slate-100">
                      {idea.title}
                    </h3>
                    <p className="mt-0.5 font-mono text-xs text-emerald-400/90">
                      /{idea.slug}
                    </p>

                    <p className="mt-3 text-sm leading-relaxed text-slate-200">{idea.hook}</p>

                    <div className="mt-4 space-y-2.5 border-t border-slate-800/80 pt-4 text-xs leading-relaxed text-slate-400">
                      <p>
                        <span className="font-medium text-slate-300">Problem: </span>
                        {idea.problemSolved}
                      </p>
                      <p>
                        <span className="font-medium text-slate-300">Why it stands out: </span>
                        {idea.standoutFactor}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-800/80">
                    <p className="mb-4 text-xs text-slate-400">
                      {idea.techStack.join(' · ')}
                    </p>
                    <button
                      type="button"
                      disabled={Boolean(expandingId)}
                      onClick={() => handleBuildBlueprint(idea)}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap"
                    >
                      {isExpanding ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Building Blueprint...</span>
                        </>
                      ) : (
                        <>
                          <span>Open in Workbench</span>
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Curated Flagship Starter Library */}
      <section className="mt-12 border-t border-slate-800/80 pt-9">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-slate-100">
              Curated Starter Blueprints
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Explore complete pre-built repository blueprints right now to see what a launch-ready GitHub project looks like.
            </p>
          </div>
          <span className="text-xs text-slate-500 tabular-nums">
            {starterBlueprints.length} templates available
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {starterBlueprints.map((bp) => (
            <button
              key={bp.id}
              type="button"
              onClick={() => onSelectStarter(bp)}
              className="group flex flex-col justify-between rounded-xl border border-slate-800 bg-[#111827] p-5 text-left transition-colors hover:border-slate-600"
            >
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span>{bp.domain}</span>
                  <span aria-hidden="true">·</span>
                  <span>{bp.scope}</span>
                </div>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <h3 className="text-base font-semibold text-slate-100 group-hover:text-emerald-300 transition-colors">
                    {bp.title}
                  </h3>
                  <Code2 className="h-4 w-4 shrink-0 text-slate-500 group-hover:text-emerald-400 transition-colors" />
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400 line-clamp-2">
                  {bp.tagline}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs text-slate-500">
                <span className="truncate">{bp.techStack.slice(0, 3).join(' · ')}</span>
                <span className="ml-3 shrink-0 font-medium text-emerald-400">Inspect</span>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
