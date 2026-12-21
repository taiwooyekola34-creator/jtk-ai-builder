import { useState } from 'react';
import {
  ArrowRight,
  Code2,
  Download,
  Eye,
  FolderKanban,
  Gamepad2,
  Globe,
  Smartphone,
  Sparkles,
  TabletSmartphone,
} from 'lucide-react';
import { NavSection, ProjectRecord, TargetPlatform } from '../types/builder';

interface DashboardViewProps {
  projects: ProjectRecord[];
  activeProject: ProjectRecord | null;
  onNavigate: (section: NavSection) => void;
  onOpenPreview: (project: ProjectRecord) => void;
  onOpenCodeEditor: (project: ProjectRecord) => void;
  onQuickBuild: (prompt: string, platform: TargetPlatform) => void;
}

const HOME_PLATFORMS: Array<{
  id: TargetPlatform;
  label: string;
  icon: typeof Smartphone;
}> = [
  { id: 'android', label: 'Android App', icon: Smartphone },
  { id: 'iphone', label: 'iPhone App', icon: TabletSmartphone },
  { id: 'website', label: 'Website', icon: Globe },
  { id: 'game', label: 'Game', icon: Gamepad2 },
];

function formatPlatformLabel(platform: TargetPlatform): string {
  if (platform === 'android') return 'Android App';
  if (platform === 'iphone') return 'iPhone App';
  if (platform === 'game') return 'Game';
  return 'Website';
}

function formatRelativeTime(isoDate: string): string {
  const diffMs = Math.max(0, Date.now() - new Date(isoDate).getTime());
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function DashboardView({
  projects,
  activeProject,
  onNavigate,
  onOpenPreview,
  onOpenCodeEditor,
  onQuickBuild,
}: DashboardViewProps) {
  const [target, setTarget] = useState<TargetPlatform>('android');
  const [prompt, setPrompt] = useState('');
  const [error, setError] = useState('');

  const mobileCount = projects.filter(
    (p) => p.platform === 'android' || p.platform === 'iphone'
  ).length;
  const webCount = projects.filter((p) => p.platform === 'website').length;
  const gameCount = projects.filter((p) => p.platform === 'game').length;

  const handleHomeBuild = (event: React.FormEvent) => {
    event.preventDefault();
    if (prompt.trim().length < 6) {
      setError('Describe what you want to build in a few words first.');
      return;
    }
    setError('');
    onQuickBuild(prompt.trim(), target);
  };

  return (
    <div className="space-y-10">
      {/* Hero + Large AI Prompt Box */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-800/80 bg-[#111625] p-5 sm:p-8 lg:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-violet-600/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-blue-600/15 blur-3xl"
        />

        <div className="relative grid gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7 space-y-5">
            <div className="space-y-3">
              <p className="text-xs sm:text-sm font-medium text-violet-300">
                Home Dashboard · JTK AI BUILDER
              </p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-bold leading-[1.15] tracking-tight text-white max-w-2xl">
                Build Android apps, iPhone apps, websites, and games
              </h1>
              <p className="text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
                Describe what you want to create below, preview it on mobile or desktop frames, edit the HTML, CSS, and JavaScript live, and export your project anytime.
              </p>
            </div>

            {/* Large Prompt Box */}
            <form
              onSubmit={handleHomeBuild}
              className="space-y-4 rounded-2xl border border-slate-800 bg-[#0B0F1A] p-4 sm:p-5"
            >
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {HOME_PLATFORMS.map((item) => {
                  const Icon = item.icon;
                  const active = target === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTarget(item.id)}
                      className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                        active
                          ? 'border-violet-500 bg-gradient-to-r from-violet-600/25 to-blue-600/25 text-white'
                          : 'border-slate-800 bg-[#111625] text-slate-300 hover:border-slate-700 hover:text-white'
                      }`}
                    >
                      <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-violet-300' : 'text-slate-400'}`} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="homeLargePrompt" className="sr-only">
                  Describe what you want to build
                </label>
                <textarea
                  id="homeLargePrompt"
                  rows={4}
                  value={prompt}
                  onChange={(e) => {
                    setPrompt(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Describe your app, website, or game idea (e.g. 'Create an Android invoice & expense organizer' or 'Build a memory card puzzle game')..."
                  className="w-full rounded-xl border border-slate-700/80 bg-[#090B12] p-4 text-sm sm:text-base text-slate-100 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30 leading-relaxed"
                />
                {error && <p className="text-xs text-rose-400">{error}</p>}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setPrompt(
                      target === 'game'
                        ? 'Build Lagos Runner with a 3D cartoon African teenage boy in colourful streetwear, running shoes, and small backpack with standing, running, jumping, and sliding animations.'
                        : target === 'website'
                        ? 'Design a dark storefront website called Studio Goods for browsing minimalist backpacks and desk gear.'
                        : 'Create a task and schedule organizer app called FocusDay with quick add and priority filters.'
                    )
                  }
                  className="min-h-[40px] text-left text-xs font-medium text-blue-300 hover:text-blue-200 transition-colors"
                >
                  Insert sample prompt
                </button>

                <button
                  type="submit"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:from-violet-500 hover:to-blue-500 active:scale-[0.98] whitespace-nowrap shrink-0"
                >
                  <Sparkles className="h-4 w-4 shrink-0" />
                  <span>Generate &amp; Preview</span>
                </button>
              </div>
            </form>
          </div>

          {/* Workspace Metrics & Quick Studio Links */}
          <div className="lg:col-span-5 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-800/80 bg-[#0C101C] p-4">
                <p className="text-xs text-slate-400">Saved Projects</p>
                <p className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white tabular-nums">
                  {projects.length}
                </p>
              </div>
              <div className="rounded-xl border border-slate-800/80 bg-[#0C101C] p-4">
                <p className="text-xs text-slate-400">Mobile Apps</p>
                <p className="mt-1 font-display text-2xl sm:text-3xl font-bold text-violet-300 tabular-nums">
                  {mobileCount}
                </p>
              </div>
              <div className="rounded-xl border border-slate-800/80 bg-[#0C101C] p-4">
                <p className="text-xs text-slate-400">Websites</p>
                <p className="mt-1 font-display text-2xl sm:text-3xl font-bold text-blue-300 tabular-nums">
                  {webCount}
                </p>
              </div>
              <div className="rounded-xl border border-slate-800/80 bg-[#0C101C] p-4">
                <p className="text-xs text-slate-400">Games</p>
                <p className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-100 tabular-nums">
                  {gameCount}
                </p>
              </div>
            </div>

            {activeProject && (
              <div className="rounded-xl border border-slate-800/80 bg-[#0C101C] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs text-slate-400">Active Workspace</p>
                  <p className="text-xs text-blue-300 font-medium">
                    {formatPlatformLabel(activeProject.platform)}
                  </p>
                </div>
                <p className="font-display text-base font-semibold text-white truncate">
                  {activeProject.name}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('preview')}
                    className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#151C2E] px-2.5 text-xs font-medium text-slate-100 hover:border-violet-500/60"
                  >
                    <Eye className="h-3.5 w-3.5 text-violet-300" />
                    <span>Preview</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('code-editor')}
                    className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#151C2E] px-2.5 text-xs font-medium text-slate-100 hover:border-blue-500/60"
                  >
                    <Code2 className="h-3.5 w-3.5 text-blue-300" />
                    <span>Code</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('export')}
                    className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#151C2E] px-2.5 text-xs font-medium text-slate-100 hover:border-violet-500/60"
                  >
                    <Download className="h-3.5 w-3.5 text-violet-300" />
                    <span>Export</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Creators & Studio Sections */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
            Builder Studios &amp; Tools
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Jump directly into a dedicated creator or manage your saved builds.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="flex flex-col justify-between rounded-2xl border border-slate-800/80 bg-[#111625] p-5 sm:p-6">
            <div className="space-y-3">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-violet-600/20 border border-violet-500/25 text-violet-300">
                <Smartphone className="h-5 w-5" />
              </div>
              <h3 className="font-display text-lg font-semibold text-white">AI App Creator</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Build Android apps and iPhone apps with touch-ready tabs, cards, and interactive lists.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('app-creator')}
              className="mt-5 inline-flex min-h-[44px] items-center justify-between rounded-xl border border-slate-700/80 bg-[#171E31] px-4 py-2.5 text-sm font-semibold text-slate-100 hover:border-violet-500/60"
            >
              <span>Open App Creator</span>
              <ArrowRight className="h-4 w-4 text-violet-300" />
            </button>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-slate-800/80 bg-[#111625] p-5 sm:p-6">
            <div className="space-y-3">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600/20 border border-blue-500/25 text-blue-300">
                <Globe className="h-5 w-5" />
              </div>
              <h3 className="font-display text-lg font-semibold text-white">Website Creator</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Generate responsive websites, storefronts, portfolios, and multi-column web layouts.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('website-creator')}
              className="mt-5 inline-flex min-h-[44px] items-center justify-between rounded-xl border border-slate-700/80 bg-[#171E31] px-4 py-2.5 text-sm font-semibold text-slate-100 hover:border-blue-500/60"
            >
              <span>Open Website Creator</span>
              <ArrowRight className="h-4 w-4 text-blue-300" />
            </button>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-slate-800/80 bg-[#111625] p-5 sm:p-6">
            <div className="space-y-3">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-violet-600/20 border border-violet-500/25 text-violet-300">
                <Gamepad2 className="h-5 w-5" />
              </div>
              <h3 className="font-display text-lg font-semibold text-white">Game Creator</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Create playable HTML5 arcade dodgers, memory card puzzles, and reflex tap games.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('game-creator')}
              className="mt-5 inline-flex min-h-[44px] items-center justify-between rounded-xl border border-slate-700/80 bg-[#171E31] px-4 py-2.5 text-sm font-semibold text-slate-100 hover:border-violet-500/60"
            >
              <span>Open Game Creator</span>
              <ArrowRight className="h-4 w-4 text-violet-300" />
            </button>
          </div>
        </div>

        {/* Studio Utility Links: Live Preview, Code Editor, My Projects, Export */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => onNavigate('preview')}
            className="flex min-h-[60px] items-center justify-between gap-3 rounded-xl border border-slate-800/80 bg-[#111625] px-4 py-3 text-left hover:border-violet-500/50 transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Eye className="h-4 w-4 text-violet-300 shrink-0" />
              <span className="text-sm font-semibold text-white truncate">Live Project Preview</span>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('code-editor')}
            className="flex min-h-[60px] items-center justify-between gap-3 rounded-xl border border-slate-800/80 bg-[#111625] px-4 py-3 text-left hover:border-blue-500/50 transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Code2 className="h-4 w-4 text-blue-300 shrink-0" />
              <span className="text-sm font-semibold text-white truncate">Code Editor</span>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="flex min-h-[60px] items-center justify-between gap-3 rounded-xl border border-slate-800/80 bg-[#111625] px-4 py-3 text-left hover:border-violet-500/50 transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <FolderKanban className="h-4 w-4 text-violet-300 shrink-0" />
              <span className="text-sm font-semibold text-white truncate">My Projects</span>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('export')}
            className="flex min-h-[60px] items-center justify-between gap-3 rounded-xl border border-slate-800/80 bg-[#111625] px-4 py-3 text-left hover:border-blue-500/50 transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Download className="h-4 w-4 text-blue-300 shrink-0" />
              <span className="text-sm font-semibold text-white truncate">Export Project</span>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
          </button>
        </div>
      </section>

      {/* Recent Projects List */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
            Recent Projects
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="min-h-[44px] px-2 text-sm font-medium text-violet-300 hover:text-violet-200 transition-colors whitespace-nowrap shrink-0"
          >
            All projects
          </button>
        </div>

        {projects.length === 0 ? (
          <div className="rounded-2xl border border-slate-800/80 bg-[#111625] p-8 text-center">
            <p className="text-sm text-slate-300">No saved projects yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80 rounded-2xl border border-slate-800/80 bg-[#111625] overflow-hidden">
            {projects.slice(0, 4).map((project) => (
              <div
                key={project.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4"
              >
                <div className="min-w-0 space-y-1">
                  <p className="truncate font-display text-base font-semibold text-white">
                    {project.name}
                  </p>
                  <p className="flex flex-wrap items-center gap-x-2 text-xs text-slate-400">
                    <span>{formatPlatformLabel(project.platform)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{project.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{formatRelativeTime(project.updatedAt)}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenPreview(project)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-violet-600/20 px-3.5 py-2 text-xs font-semibold text-violet-200 hover:bg-violet-600/35 transition-colors whitespace-nowrap"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Preview</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenCodeEditor(project)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-700/80 bg-[#171E31] px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-blue-500/60 transition-colors whitespace-nowrap"
                  >
                    <Code2 className="h-3.5 w-3.5" />
                    <span>Edit Code</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
