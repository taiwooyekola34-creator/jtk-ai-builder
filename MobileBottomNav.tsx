import { Code2, Eye, FolderKanban, Home, Sparkles } from 'lucide-react';
import { NavSection } from '../types/builder';

interface MobileBottomNavProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
}

const MOBILE_TABS: Array<{
  id: NavSection;
  label: string;
  icon: typeof Home;
  matches?: NavSection[];
}> = [
  { id: 'dashboard', label: 'Home', icon: Home },
  {
    id: 'app-creator',
    label: 'Create',
    icon: Sparkles,
    matches: ['app-creator', 'website-creator', 'game-creator'],
  },
  { id: 'preview', label: 'Preview', icon: Eye },
  { id: 'code-editor', label: 'Code', icon: Code2 },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
];

export function MobileBottomNav({ activeSection, onSelectSection }: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-slate-800/90 bg-[#0D101B]/95 backdrop-blur-md pb-safe"
    >
      <div className="grid grid-cols-5 h-14">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive =
            activeSection === tab.id || Boolean(tab.matches?.includes(activeSection));
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectSection(tab.id)}
              className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet-500 ${
                isActive ? 'text-violet-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className={`h-5 w-5 ${isActive ? 'text-violet-400' : 'text-slate-400'}`} />
              <span className="text-[11px] font-medium tracking-tight">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
