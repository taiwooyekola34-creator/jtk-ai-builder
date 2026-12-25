import { useEffect, useState } from 'react';
import { CodeEditorView } from './CodeEditorView';
import { CreatorWorkspace } from './CreatorWorkspace';
import { DashboardView } from './DashboardView';
import { ExportView } from './ExportView';
import { MobileBottomNav } from './MobileBottomNav';
import { MyProjectsView } from './MyProjectsView';
import { ProjectPreview } from './ProjectPreview';
import { TopNav } from './TopNav'
import { STARTER_PROJECTS } from './starterProjects';
import { DEFAULT_BUILDER_CONFIG } from './builder';
import { TargetPlatform, AccentTheme, CaseStyle, WebsiteStyle, MobilePattern, NavSection, GeneratedFiles, ProjectRecord, PromptTemplate } from './builder';
import { buildStandaloneHtml, createProjectRecord, generateProjectFiles, GeneratorOptions } from './appGenerator';
function loadInitialProjects(): ProjectRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ProjectRecord[];
      if (Array.isArray(parsed) && parsed.length > 0) {
  const existingRunner = parsed.find((item) => item.id === "lagos-runner-v1");
  if (!existingRunner) { try { return [...parsed, buildLagosRunnerStarter()]; } catch { return parsed; } }
  const upgradedRunner = { ...existingRunner, id: "lagos-runner-v1", name: "Lagos Runner — MVP" };
  const withoutOldStarterRunner = parsed.filter((item) => item.id !== "lagos-runner-v1");
  return [
    upgradedRunner,
    ...withoutOldStarterRunner,
  ];
      }
  }
} catch {
  // Fallback to starter projects
}

try { return [buildLagosRunnerStarter()]; } catch { try { return buildStarterProjects(); } catch { return []; } }
}

export default function App() {
  const [projects, setProjects] = useState<ProjectRecord[]>(loadInitialProjects);
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [activeProjectId, setActiveProjectId] = useState<string | null>(() => {
    const initial = loadInitialProjects();
    return initial[0]?.id ?? null;
  });
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [projects]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 3000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const activeProject =
    projects.find((item) => item.id === activeProjectId) ?? projects[0] ?? null;

  const navigateTo = (section: NavSection) => {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGenerateProject = ({
    prompt,
    platform,
    accent,
    options = {},
  }: {
    prompt: string;
    platform: TargetPlatform;
    accent: AccentTheme;
    options?: GeneratorOptions;
  }) => {
    const created = createProjectRecord(prompt, platform, accent, options);
    setProjects((prev) => [created, ...prev]);
    setActiveProjectId(created.id);
    navigateTo('preview');
    setNotice(`Built "${created.name}"`);
  };

  const handleQuickBuild = (prompt: string, platform: TargetPlatform) => {
    handleGenerateProject({
      prompt,
      platform,
      accent: 'purple-blue',
    });
  };

  const handleRebuildProject = (
    projectId: string,
    nextPrompt: string,
    nextPlatform: TargetPlatform
  ) => {
    setProjects((prev) =>
      prev.map((proj) => {
        if (proj.id !== projectId) return proj;
        const generated = generateProjectFiles(nextPrompt, nextPlatform, proj.accent, {
          customName: proj.name,
        });
        return {
          ...proj,
          prompt: nextPrompt,
          platform: nextPlatform,
          category: generated.category,
          updatedAt: new Date().toISOString(),
          files: generated.files,
        };
      })
    );
    setNotice('Rebuilt live preview');
  };

  const handleSaveCode = (projectId: string, html: string, css: string, js: string) => {
    setProjects((prev) =>
      prev.map((proj) => {
        if (proj.id !== projectId) return proj;
        return {
          ...proj,
          updatedAt: new Date().toISOString(),
          files: {
            html,
            css,
            js,
            standaloneHtml: buildStandaloneHtml(html, css, js),
          },
        };
      })
    );
    setNotice('Code changes saved to preview');
  };

  const handleOpenPreview = (project: ProjectRecord) => {
    setActiveProjectId(project.id);
    navigateTo('preview');
  };

  const handleOpenCodeEditor = (project: ProjectRecord) => {
    setActiveProjectId(project.id);
    navigateTo('code-editor');
  };

  const handleOpenExport = (project: ProjectRecord) => {
    setActiveProjectId(project.id);
    navigateTo('export');
  };

  const handleRenameProject = (projectId: string, nextName: string) => {
    setProjects((prev) =>
      prev.map((proj) => {
        if (proj.id !== projectId) return proj;
        const generated = generateProjectFiles(proj.prompt, proj.platform, proj.accent, {
          customName: nextName,
        });
        return {
          ...proj,
          name: nextName,
          updatedAt: new Date().toISOString(),
          files: generated.files,
        };
      })
    );
    setNotice(`Renamed to "${nextName}"`);
  };

  const handleDuplicateProject = (project: ProjectRecord) => {
    const now = new Date().toISOString();
    const copyName = `${project.name} Copy`;
    const generated = generateProjectFiles(project.prompt, project.platform, project.accent, {
      customName: copyName,
    });
    const duplicated: ProjectRecord = {
      ...project,
      id: `proj_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name: copyName,
      createdAt: now,
      updatedAt: now,
      files: generated.files,
    };
    setProjects((prev) => [duplicated, ...prev]);
    setNotice(`Duplicated "${project.name}"`);
  };

  const handleDeleteProject = (projectId: string) => {
    setProjects((prev) => {
      const remaining = prev.filter((proj) => proj.id !== projectId);
      if (activeProjectId === projectId) {
        setActiveProjectId(remaining[0]?.id ?? null);
      }
      return remaining;
    });
    setNotice('Project deleted');
  };

  const isCreatorSection =
    activeSection === 'app-creator' ||
    activeSection === 'website-creator' ||
    activeSection === 'game-creator';

  return (
    <div className="min-h-screen flex flex-col bg-[#090B12] text-slate-100">
      <TopNav
        activeSection={activeSection}
        onSelectSection={navigateTo}
        hasActiveProject={Boolean(activeProject)}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 pb-24 md:pb-12">
        {isCreatorSection && (
          <div className="mx-auto max-w-4xl mb-6 flex items-center gap-1.5 overflow-x-auto rounded-xl border border-slate-800 bg-[#0D111D] p-1">
            {(
              [
                { id: 'app-creator', label: 'AI App Creator' },
                { id: 'website-creator', label: 'Website Creator' },
                { id: 'game-creator', label: 'Game Creator' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => navigateTo(tab.id)}
                className={`min-h-[40px] flex-1 rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  activeSection === tab.id
                    ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}

        {activeSection === 'dashboard' && (
          <DashboardView
            projects={projects}
            activeProject={activeProject}
            onNavigate={navigateTo}
            onOpenPreview={handleOpenPreview}
            onOpenCodeEditor={handleOpenCodeEditor}
            onQuickBuild={handleQuickBuild}
          />
        )}

        {(activeSection === 'app-creator' ||
          activeSection === 'website-creator' ||
          activeSection === 'game-creator') && (
          <CreatorWorkspace
            mode={activeSection}
            onGenerateProject={handleGenerateProject}
          />
        )}

        {activeSection === 'preview' && (
          <ProjectPreview
            project={activeProject}
            onOpenCodeEditor={() => navigateTo('code-editor')}
            onOpenExport={() => navigateTo('export')}
            onRebuildProject={handleRebuildProject}
            onGoToCreator={() => navigateTo('app-creator')}
          />
        )}

        {activeSection === 'code-editor' && (
          <CodeEditorView
            project={activeProject}
            onSaveCode={handleSaveCode}
            onOpenPreview={() => navigateTo('preview')}
            onOpenExport={() => navigateTo('export')}
            onGoToCreator={() => navigateTo('app-creator')}
          />
        )}

        {activeSection === 'projects' && (
          <MyProjectsView
            projects={projects}
            activeProjectId={activeProject?.id ?? null}
            onOpenPreview={handleOpenPreview}
            onOpenCodeEditor={handleOpenCodeEditor}
            onExportProject={handleOpenExport}
            onRenameProject={handleRenameProject}
            onDuplicateProject={handleDuplicateProject}
            onDeleteProject={handleDeleteProject}
            onCreateNew={() => navigateTo('app-creator')}
          />
        )}

        {activeSection === 'export' && (
          <ExportView
            projects={projects}
            activeProject={activeProject}
            onSelectProject={(id) => setActiveProjectId(id)}
            onOpenPreview={() => navigateTo('preview')}
            onGoToCreator={() => navigateTo('app-creator')}
          />
        )}
      </main>

      <footer className="hidden md:block border-t border-slate-800/70 py-6 text-xs text-slate-500">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 lg:px-8">
          <span>JTK AI BUILDER</span>
          <span>Create Android Apps, iPhone Apps, Websites &amp; Games</span>
        </div>
      </footer>

      <MobileBottomNav activeSection={activeSection} onSelectSection={navigateTo} />

      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 rounded-xl border border-violet-500/40 bg-[#151B2E] px-4 py-2.5 text-xs sm:text-sm font-medium text-white shadow-xl"
        >
          {notice}
        </div>
      )}
    </div>
  );
}
