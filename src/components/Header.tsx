import { useLocation } from 'react-router-dom';
import { Menu, UserCircle } from 'lucide-react';
import ConnectionStatus from './ConnectionStatus';
import ThemeToggle from './ThemeToggle';
import { pageTitles } from './navItems';

interface Props { onMenuClick: () => void }

export default function Header({ onMenuClick }: Props) {
  const { pathname } = useLocation();
  const title = pageTitles[pathname] ?? 'Rivet';
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8 dark:border-white/10 dark:bg-night/95">
      <div className="flex min-w-0 items-center gap-3">
        <button onClick={onMenuClick} className="rounded-lg p-2 hover:bg-slate-100 lg:hidden dark:hover:bg-white/10" aria-label="Open menu">
          <Menu className="h-6 w-6 text-navy dark:text-white" />
        </button>
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy text-sm font-bold text-white lg:hidden">R</div>
        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold text-navy sm:text-lg dark:text-white">{title}</h1>
          <p className="hidden truncate text-xs text-slate-500 sm:block dark:text-slate-400">Book Alts Industrial</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <ConnectionStatus />
        <ThemeToggle />
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-slate-300" title="User profile">
          <UserCircle className="h-6 w-6" />
        </div>
      </div>
    </header>
  );
}
