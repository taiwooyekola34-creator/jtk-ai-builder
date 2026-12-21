import { useMemo, useState } from 'react';
import {
  Archive,
  Check,
  Copy,
  Download,
  Eye,
  FileCode2,
  FileJson,
  FolderArchive,
  Smartphone,
} from 'lucide-react';
import { ProjectRecord } from '../types/builder';
import {
  createWorkspaceBundleJson,
  createWorkspaceZipBlob,
  formatByteSize,
  getWorkspaceEntries,
} from '../utils/workspaceExporter';

interface ExportViewProps {
  projects: ProjectRecord[];
  activeProject: ProjectRecord | null;
  onSelectProject: (projectId: string) => void;
  onOpenPreview: () => void;
  onGoToCreator: () => void;
}

function downloadBlobFile(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function downloadTextFile(filename: string, content: string, mimeType: string) {
  downloadBlobFile(filename, new Blob([content], { type: mimeType }));
}

export function ExportView({
  projects,
  activeProject,
  onSelectProject,
  onOpenPreview,
  onGoToCreator,
}: ExportViewProps) {
  const [fileFilter, setFileFilter] = useState<'all' | 'config' | 'source'>('all');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [lastDownloaded, setLastDownloaded] = useState<string | null>(null);
  const [expandedFile, setExpandedFile] = useState<string | null>(null);

  const workspaceEntries = useMemo(() => getWorkspaceEntries(), []);
  const configCount = useMemo(
    () => workspaceEntries.filter((e) => e.category === 'config').length,
    [workspaceEntries]
  );
  const sourceCount = useMemo(
    () => workspaceEntries.filter((e) => e.category === 'source').length,
    [workspaceEntries]
  );
  const totalWorkspaceBytes = useMemo(
    () => workspaceEntries.reduce((sum, e) => sum + e.bytes, 0),
    [workspaceEntries]
  );

  const filteredEntries = useMemo(() => {
    if (fileFilter === 'all') return workspaceEntries;
    return workspaceEntries.filter((e) => e.category === fileFilter);
  }, [workspaceEntries, fileFilter]);

  const markCopied = (key: string) => {
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((current) => (current === key ? null : current));
    }, 2000);
  };

  const handleDownloadCompleteZip = () => {
    const zipBlob = createWorkspaceZipBlob();
    downloadBlobFile('jtk-ai-builder-complete.zip', zipBlob);
    setLastDownloaded('jtk-ai-builder-complete.zip');
  };

  const handleDownloadCompleteJson = () => {
    const json = createWorkspaceBundleJson();
    downloadTextFile('jtk-ai-builder-workspace.json', json, 'application/json;charset=utf-8');
    setLastDownloaded('jtk-ai-builder-workspace.json');
  };

  const handleCopyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      markCopied(key);
    } catch {
      setCopiedKey(null);
    }
  };

  const localRunCommands = [
    'unzip jtk-ai-builder-complete.zip',
    'cd jtk-ai-builder',
    'npm install',
    'npm run dev',
  ].join('\n');

  const slug =
    activeProject?.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'jtk-project';

  const handleDownloadStandalone = () => {
    if (!activeProject) return;
    downloadTextFile(`${slug}.html`, activeProject.files.standaloneHtml, 'text/html;charset=utf-8');
    setLastDownloaded(`${slug}.html`);
  };

  const handleDownloadBundleJson = () => {
    if (!activeProject) return;
    const bundle = {
      builder: 'JTK AI BUILDER',
      name: activeProject.name,
      platform: activeProject.platform,
      category: activeProject.category,
      prompt: activeProject.prompt,
      exportedAt: new Date().toISOString(),
      files: {
        'index.html': activeProject.files.html,
        'styles.css': activeProject.files.css,
        'app.js': activeProject.files.js,
      },
    };
    downloadTextFile(
      `${slug}-project.json`,
      JSON.stringify(bundle, null, 2),
      'application/json;charset=utf-8'
    );
    setLastDownloaded(`${slug}-project.json`);
  };

  const capacitorCommands = activeProject
    ? [
        `mkdir -p ${slug}-android/www && cd ${slug}-android`,
        `# Move downloaded index.html, styles.css, app.js into ./www/`,
        `npm init -y`,
        `npm install @capacitor/core @capacitor/cli @capacitor/android`,
        `npx cap init "${activeProject.name.replace(/"/g, '')}" "com.jtk.${slug.replace(/-/g, '') || 'app'}" --web-dir=www`,
        `npx cap add android && npx cap sync android`,
        `cd android && ./gradlew assembleDebug`,
        `# For Google Play Release AAB: ./gradlew bundleRelease`,
      ].join('\n')
    : '';

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Export Center
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Download the complete JTK AI BUILDER platform source and configuration files, or export individual generated apps and games.
          </p>
        </div>

        {activeProject ? (
          <button
            type="button"
            onClick={onOpenPreview}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-700/80 bg-[#171E31] px-4 py-2 text-sm font-semibold text-slate-100 hover:border-violet-500/60 whitespace-nowrap shrink-0"
          >
            <Eye className="h-4 w-4 text-violet-300" />
            <span>Back to Preview</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onGoToCreator}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-4 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0"
          >
            Open AI App Creator
          </button>
        )}
      </div>

      {lastDownloaded && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-xs sm:text-sm font-medium text-emerald-300"
        >
          Downloaded {lastDownloaded}
        </div>
      )}

      {/* Complete JTK AI BUILDER Platform Export */}
      <section className="rounded-2xl border border-violet-500/35 bg-[#111625] p-5 sm:p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600/30 to-blue-600/30 border border-violet-500/35">
              <FolderArchive className="h-5 w-5 text-violet-200" />
            </div>
            <div className="space-y-1">
              <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                Complete JTK AI BUILDER Project
              </h2>
              <p className="text-xs sm:text-sm text-slate-400">
                {workspaceEntries.length} total files · {configCount} configuration files · {sourceCount} source files · {formatByteSize(totalWorkspaceBytes)}
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0C101C] p-4 sm:p-5 space-y-4">
            <div className="space-y-1.5">
              <h3 className="font-display text-base font-semibold text-white">
                Complete Source ZIP Archive
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Downloads <span className="font-mono text-slate-200">jtk-ai-builder-complete.zip</span> with every configuration file (<span className="font-mono text-slate-300">package.json</span>, <span className="font-mono text-slate-300">vite.config.ts</span>, <span className="font-mono text-slate-300">tsconfig.json</span>, <span className="font-mono text-slate-300">index.html</span>, <span className="font-mono text-slate-300">metadata.json</span>, <span className="font-mono text-slate-300">.env.example</span>, <span className="font-mono text-slate-300">.gitignore</span>) and the entire <span className="font-mono text-slate-300">src/</span> directory ready for <span className="font-mono text-slate-300">npm install</span>.
              </p>
            </div>
            <button
              type="button"
              onClick={handleDownloadCompleteZip}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-3 text-sm font-semibold text-white hover:from-violet-500 hover:to-blue-500 active:scale-[0.99]"
            >
              <Archive className="h-4 w-4" />
              <span>Download Complete Project (.zip)</span>
            </button>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0C101C] p-4 sm:p-5 space-y-4">
            <div className="space-y-1.5">
              <h3 className="font-display text-base font-semibold text-white">
                Full Workspace JSON Snapshot
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Downloads <span className="font-mono text-slate-200">jtk-ai-builder-workspace.json</span> containing all {workspaceEntries.length} file paths and contents in one structured JSON file for backup or tooling import.
              </p>
            </div>
            <button
              type="button"
              onClick={handleDownloadCompleteJson}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-slate-700/80 bg-[#171E31] px-5 py-3 text-sm font-semibold text-white hover:border-blue-500/60"
            >
              <FileJson className="h-4 w-4 text-blue-300" />
              <span>Download Full Snapshot (.json)</span>
            </button>
          </div>
        </div>

        {/* Workspace File Manifest & Individual File Downloads */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-sm sm:text-base font-semibold text-white">
                Included Configuration &amp; Source Files
              </h3>
              <p className="text-xs text-slate-400">
                Inspect, copy, or download any file from the current JTK AI BUILDER workspace.
              </p>
            </div>

            <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-[#0C101C] p-1 self-start sm:self-auto">
              {(
                [
                  { id: 'all', label: `All (${workspaceEntries.length})` },
                  { id: 'config', label: `Config (${configCount})` },
                  { id: 'source', label: `Source (${sourceCount})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFileFilter(tab.id)}
                  className={`min-h-[36px] rounded-lg px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                    fileFilter === tab.id
                      ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-slate-800/80 rounded-xl border border-slate-800 bg-[#0C101C]">
            {filteredEntries.map((entry) => {
              const isExpanded = expandedFile === entry.path;
              const isCopied = copiedKey === `file:${entry.path}`;
              const baseName = entry.path.split('/').pop() || entry.path;
              return (
                <div key={entry.path} className="px-3.5 py-2.5 sm:px-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setExpandedFile(isExpanded ? null : entry.path)}
                      className="flex min-h-[36px] items-center gap-2.5 text-left min-w-0"
                    >
                      <FileCode2
                        className={`h-4 w-4 shrink-0 ${
                          entry.category === 'config' ? 'text-blue-400' : 'text-violet-400'
                        }`}
                      />
                      <div className="min-w-0">
                        <p className="font-mono text-xs sm:text-sm font-medium text-slate-100 truncate">
                          {entry.path}
                        </p>
                        <p className="text-[11px] text-slate-400 tabular-nums">
                          {entry.category === 'config' ? 'Config' : 'Source'} · {entry.lines} lines · {formatByteSize(entry.bytes)}
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleCopyText(`file:${entry.path}`, entry.content)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-800 bg-[#151B2E] px-3 text-xs font-medium text-slate-200 hover:border-violet-500/60"
                      >
                        {isCopied ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        <span>{isCopied ? 'Copied' : 'Copy'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          downloadTextFile(baseName, entry.content, 'text/plain;charset=utf-8');
                          setLastDownloaded(entry.path);
                        }}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#171E31] px-3 text-xs font-semibold text-white hover:border-blue-500/60"
                      >
                        <Download className="h-3.5 w-3.5 text-blue-300" />
                        <span>Save</span>
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <pre className="mt-2.5 max-h-56 overflow-auto rounded-lg border border-slate-800 bg-[#090B12] p-3 font-mono text-[11px] leading-relaxed text-slate-300">
                      {entry.content}
                    </pre>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Local Setup Steps */}
        <div className="rounded-xl border border-slate-800 bg-[#0C101C] p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="font-display text-sm font-semibold text-white">
              Run Complete JTK AI BUILDER Locally
            </h3>
            <button
              type="button"
              onClick={() => handleCopyText('localRun', localRunCommands)}
              className="inline-flex min-h-[38px] items-center gap-1.5 self-start sm:self-auto rounded-lg border border-slate-700/80 bg-[#171E31] px-3 text-xs font-semibold text-white hover:border-violet-500/60"
            >
              {copiedKey === 'localRun' ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedKey === 'localRun' ? 'Copied' : 'Copy Commands'}</span>
            </button>
          </div>
          <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-[#090B12] p-3 font-mono text-xs leading-relaxed text-slate-300">
            {localRunCommands}
          </pre>
        </div>
      </section>

      {/* Generated App / Website / Game Export */}
      {activeProject && (
        <section className="space-y-4 pt-2 border-t border-slate-800/80">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-white">
              Export Individual Built Project
            </h2>
            <p className="text-sm text-slate-400">
              Export a single app, website, or game created inside JTK AI BUILDER (such as {activeProject.name}).
            </p>
          </div>

          {projects.length > 1 && (
            <div className="rounded-2xl border border-slate-800/80 bg-[#111625] p-4 sm:p-5 space-y-2.5">
              <label htmlFor="exportProjectSelect" className="block text-xs font-semibold text-slate-300">
                Selected Generated Project
              </label>
              <select
                id="exportProjectSelect"
                value={activeProject.id}
                onChange={(e) => onSelectProject(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-slate-700/80 bg-[#0C101C] px-4 text-sm text-white focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30"
              >
                {projects.map((proj) => (
                  <option key={proj.id} value={proj.id}>
                    {proj.name} ({proj.platform})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex flex-col justify-between rounded-2xl border border-slate-800/80 bg-[#111625] p-5 sm:p-6 space-y-5">
              <div className="space-y-2">
                <h3 className="font-display text-lg font-semibold text-white">
                  Standalone Web &amp; Mobile Package
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Combines HTML, CSS, and JavaScript into one portable <span className="font-mono text-slate-200">{slug}.html</span> file you can open directly on Android Chrome or desktop browsers.
                </p>
              </div>
              <button
                type="button"
                onClick={handleDownloadStandalone}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-3 text-sm font-semibold text-white hover:from-violet-500 hover:to-blue-500 active:scale-[0.99]"
              >
                <Download className="h-4 w-4" />
                <span>Download {slug}.html</span>
              </button>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-slate-800/80 bg-[#111625] p-5 sm:p-6 space-y-5">
              <div className="space-y-2">
                <h3 className="font-display text-lg font-semibold text-white">
                  Structured Project Bundle
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Exports the project prompt, metadata, and separated <span className="font-mono text-slate-200">index.html</span>, <span className="font-mono text-slate-200">styles.css</span>, and <span className="font-mono text-slate-200">app.js</span> files as JSON.
                </p>
              </div>
              <button
                type="button"
                onClick={handleDownloadBundleJson}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-slate-700/80 bg-[#171E31] px-5 py-3 text-sm font-semibold text-white hover:border-blue-500/60"
              >
                <FileJson className="h-4 w-4 text-blue-300" />
                <span>Download {slug}-project.json</span>
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800/80 bg-[#111625] p-5 sm:p-6 space-y-4">
            <h3 className="font-display text-base sm:text-lg font-semibold text-white">
              Individual Source Files &amp; Clipboard
            </h3>

            <div className="grid gap-3 sm:grid-cols-4">
              <button
                type="button"
                onClick={() => {
                  downloadTextFile('index.html', activeProject.files.html, 'text/html;charset=utf-8');
                  setLastDownloaded('index.html');
                }}
                className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-slate-800 bg-[#0C101C] px-3 py-2 font-mono text-xs text-slate-200 hover:border-violet-500/60"
              >
                <FileCode2 className="h-4 w-4 text-violet-400" />
                <span>index.html</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  downloadTextFile('styles.css', activeProject.files.css, 'text/css;charset=utf-8');
                  setLastDownloaded('styles.css');
                }}
                className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-slate-800 bg-[#0C101C] px-3 py-2 font-mono text-xs text-slate-200 hover:border-blue-500/60"
              >
                <FileCode2 className="h-4 w-4 text-blue-400" />
                <span>styles.css</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  downloadTextFile('app.js', activeProject.files.js, 'text/javascript;charset=utf-8');
                  setLastDownloaded('app.js');
                }}
                className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-slate-800 bg-[#0C101C] px-3 py-2 font-mono text-xs text-slate-200 hover:border-violet-500/60"
              >
                <FileCode2 className="h-4 w-4 text-teal-400" />
                <span>app.js</span>
              </button>
              <button
                type="button"
                onClick={() => handleCopyText('standaloneHtml', activeProject.files.standaloneHtml)}
                className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-slate-700/80 bg-[#171E31] px-3 py-2 text-xs font-semibold text-white hover:border-violet-500/60"
              >
                {copiedKey === 'standaloneHtml' ? (
                  <Check className="h-4 w-4 text-emerald-400" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                <span>{copiedKey === 'standaloneHtml' ? 'Copied!' : 'Copy HTML'}</span>
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800/80 bg-[#111625] p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 border border-violet-500/30">
                  <Smartphone className="h-4 w-4 text-violet-300" />
                </div>
                <div>
                  <h3 className="font-display text-base sm:text-lg font-semibold text-white">
                    Build an Android APK or App Bundle (.aab)
                  </h3>
                  <p className="text-xs text-slate-400">
                    Source files export ready for Android WebView or Capacitor. Compile locally with Android Studio to produce an APK or AAB.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleCopyText('capacitor', capacitorCommands)}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-slate-700/80 bg-[#171E31] px-4 py-2 text-xs font-semibold text-white hover:border-violet-500/60 shrink-0"
              >
                {copiedKey === 'capacitor' ? (
                  <Check className="h-4 w-4 text-emerald-400" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                <span>{copiedKey === 'capacitor' ? 'Commands Copied' : 'Copy Build Commands'}</span>
              </button>
            </div>

            <ol className="space-y-2 text-xs sm:text-sm text-slate-300 leading-relaxed list-decimal list-inside">
              <li>
                Download <span className="font-mono text-violet-300">index.html</span>,{' '}
                <span className="font-mono text-blue-300">styles.css</span>, and{' '}
                <span className="font-mono text-teal-300">app.js</span> above and place them inside a{' '}
                <span className="font-mono text-slate-100">www/</span> folder.
              </li>
              <li>
                Wrap the <span className="font-mono text-slate-100">www/</span> folder with Capacitor and add the Android project, or load it directly inside an Android Studio WebView <span className="font-mono text-slate-100">assets/</span> directory.
              </li>
              <li>
                Build a testable APK with <span className="font-mono text-slate-100">./gradlew assembleDebug</span>, or open the <span className="font-mono text-slate-100">android/</span> folder in Android Studio and select <span className="font-semibold text-white">Build &gt; Generate Signed Bundle / APK</span> for a Google Play <span className="font-mono text-slate-100">.aab</span>.
              </li>
            </ol>

            <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-[#0C101C] p-3.5 font-mono text-[11px] leading-relaxed text-slate-300">
              {capacitorCommands}
            </pre>
          </div>
        </section>
      )}
    </div>
  );
}
