import { NavLink, useNavigate } from 'react-router-dom';
import { polyfills, polyfillCategories } from '../data/polyfills';

export default function SideNav() {
  const navigate = useNavigate();

  return (
    <aside className="fixed left-0 top-16 h-[calc(100vh-4rem)] w-64 bg-[#0c0e11] flex-col border-r border-outline-variant/15 hidden md:flex">
      <div className="p-6 border-b border-outline-variant/10">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          <div>
            <h3 className="text-sm font-bold text-on-surface uppercase tracking-widest font-headline">
              Execution Logic
            </h3>
            <p className="text-[10px] text-on-surface-variant uppercase font-medium">
              Polyfill Registry
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 py-4 overflow-y-auto hide-scrollbar">
        {polyfillCategories.map(cat => (
          <div key={cat.id} className="px-4 mb-4">
            <p className="text-[10px] font-bold text-outline-variant uppercase tracking-[0.2em] mb-2 px-4">
              {cat.label}
            </p>
            {polyfills
              .filter(p => p.category === cat.id)
              .slice(0, 4)
              .map(p => (
                <NavLink
                  key={p.id}
                  to={`/visualizer?polyfill=${p.id}`}
                  className={({ isActive }) =>
                    `px-4 py-2.5 flex items-center gap-3 transition-colors duration-150 ease-in-out font-body text-sm font-medium ${
                      isActive
                        ? 'bg-surface-container-low text-primary border-l-2 border-primary'
                        : 'text-on-surface-variant hover:bg-surface-container-low/50 hover:text-on-surface'
                    }`
                  }
                >
                  <span className="material-symbols-outlined text-sm">{p.icon}</span>
                  {p.name.replace('Array.prototype.', '').replace('Promise.', 'P.').replace('Object.', 'O.').replace('Function.prototype.', 'F.').replace('String.prototype.', 'S.')}
                </NavLink>
              ))}
          </div>
        ))}

        <div className="px-8 mt-4">
          <button
            onClick={() => navigate('/playground')}
            className="w-full bg-secondary-container text-on-secondary-container text-xs font-bold py-3 rounded-sm flex items-center justify-center gap-2 hover:bg-secondary transition-colors"
          >
            <span className="material-symbols-outlined text-sm">add</span> Custom Code
          </button>
        </div>
      </nav>

      <div className="p-4 border-t border-outline-variant/10 bg-surface-container-low">
        <a className="text-on-surface-variant px-4 py-2 flex items-center gap-3 hover:text-primary transition-colors text-xs font-medium uppercase tracking-tighter" href="#">
          <span className="material-symbols-outlined text-sm">description</span> Documentation
        </a>
        <a className="text-on-surface-variant px-4 py-2 flex items-center gap-3 hover:text-primary transition-colors text-xs font-medium uppercase tracking-tighter" href="#">
          <span className="material-symbols-outlined text-sm">code</span> GitHub
        </a>
      </div>
    </aside>
  );
}
