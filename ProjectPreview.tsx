import { useEffect, useRef, useState } from 'react';
import {
  Code2,
  Download,
  Gamepad2,
  Globe,
  RefreshCw,
  Smartphone,
  TabletSmartphone,
} from 'lucide-react';
import { ProjectRecord, TargetPlatform } from '../types/builder';

interface ProjectPreviewProps {
  project: ProjectRecord | null;
  onOpenCodeEditor: () => void;
  onOpenExport: () => void;
  onRebuildProject: (projectId: string, nextPrompt: string, nextPlatform: TargetPlatform) => void;
  onGoToCreator: () => void;
}

export function ProjectPreview({
  project,
  onOpenCodeEditor,
  onOpenExport,
  onRebuildProject,
  onGoToCreator,
}: ProjectPreviewProps) {
  const [deviceFrame, setDeviceFrame] = useState<TargetPlatform>(project?.platform ?? 'android');
  const [refinePrompt, setRefinePrompt] = useState(project?.prompt ?? '');
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  useEffect(() => {
    if (project) {
      setDeviceFrame(project.platform);
      setRefinePrompt(project.prompt);
    }
  }, [project?.id, project?.platform, project?.prompt]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow) return;
      const data = event.data;
      if (!data || typeof data !== 'object') return;

      if (data.type === 'JTK_GAME_LOAD_REQ' && typeof data.gameKey === 'string') {
        try {
          const raw = window.localStorage.getItem(`jtk_preview_save_${data.gameKey}`);
          const payload = raw ? JSON.parse(raw) : null;
          iframeRef.current?.contentWindow?.postMessage(
            { type: 'JTK_GAME_LOAD', gameKey: data.gameKey, payload },
            '*'
          );
        } catch {
          // Ignore storage read errors gracefully
        }
      } else if (data.type === 'JTK_GAME_SAVE' && typeof data.gameKey === 'string') {
        try {
          window.localStorage.setItem(
            `jtk_preview_save_${data.gameKey}`,
            JSON.stringify(data.payload)
          );
        } catch {
          // Ignore storage write errors gracefully
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  if (!project) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-800/80 bg-[#111625] p-8 sm:p-10 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-white">No Project Selected</h1>
        <p className="text-sm text-slate-400">
          Create an Android app, iPhone app, website, or game to see its live interactive preview here.
        </p>
        <button
          type="button"
          onClick={onGoToCreator}
          className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:from-violet-500 hover:to-blue-500"
        >
          Open AI App Creator
        </button>
      </div>
    );
  }

  const handleRefineSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!refinePrompt.trim()) return;
    onRebuildProject(project.id, refinePrompt.trim(), deviceFrame);
  };

  const frameLabel =
    deviceFrame === 'android'
      ? 'Android Phone Preview'
      : deviceFrame === 'iphone'
      ? 'iPhone Preview'
      : deviceFrame === 'game'
      ? 'Interactive Game Viewport'
      : 'Desktop Browser Preview';

  return (
    <div className="space-y-6">
      {/* Preview Toolbar Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between rounded-2xl border border-slate-800/80 bg-[#111625] p-4 sm:p-5">
        <div className="min-w-0 space-y-1">
          <h1 className="font-display text-xl sm:text-2xl font-bold text-white truncate">
            Live Project Preview · {project.name}
          </h1>
          <p className="flex flex-wrap items-center gap-x-2 text-xs text-slate-400">
            <span>
              {project.platform === 'android'
                ? 'Android App'
                : project.platform === 'iphone'
                ? 'iPhone App'
                : project.platform === 'game'
                ? 'Game'
                : 'Website'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{project.category}</span>
            <span aria-hidden="true">·</span>
            <span>Interactive HTML/CSS/JS</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Device Viewport Switcher */}
          <div className="inline-flex rounded-xl border border-slate-800 bg-[#0C101C] p-1">
            {(
              [
                { id: 'android', label: 'Android', icon: Smartphone },
                { id: 'iphone', label: 'iPhone', icon: TabletSmartphone },
                { id: 'website', label: 'Web', icon: Globe },
                { id: 'game', label: 'Game', icon: Gamepad2 },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = deviceFrame === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setDeviceFrame(item.id)}
                  aria-label={`Preview in ${item.label} viewport`}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{item.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onOpenCodeEditor}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-slate-700/80 bg-[#171E31] px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-100 hover:border-blue-500/60 whitespace-nowrap shrink-0"
          >
            <Code2 className="h-4 w-4 text-blue-300" />
            <span>Code Editor</span>
          </button>

          <button
            type="button"
            onClick={onOpenExport}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:from-violet-500 hover:to-blue-500 whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Main Split: Interactive Device Viewport + Prompt Refiner */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-8 rounded-2xl border border-slate-800/80 bg-[#0D111D] p-4 sm:p-6">
          <div className="flex flex-col items-center">
            <p className="mb-4 text-xs font-medium text-slate-400">{frameLabel}</p>

            {deviceFrame === 'website' ? (
              <div className="w-full overflow-hidden rounded-xl border border-slate-700/80 bg-[#090B12] shadow-2xl">
                <div className="flex items-center gap-3 border-b border-slate-800 bg-[#131826] px-4 py-2.5">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-600" />
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-600" />
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-600" />
                  </div>
                  <div className="flex-1 truncate rounded-md bg-[#090B12] px-3 py-1 text-xs font-mono text-slate-400">
                    {project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.app
                  </div>
                </div>
                <iframe
                  ref={iframeRef}
                  title={`${project.name} live preview`}
                  srcDoc={project.files.standaloneHtml}
                  sandbox="allow-scripts"
                  className="h-[520px] sm:h-[580px] w-full border-0 bg-[#090B12]"
                />
              </div>
            ) : (
              <div
                className={`w-full max-w-[360px] overflow-hidden border-[6px] border-slate-800 bg-[#090B12] shadow-2xl ${
                  deviceFrame === 'iphone' ? 'rounded-[40px]' : 'rounded-[28px]'
                }`}
              >
                <div className="flex items-center justify-between bg-[#0E1320] px-5 py-2.5 text-[11px] font-mono text-slate-300 border-b border-slate-800/70">
                  <span className="tabular-nums">9:41</span>
                  {deviceFrame === 'iphone' ? (
                    <span
                      aria-hidden="true"
                      className="h-4 w-20 rounded-full bg-black border border-slate-800"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 rounded-full bg-black border border-slate-700"
                    />
                  )}
                  <span>5G</span>
                </div>

                <iframe
                  ref={iframeRef}
                  title={`${project.name} mobile preview`}
                  srcDoc={project.files.standaloneHtml}
                  sandbox="allow-scripts"
                  className="h-[540px] w-full border-0 bg-[#090B12]"
                />

                <div className="flex justify-center bg-[#0E1320] py-2 border-t border-slate-800/70">
                  <span
                    aria-hidden="true"
                    className={`h-1 rounded-full bg-slate-600 ${
                      deviceFrame === 'iphone' ? 'w-28' : 'w-20'
                    }`}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        <aside className="lg:col-span-4 space-y-5 rounded-2xl border border-slate-800/80 bg-[#111625] p-5">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-semibold text-white">
              Refine &amp; Rebuild
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Edit the prompt below or switch the device viewport above, then regenerate your prototype.
            </p>
          </div>

          <form onSubmit={handleRefineSubmit} className="space-y-4">
            <textarea
              rows={6}
              value={refinePrompt}
              onChange={(e) => setRefinePrompt(e.target.value)}
              aria-label="Refine project prompt"
              className="w-full rounded-xl border border-slate-700/80 bg-[#0C101C] p-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30 leading-relaxed"
            />
            <button
              type="submit"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-violet-500/40 bg-violet-600/20 px-4 py-2.5 text-sm font-semibold text-violet-200 transition-colors hover:bg-violet-600/30"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Rebuild Prototype</span>
            </button>
          </form>

          <div className="border-t border-slate-800/80 pt-4 space-y-2.5 text-xs text-slate-400">
            <div className="flex items-center justify-between">
              <span>Interactive Screen</span>
              <span className="text-slate-200 font-medium">Tap buttons &amp; items inside</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Stack</span>
              <span className="font-mono text-slate-200">HTML · CSS · JS</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
