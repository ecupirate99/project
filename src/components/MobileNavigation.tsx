import { NavLink } from 'react-router-dom';
import { X } from 'lucide-react';
import { navItems } from './navItems';

interface Props { open: boolean; onClose: () => void }

export default function MobileNavigation({ open, onClose }: Props) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div className="absolute inset-0 bg-slate-900/50" onClick={onClose} />
      <div className="absolute inset-y-0 left-0 flex w-72 max-w-[85%] flex-col bg-navy text-white shadow-xl">
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
          <div className="font-semibold">Rivet</div>
          <button onClick={onClose} className="rounded-lg p-2 hover:bg-white/10" aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-3 text-base font-medium ${
                  isActive ? 'bg-white/15' : 'text-white/80 hover:bg-white/10'
                }`
              }
            >
              <Icon className="h-5 w-5" />
              {label}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
}
