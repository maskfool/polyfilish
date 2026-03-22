import { NavLink } from 'react-router-dom';

const items = [
  { to: '/', icon: 'dashboard', label: 'Home' },
  { to: '/visualizer', icon: 'visibility', label: 'Trace' },
  { to: '/event-loop', icon: 'history', label: 'Events' },
  { to: '/playground', icon: 'code', label: 'Play' },
];

export default function MobileNav() {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 w-full bg-surface-container border-t border-outline-variant/15 flex justify-around items-center px-4 py-3 z-50">
      {items.map(item => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/'}
          className={({ isActive }) =>
            `flex flex-col items-center ${isActive ? 'text-primary' : 'text-on-surface-variant'}`
          }
        >
          <span className="material-symbols-outlined">{item.icon}</span>
          <span className="text-[9px] font-bold uppercase mt-1">{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
