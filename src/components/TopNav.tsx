import { NavLink } from 'react-router-dom';

const navItems = [
  { to: '/', label: 'Dashboard' },
  { to: '/visualizer', label: 'Visualizer' },
  { to: '/event-loop', label: 'Event Loop' },
  { to: '/playground', label: 'Playground' },
];

export default function TopNav() {
  return (
    <header className="fixed top-0 w-full z-50 bg-[#0c0e11] flex justify-between items-center px-6 h-16 shadow-[0_0_20px_rgba(94,180,255,0.08)]">
      <div className="flex items-center gap-8">
        <NavLink to="/" className="text-xl font-black text-primary tracking-tighter font-headline uppercase">
          Polyfill.sh
        </NavLink>
        <nav className="hidden md:flex gap-6 items-center h-full">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `font-headline font-bold tracking-tight uppercase transition-colors active:scale-95 ${
                  isActive
                    ? 'text-primary border-b-2 border-primary pb-1'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>
      <div className="flex items-center gap-4">
        <div className="relative hidden lg:block">
          <input
            className="bg-surface-container-highest border-none text-xs font-mono py-2 pl-4 pr-10 w-64 focus:ring-1 focus:ring-primary rounded-sm"
            placeholder="SEARCH REGISTRY..."
            type="text"
          />
          <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-outline text-sm">
            search
          </span>
        </div>
        <button className="text-on-surface-variant hover:bg-surface-container-low p-2 transition-all duration-200 active:scale-95 rounded-sm">
          <span className="material-symbols-outlined">settings</span>
        </button>
        <button className="text-on-surface-variant hover:bg-surface-container-low p-2 transition-all duration-200 active:scale-95 rounded-sm">
          <span className="material-symbols-outlined">terminal</span>
        </button>
        <div className="h-8 w-8 rounded-sm bg-primary/20 border border-primary/30 flex items-center justify-center">
          <span className="material-symbols-outlined text-primary text-sm">person</span>
        </div>
      </div>
    </header>
  );
}
