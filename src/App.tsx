import { useEffect, useMemo, useState } from 'react';
import {
  Download,
  Menu,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { STARTER_BLUEPRINTS } from './data/starterLibrary';
import { ProjectBlueprint, WorkbenchTab } from './types/studio';
import { IdeaGenerator } from './components/IdeaGenerator';
import { Workbench } from './components/Workbench';

const STORAGE_KEY = 'repolaunch_studio_blueprints_v1';

function loadSavedBlueprints(): ProjectBlueprint[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return STARTER_BLUEPRINTS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return STARTER_BLUEPRINTS;
  } catch {
    return STARTER_BLUEPRINTS;
  }
}

export default function App() {
  const [blueprints, setBlueprints] = useState<ProjectBlueprint[]>(() => loadSavedBlueprints());
  const [activeView, setActiveView] = useState<'generator' | 'workbench'>('generator');
  const [activeBlueprintId, setActiveBlueprintId] = useState<string>(
    () => loadSavedBlueprints()[0]?.id ?? ''
  );
  const [activeTab, setActiveTab] = useState<WorkbenchTab>('blueprint');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(blueprints));
    } catch {
      // Ignore storage quota errors silently
    }
  }, [blueprints]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 2400);
  };

  const activeBlueprint = useMemo(
    () => blueprints.find((b) => b.id === activeBlueprintId) ?? blueprints[0] ?? null,
    [blueprints, activeBlueprintId]
  );

  const filteredBlueprints = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return blueprints;
    return blueprints.filter(
      (bp) =>
        bp.title.toLowerCase().includes(q) ||
        bp.domain.toLowerCase().includes(q) ||
        bp.slug.toLowerCase().includes(q)
    );
  }, [blueprints, searchQuery]);

  const handleOpenBlueprint = (bp: ProjectBlueprint) => {
    setActiveBlueprintId(bp.id);
    setActiveView('workbench');
    setActiveTab('blueprint');
    setMobileMenuOpen(false);
  };

  const handleBlueprintCreated = (newBp: ProjectBlueprint) => {
    setBlueprints((prev) => [newBp, ...prev]);
    setActiveBlueprintId(newBp.id);
    setActiveView('workbench');
    setActiveTab('blueprint');
    showToast(`Created blueprint for ${newBp.title}`);
  };

  const handleUpdateBlueprint = (updated: ProjectBlueprint) => {
    setBlueprints((prev) => prev.map((bp) => (bp.id === updated.id ? updated : bp)));
  };

  const handleDeleteBlueprint = (id: string) => {
    setBlueprints((prev) => {
      const remaining = prev.filter((bp) => bp.id !== id);
      if (remaining.length === 0) {
        setActiveView('generator');
        return [];
      }
      if (activeBlueprintId === id) {
        setActiveBlueprintId(remaining[0].id);
      }
      return remaining;
    });
    showToast('Removed blueprint from workspace');
  };

  const handleRestoreStarters = () => {
    setBlueprints((prev) => {
      const existingIds = new Set(prev.map((b) => b.id));
      const missing = STARTER_BLUEPRINTS.filter((s) => !existingIds.has(s.id));
      return [...prev, ...missing];
    });
    showToast('Restored starter templates');
  };

  const handleExportReadme = () => {
    if (!activeBlueprint) return;
    const blob = new Blob([activeBlueprint.readmeMarkdown], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'README.md';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Exported README.md for ${activeBlueprint.title}`);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0E1420] border-r border-slate-800/90">
      <div className="flex h-14 items-center justify-between border-b border-slate-800/80 px-5">
        <button
          type="button"
          onClick={() => {
            setActiveView('generator');
            setMobileMenuOpen(false);
          }}
          className="text-base font-bold tracking-tight text-slate-100 whitespace-nowrap shrink-0"
        >
          RepoLaunch
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close sidebar"
          className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-200 lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="p-4">
        <button
          type="button"
          onClick={() => {
            setActiveView('generator');
            setMobileMenuOpen(false);
          }}
          className={`flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
            activeView === 'generator'
              ? 'bg-emerald-500 text-slate-950'
              : 'bg-slate-800/80 text-slate-100 hover:bg-slate-800'
          }`}
        >
          <Plus className="h-4 w-4" />
          <span>New Idea Generator</span>
        </button>

        <div className="relative mt-3">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter blueprints..."
            aria-label="Filter saved blueprints"
            className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] py-1.5 pl-8 pr-3 text-xs text-slate-200 placeholder:text-slate-600 focus:border-emerald-500/60 focus:outline-none"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 pb-4">
        <div className="px-2 py-1.5 text-[11px] font-medium text-slate-500">
          Saved Blueprints ({filteredBlueprints.length})
        </div>

        {filteredBlueprints.length === 0 ? (
          <div className="mt-4 rounded-lg border border-slate-800/80 bg-[#0B0F17] p-4 text-center">
            <p className="text-xs text-slate-400">No matching blueprints.</p>
            {blueprints.length === 0 && (
              <button
                type="button"
                onClick={handleRestoreStarters}
                className="mt-2.5 text-xs font-medium text-emerald-400 hover:underline"
              >
                Restore starter templates
              </button>
            )}
          </div>
        ) : (
          <div className="mt-1 space-y-1">
            {filteredBlueprints.map((bp) => {
              const isSelected = activeView === 'workbench' && activeBlueprint?.id === bp.id;
              const done = bp.milestones.filter((m) => m.completed).length;
              const total = bp.milestones.length;
              return (
                <div
                  key={bp.id}
                  className={`group flex items-center justify-between rounded-lg transition-colors ${
                    isSelected ? 'bg-[#1A2436]' : 'hover:bg-slate-800/40'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleOpenBlueprint(bp)}
                    className="min-w-0 flex-1 px-3 py-2.5 text-left"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`truncate text-xs font-medium ${
                          isSelected ? 'text-slate-100' : 'text-slate-300'
                        }`}
                      >
                        {bp.title}
                      </span>
                      <span className="font-mono text-[11px] tabular-nums text-slate-500 shrink-0">
                        {done}/{total}
                      </span>
                    </div>
                    <div className="mt-0.5 truncate text-[11px] text-slate-500">
                      {bp.domain} · {bp.scope}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteBlueprint(bp.id)}
                    aria-label={`Delete ${bp.title}`}
                    className="mr-1.5 rounded p-1.5 text-slate-600 opacity-0 transition-opacity hover:bg-slate-800 hover:text-red-400 group-hover:opacity-100 focus:opacity-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#0B0F17] text-slate-200">
      {/* Desktop Sidebar */}
      <aside className="hidden w-[260px] shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-[270px] max-w-[85vw]">{sidebarContent}</aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Contextual Top Bar */}
        <header className="flex h-14 items-center justify-between gap-8 border-b border-slate-800/80 bg-[#0B0F17] px-5 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation"
              className="rounded-md p-2 text-slate-400 hover:bg-slate-800 hover:text-slate-200 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="flex min-w-0 items-center gap-2 text-xs text-slate-400 whitespace-nowrap">
              <span className="font-medium text-slate-200">RepoLaunch Studio</span>
              <span aria-hidden="true">/</span>
              <span className="truncate font-mono text-slate-400">
                {activeView === 'generator'
                  ? 'idea-generator'
                  : activeBlueprint?.slug ?? 'workbench'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {activeView === 'workbench' && activeBlueprint ? (
              <button
                type="button"
                onClick={handleExportReadme}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-emerald-400 whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export README.md</span>
              </button>
            ) : (
              activeBlueprint && (
                <button
                  type="button"
                  onClick={() => handleOpenBlueprint(activeBlueprint)}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#111827] px-4 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 whitespace-nowrap shrink-0"
                >
                  <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Open {activeBlueprint.title}</span>
                </button>
              )
            )}
          </div>
        </header>

        {/* Active Canvas */}
        <main className="flex-1 overflow-y-auto">
          {activeView === 'generator' || !activeBlueprint ? (
            <IdeaGenerator
              starterBlueprints={STARTER_BLUEPRINTS}
              onSelectStarter={(bp) => {
                setBlueprints((prev) =>
                  prev.some((item) => item.id === bp.id) ? prev : [bp, ...prev]
                );
                handleOpenBlueprint(bp);
              }}
              onBlueprintCreated={handleBlueprintCreated}
            />
          ) : (
            <Workbench
              blueprint={activeBlueprint}
              activeTab={activeTab}
              onTabChange={setActiveTab}
              onUpdateBlueprint={handleUpdateBlueprint}
              onNotify={showToast}
            />
          )}
        </main>
      </div>

      {/* Non-intrusive Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 rounded-lg border border-slate-700 bg-[#111827] px-4 py-2.5 text-xs font-medium text-slate-100 shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
