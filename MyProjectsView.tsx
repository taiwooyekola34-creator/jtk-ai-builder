import { useMemo, useState } from 'react';
import {
  Code2,
  Copy,
  Download,
  ExternalLink,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { ProjectRecord, TargetPlatform } from '../types/builder';

interface MyProjectsViewProps {
  projects: ProjectRecord[];
  activeProjectId: string | null;
  onOpenPreview: (project: ProjectRecord) => void;
  onOpenCodeEditor: (project: ProjectRecord) => void;
  onExportProject: (project: ProjectRecord) => void;
  onRenameProject: (projectId: string, nextName: string) => void;
  onDuplicateProject: (project: ProjectRecord) => void;
  onDeleteProject: (projectId: string) => void;
  onCreateNew: () => void;
}

type PlatformFilter = 'all' | TargetPlatform;

function formatPlatform(platform: TargetPlatform): string {
  if (platform === 'android') return 'Android App';
  if (platform === 'iphone') return 'iPhone App';
  if (platform === 'game') return 'Game';
  return 'Website';
}

function formatDateLabel(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export function MyProjectsView({
  projects,
  activeProjectId,
  onOpenPreview,
  onOpenCodeEditor,
  onExportProject,
  onRenameProject,
  onDuplicateProject,
  onDeleteProject,
  onCreateNew,
}: MyProjectsViewProps) {
  const [filter, setFilter] = useState<PlatformFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');

  const filteredProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesPlatform = filter === 'all' || project.platform === filter;
      const matchesQuery =
        !query ||
        project.name.toLowerCase().includes(query) ||
        project.prompt.toLowerCase().includes(query) ||
        project.category.toLowerCase().includes(query);
      return matchesPlatform && matchesQuery;
    });
  }, [projects, filter, searchQuery]);

  const startRename = (project: ProjectRecord) => {
    setEditingId(project.id);
    setDraftName(project.name);
  };

  const commitRename = (projectId: string) => {
    const trimmed = draftName.trim();
    if (trimmed) {
      onRenameProject(projectId, trimmed);
    }
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            My Projects
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Open, edit code, duplicate, or export any Android app, iPhone app, website, or game you built.
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateNew}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:from-violet-500 hover:to-blue-500 whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>New Project</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-2xl border border-slate-800/80 bg-[#111625] p-3.5 sm:p-4">
        <div className="flex items-center gap-1 overflow-x-auto rounded-xl border border-slate-800 bg-[#0C101C] p-1">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'android', label: 'Android' },
              { id: 'iphone', label: 'iPhone' },
              { id: 'website', label: 'Website' },
              { id: 'game', label: 'Game' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                filter === tab.id
                  ? 'bg-violet-600 text-white'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search projects..."
            aria-label="Search saved projects"
            className="min-h-[44px] w-full rounded-xl border border-slate-700/80 bg-[#0C101C] pl-10 pr-4 text-sm text-slate-100 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30"
          />
        </div>
      </div>

      {/* Projects Grid */}
      {filteredProjects.length === 0 ? (
        <div className="rounded-2xl border border-slate-800/80 bg-[#111625] p-8 sm:p-10 text-center space-y-3">
          <p className="text-base font-semibold text-white">No matching projects</p>
          <p className="text-sm text-slate-400">
            {projects.length === 0
              ? 'Create your first app, website, or game using the prompt box.'
              : 'Try clearing your search or switching platform filters.'}
          </p>
          <button
            type="button"
            onClick={() => {
              if (projects.length === 0) {
                onCreateNew();
              } else {
                setFilter('all');
                setSearchQuery('');
              }
            }}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-700 bg-[#171E31] px-4 py-2 text-sm font-medium text-white hover:border-violet-500/60"
          >
            {projects.length === 0 ? 'Create Project' : 'Reset Filters'}
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => {
            const isActive = project.id === activeProjectId;
            const isEditing = editingId === project.id;

            return (
              <article
                key={project.id}
                className={`flex flex-col justify-between rounded-2xl border p-5 transition-colors ${
                  isActive
                    ? 'border-violet-500/70 bg-[#141A2D]'
                    : 'border-slate-800/80 bg-[#111625] hover:border-slate-700'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    {isEditing ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          commitRename(project.id);
                        }}
                        className="flex w-full items-center gap-2"
                      >
                        <input
                          type="text"
                          value={draftName}
                          onChange={(e) => setDraftName(e.target.value)}
                          autoFocus
                          onBlur={() => commitRename(project.id)}
                          className="min-h-[38px] w-full rounded-lg border border-violet-500 bg-[#0C101C] px-3 text-sm font-semibold text-white focus:outline-none"
                        />
                      </form>
                    ) : (
                      <h2 className="font-display text-lg font-semibold text-white truncate">
                        {project.name}
                      </h2>
                    )}
                  </div>

                  <p className="flex flex-wrap items-center gap-x-2 text-xs text-slate-400">
                    <span className="text-blue-300 font-medium">
                      {formatPlatform(project.platform)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{project.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{formatDateLabel(project.updatedAt)}</span>
                  </p>

                  <p className="text-sm text-slate-300 line-clamp-3 leading-relaxed">
                    {project.prompt}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onOpenPreview(project)}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-violet-600/20 px-3 py-2 text-xs font-semibold text-violet-200 hover:bg-violet-600/35 transition-colors whitespace-nowrap shrink-0"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Preview</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenCodeEditor(project)}
                      aria-label={`Edit code for ${project.name}`}
                      title="Code Editor"
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-700/80 bg-[#171E31] px-3 py-2 text-xs font-semibold text-slate-200 hover:border-blue-500/60 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Code2 className="h-3.5 w-3.5 text-blue-300" />
                      <span>Code</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => onExportProject(project)}
                      aria-label={`Export ${project.name}`}
                      title="Export project"
                      className="flex min-h-[42px] min-w-[40px] items-center justify-center rounded-xl text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                    >
                      <Download className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => startRename(project)}
                      aria-label={`Rename ${project.name}`}
                      title="Rename project"
                      className="flex min-h-[42px] min-w-[40px] items-center justify-center rounded-xl text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDuplicateProject(project)}
                      aria-label={`Duplicate ${project.name}`}
                      title="Duplicate project"
                      className="flex min-h-[42px] min-w-[40px] items-center justify-center rounded-xl text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteProject(project.id)}
                      aria-label={`Delete ${project.name}`}
                      title="Delete project"
                      className="flex min-h-[42px] min-w-[40px] items-center justify-center rounded-xl text-slate-400 hover:bg-rose-500/15 hover:text-rose-300 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
