import { useEffect, useState } from 'react';
import {
  Gamepad2,
  Globe,
  Loader2,
  Smartphone,
  Sparkles,
  TabletSmartphone,
} from 'lucide-react';
import { PROMPT_TEMPLATES } from './starterProjects';
import {
  DEFAULT_BUILDER_CONFIG,
  BUILDER_CONFIG_VERSION,
  BuilderConfig,
  ProjectRecord,
  DEFAULT_PROJECT_SETTINGS
} from './builder';
import { ACCENT_PALETTES, GeneratorOptions } from './appGenerator';
import { ProjectPreview } from './ProjectPreview';
import { ProjectWorkspace } from './ProjectWorkspace';

interface CreatorWorkspaceProps {
  mode: CreatorMode;
  onGenerateProject: (payload: {
    prompt: string;
    platform: TargetPlatform;
    accent: AccentTheme;
    options: GeneratorOptions;
  }) => void;
}

const ACCENTS: AccentTheme[] = ['purple-blue', 'indigo-cyan', 'violet-teal', 'blue-amber'];

const DEFAULT_PROMPTS: Record<CreatorMode, string> = {
  'app-creator':
    'Create an Android task and study planner app called FocusDay for managing projects, priorities, and daily schedules.',
  'website-creator':
    'Design a dark storefront website called Studio Goods for browsing minimalist desk gear, packs, and accessories.',
  'game-creator':
    'Build Lagos Runner featuring a 3D cartoon African teenage boy in colourful streetwear, running shoes, and small backpack with standing, running, jumping, and sliding animations.',
};

export function CreatorWorkspace({ mode, onGenerateProject }: CreatorWorkspaceProps) {
  const [mobilePlatform, setMobilePlatform] = useState<'android' | 'iphone'>('android');
  const [mobilePattern, setMobilePattern] = useState<MobilePattern>('tabs');
  const [websiteStyle, setWebsiteStyle] = useState<WebsiteStyle>('landing');
  const [gameMode, setGameMode] = useState<GameMode>('runner');

  const [prompt, setPrompt] = useState(DEFAULT_PROMPTS[mode]);
  const [customName, setCustomName] = useState('');
  const [accent, setAccent] = useState<AccentTheme>('purple-blue');
  const [isBuilding, setIsBuilding] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setPrompt(DEFAULT_PROMPTS[mode]);
    setCustomName('');
    setError('');
  }, [mode]);

  const activePlatform: TargetPlatform =
    mode === 'app-creator'
      ? mobilePlatform
      : mode === 'website-creator'
      ? 'website'
      : 'game';

  const heading =
    mode === 'app-creator'
      ? 'AI App Creator'
      : mode === 'website-creator'
      ? 'Website Creator'
      : 'Game Creator';

  const description =
    mode === 'app-creator'
      ? 'Describe your Android or iPhone app idea and generate an interactive mobile prototype with clean HTML, CSS, and JavaScript.'
      : mode === 'website-creator'
      ? 'Describe your website concept to generate a responsive web experience with interactive sections and modern dark styling.'
      : 'Describe a browser or mobile game to generate a playable HTML5 game with touch buttons and live scoring.';

  const matchingTemplates = PROMPT_TEMPLATES.filter((tpl) => {
    if (mode === 'app-creator') return tpl.platform === 'android' || tpl.platform === 'iphone';
    if (mode === 'website-creator') return tpl.platform === 'website';
    return tpl.platform === 'game';
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (prompt.trim().length < 8) {
      setError('Please describe what you want to build in at least a few words.');
      return;
    }

    setIsBuilding(true);
    window.setTimeout(() => {
      onGenerateProject({
        prompt: prompt.trim(),
        platform: activePlatform,
        accent,
        options: {
          customName: customName.trim() || undefined,
          gameMode: mode === 'game-creator' ? gameMode : undefined,
          websiteStyle: mode === 'website-creator' ? websiteStyle : undefined,
          mobilePattern: mode === 'app-creator' ? mobilePattern : undefined,
        },
      });
      setIsBuilding(false);
    }, 280);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-violet-300">
          {mode === 'app-creator' && <Smartphone className="h-4 w-4" />}
          {mode === 'website-creator' && <Globe className="h-4 w-4" />}
          {mode === 'game-creator' && <Gamepad2 className="h-4 w-4" />}
          <span>JTK AI BUILDER</span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">{heading}</h1>
        <p className="text-sm sm:text-base text-slate-400">{description}</p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-slate-800/80 bg-[#111625] p-5 sm:p-7"
      >
        {/* Mode-Specific Controls */}
        {mode === 'app-creator' && (
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <span className="block text-sm font-semibold text-slate-200">Mobile Target</span>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setMobilePlatform('android')}
                  className={`flex min-h-[48px] items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors ${
                    mobilePlatform === 'android'
                      ? 'border-violet-500 bg-violet-600/20 text-white'
                      : 'border-slate-800 bg-[#0C101C] text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <Smartphone className="h-4 w-4 text-violet-300" />
                  <span>Android</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMobilePlatform('iphone')}
                  className={`flex min-h-[48px] items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors ${
                    mobilePlatform === 'iphone'
                      ? 'border-blue-500 bg-blue-600/20 text-white'
                      : 'border-slate-800 bg-[#0C101C] text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <TabletSmartphone className="h-4 w-4 text-blue-300" />
                  <span>iPhone</span>
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-sm font-semibold text-slate-200">App Layout</span>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'tabs', label: 'Bottom Tabs' },
                    { id: 'cards', label: 'Card Feed' },
                    { id: 'utility', label: 'Quick Utility' },
                    { id: 'catalog', label: 'Store Catalog' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setMobilePattern(item.id)}
                    className={`min-h-[42px] rounded-xl border px-3 text-xs font-medium transition-colors ${
                      mobilePattern === item.id
                        ? 'border-violet-500 bg-violet-600/15 text-white'
                        : 'border-slate-800 bg-[#0C101C] text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {mode === 'website-creator' && (
          <div className="space-y-2">
            <span className="block text-sm font-semibold text-slate-200">Website Style</span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {(
                [
                  { id: 'landing', label: 'Product Landing' },
                  { id: 'storefront', label: 'Online Store' },
                  { id: 'portfolio', label: 'Portfolio' },
                  { id: 'docs', label: 'Blog & Docs' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setWebsiteStyle(item.id)}
                  className={`min-h-[46px] rounded-xl border px-3 text-xs sm:text-sm font-medium transition-colors ${
                    websiteStyle === item.id
                      ? 'border-blue-500 bg-blue-600/20 text-white'
                      : 'border-slate-800 bg-[#0C101C] text-slate-300 hover:border-slate-700'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {mode === 'game-creator' && (
          <div className="space-y-2">
            <span className="block text-sm font-semibold text-slate-200">Playable Game Engine</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(
                [
                  { id: 'runner', label: 'Lagos Runner (3D Cartoon)', hint: '3D cartoon boy · run, jump, slide' },
                  { id: 'dodger', label: 'Arcade Space Dodger', hint: 'Canvas + touch buttons' },
                  { id: 'memory', label: 'Memory Card Match', hint: '4x4 puzzle board' },
                  { id: 'tapper', label: 'Reflex Target Tap', hint: '30s timer & combo' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setGameMode(item.id)}
                  className={`flex min-h-[54px] flex-col justify-center rounded-xl border px-4 py-2.5 text-left transition-colors ${
                    gameMode === item.id
                      ? 'border-violet-500 bg-gradient-to-r from-violet-600/20 to-blue-600/20 text-white'
                      : 'border-slate-800 bg-[#0C101C] text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <span className="text-sm font-semibold">{item.label}</span>
                  <span className="text-xs text-slate-400">{item.hint}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Large Prompt Box */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <label htmlFor="creatorPromptBox" className="text-sm font-semibold text-slate-200">
              Describe What You Want to Build
            </label>
            <button
              type="button"
              onClick={() => {
                setPrompt('');
                setError('');
              }}
              className="min-h-[36px] px-2 text-xs font-medium text-slate-400 hover:text-slate-200"
            >
              Clear text
            </button>
          </div>
          <textarea
            id="creatorPromptBox"
            rows={6}
            value={prompt}
            onChange={(e) => {
              setPrompt(e.target.value);
              if (error) setError('');
            }}
            placeholder="Write your idea in detail: screens, sections, features, buttons, or game mechanics..."
            className="w-full rounded-xl border border-slate-700/80 bg-[#0C101C] p-4 text-sm sm:text-base text-slate-100 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30 leading-relaxed"
          />
          {error && <p className="text-xs sm:text-sm text-rose-400">{error}</p>}
        </div>

        {/* Name & Accent */}
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="creatorProjectName" className="block text-sm font-semibold text-slate-200">
              Project Name (Optional)
            </label>
            <input
              id="creatorProjectName"
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="Auto-named from prompt"
              className="min-h-[44px] w-full rounded-xl border border-slate-700/80 bg-[#0C101C] px-4 text-sm text-slate-100 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30"
            />
          </div>

          <div className="space-y-2">
            <span className="block text-sm font-semibold text-slate-200">Color Theme</span>
            <div className="grid grid-cols-2 gap-2">
              {ACCENTS.map((key) => {
                const palette = ACCENT_PALETTES[key];
                const active = accent === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setAccent(key)}
                    className={`flex min-h-[44px] items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-medium transition-colors ${
                      active
                        ? 'border-violet-500 bg-violet-600/15 text-white'
                        : 'border-slate-800 bg-[#0C101C] text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-3.5 w-3.5 rounded-full shrink-0"
                      style={{
                        background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                      }}
                    />
                    <span className="truncate">{palette.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-slate-800/80">
          <p className="text-xs text-slate-400">
            Builds locally in HTML, CSS &amp; JavaScript with zero subscriptions.
          </p>
          <button
            type="submit"
            disabled={isBuilding}
            className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-6 py-3 text-sm font-semibold text-white transition-all hover:from-violet-500 hover:to-blue-500 active:scale-[0.98] disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            {isBuilding ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Building...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>Build {mode === 'game-creator' ? 'Game' : mode === 'website-creator' ? 'Website' : 'App'}</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Templates for this creator */}
      <section className="space-y-3">
        <h2 className="font-display text-base sm:text-lg font-semibold text-white">
          Quick Starter Ideas
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {matchingTemplates.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => {
                setPrompt(tpl.prompt);
                setAccent(tpl.accent);
                if (tpl.platform === 'android' || tpl.platform === 'iphone') {
                  setMobilePlatform(tpl.platform);
                }
              }}
              className="flex flex-col gap-1.5 rounded-xl border border-slate-800/80 bg-[#111625] p-4 text-left hover:border-violet-500/50 hover:bg-[#151C2F] transition-colors"
            >
              <span className="font-display text-sm font-semibold text-white">{tpl.title}</span>
              <span className="text-xs text-slate-400 line-clamp-2">{tpl.prompt}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
