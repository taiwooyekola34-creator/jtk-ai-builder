import { useEffect, useState } from 'react';
import { Check, Copy, Download, Eye, Play, RotateCcw } from 'lucide-react';
import { ProjectRecord } from '../types/builder';

interface CodeEditorViewProps {
  project: ProjectRecord | null;
  onSaveCode: (projectId: string, html: string, css: string, js: string) => void;
  onOpenPreview: () => void;
  onOpenExport: () => void;
  onGoToCreator: () => void;
}

type CodeFileTab = 'html' | 'css' | 'js';

export function CodeEditorView({
  project,
  onSaveCode,
  onOpenPreview,
  onOpenExport,
  onGoToCreator,
}: CodeEditorViewProps) {
  const [activeTab, setActiveTab] = useState<CodeFileTab>('html');
  const [html, setHtml] = useState(project?.files.html ?? '');
  const [css, setCss] = useState(project?.files.css ?? '');
  const [js, setJs] = useState(project?.files.js ?? '');
  const [copied, setCopied] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (project) {
      setHtml(project.files.html);
      setCss(project.files.css);
      setJs(project.files.js);
      setSavedNotice(false);
    }
  }, [project?.id, project?.files.html, project?.files.css, project?.files.js]);

  if (!project) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-800/80 bg-[#111625] p-8 sm:p-10 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-white">No Project Open in Editor</h1>
        <p className="text-sm text-slate-400">
          Create or select a project first to inspect and edit its HTML, CSS, and JavaScript code.
        </p>
        <button
          type="button"
          onClick={onGoToCreator}
          className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Create a Project
        </button>
      </div>
    );
  }

  const currentCode = activeTab === 'html' ? html : activeTab === 'css' ? css : js;
  const lineCount = currentCode.split('\n').length;

  const hasUnsavedChanges =
    html !== project.files.html || css !== project.files.css || js !== project.files.js;

  const handleCodeChange = (nextValue: string) => {
    if (activeTab === 'html') setHtml(nextValue);
    else if (activeTab === 'css') setCss(nextValue);
    else setJs(nextValue);
  };

  const handleApply = () => {
    onSaveCode(project.id, html, css, js);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleReset = () => {
    setHtml(project.files.html);
    setCss(project.files.css);
    setJs(project.files.js);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Code Editor Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between rounded-2xl border border-slate-800/80 bg-[#111625] p-4 sm:p-5">
        <div className="min-w-0 space-y-1">
          <h1 className="font-display text-xl sm:text-2xl font-bold text-white truncate">
            Code Editor · {project.name}
          </h1>
          <p className="flex flex-wrap items-center gap-x-2 text-xs text-slate-400">
            <span>{hasUnsavedChanges ? 'Unsaved edits' : 'Synced with preview'}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{lineCount} lines</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{currentCode.length} chars</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleApply}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:from-violet-500 hover:to-blue-500 whitespace-nowrap shrink-0"
          >
            {savedNotice ? <Check className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            <span>{savedNotice ? 'Saved & Applied' : 'Save & Apply'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenPreview}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-700/80 bg-[#171E31] px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-100 hover:border-violet-500/60 whitespace-nowrap shrink-0"
          >
            <Eye className="h-4 w-4 text-violet-300" />
            <span>Live Preview</span>
          </button>

          <button
            type="button"
            onClick={onOpenExport}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-700/80 bg-[#171E31] px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-100 hover:border-blue-500/60 whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4 text-blue-300" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* File Tabs + Editable Code Surface */}
      <div className="rounded-2xl border border-slate-800/80 bg-[#0D111D] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl border border-slate-800 bg-[#090B12] p-1">
            {(
              [
                { id: 'html', label: 'index.html' },
                { id: 'css', label: 'styles.css' },
                { id: 'js', label: 'app.js' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[38px] rounded-lg px-3.5 py-1.5 font-mono text-xs font-medium transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-violet-600 text-white'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {hasUnsavedChanges && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-700/80 bg-[#151C2E] px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-700/80 bg-[#151C2E] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-violet-500/60"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy File'}</span>
            </button>
          </div>
        </div>

        <textarea
          value={currentCode}
          onChange={(e) => handleCodeChange(e.target.value)}
          spellCheck={false}
          aria-label={`Edit ${activeTab} source code`}
          className="h-[460px] sm:h-[540px] w-full rounded-xl border border-slate-800 bg-[#07090F] p-4 font-mono text-xs sm:text-[13px] leading-relaxed text-slate-100 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30 resize-y"
        />
      </div>
    </div>
  );
}
