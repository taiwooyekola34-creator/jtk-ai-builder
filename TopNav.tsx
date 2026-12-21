import { Download } from 'lucide-react';
import { NavSection } from '../types/builder';

interface TopNavProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  hasActiveProject: boolean;
}

const NAV_ITEMS: Array<{ id: NavSection; label: string }> = [
  { id: 'dashboard', label: 'Home' },
  { id: 'app-creator', label: 'App Creator' },
  { id: 'website-creator', label: 'Websites' },
  { id: 'game-creator', label: 'Games' },
  { id: 'projects', label: 'My Projects' },
];

export function TopNav({
  activeSection,
  onSelectSection,
  hasActiveProject,
}: TopNavProps) {
  return (
    <header className="sticky top-0 z-30 h-[52px] md:h-16 border-b border-slate-800/80 bg-[#090B12]/90 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onSelectSection('dashboard')}
          className="font-display text-base sm:text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded-md"
        >
          JTK AI BUILDER
        </button>

        <nav className="hidden md:flex items-center gap-7" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded-sm ${
                  isActive ? 'text-white' : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[1px] h-0.5 bg-gradient-to-r from-violet-500 to-blue-500"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={() => onSelectSection('export')}
            title={hasActiveProject ? 'Export active app or complete JTK AI BUILDER' : 'Export complete JTK AI BUILDER'}
            className="inline-flex min-h-[40px] md:min-h-[42px] items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white transition-all hover:from-violet-500 hover:to-blue-500 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
          >
            <Download className="h-4 w-4 shrink-0" />
            <span>Export Project</span>
          </button>
        </div>
      </div>
    </header>
  );
}
