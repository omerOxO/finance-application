import { NavLink } from 'react-router-dom';
import {
  FiHome,
  FiCreditCard,
  FiList,
  FiTag,
  FiPieChart,
  FiTarget,
  FiBarChart2,
  FiCpu,
  FiSettings,
  FiLogOut,
} from 'react-icons/fi';
import { BrandLogo } from './BrandMark';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: FiHome },
  { to: '/accounts', label: 'Accounts', icon: FiCreditCard },
  { to: '/transactions', label: 'Transactions', icon: FiList },
  { to: '/categories', label: 'Categories', icon: FiTag },
  { to: '/budgets', label: 'Budgets', icon: FiPieChart },
  { to: '/goals', label: 'Goals & Debts', icon: FiTarget },
  { to: '/stats', label: 'Stats', icon: FiBarChart2 },
  { to: '/insights', label: 'Insights', icon: FiCpu },
  { to: '/settings', label: 'Settings', icon: FiSettings },
];

export function AppShell({ title, actions, children }) {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 md:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-neutral-900 bg-neutral-950 p-4 md:flex">
        <div className="flex items-center gap-3 px-2 py-2">
          <BrandLogo className="h-8 w-8" />
          <span className="text-lg font-bold tracking-tight">FinApp</span>
        </div>

        <nav className="mt-6 flex-1 space-y-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-brand-yellow text-brand-ink'
                    : 'text-neutral-400 hover:bg-neutral-900 hover:text-white'
                }`
              }
            >
              <item.icon className="text-base" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-neutral-900 pt-4">
          <p className="truncate px-3 text-xs text-neutral-500">{user?.email}</p>
          <button
            onClick={logout}
            className="mt-2 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-neutral-400 hover:bg-neutral-900 hover:text-white"
          >
            <FiLogOut />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col pb-20 md:pb-0">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-900 px-6 py-4">
          <div className="flex items-center gap-3">
            <BrandLogo className="h-7 w-7 md:hidden" />
            <h1 className="text-xl font-bold">{title}</h1>
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-6">{children}</main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="fixed inset-x-0 bottom-0 z-20 flex justify-around border-t border-neutral-900 bg-neutral-950/95 py-2 backdrop-blur md:hidden">
        {NAV_ITEMS.slice(0, 5).map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 px-2 py-1 text-[10px] ${
                isActive ? 'text-brand-yellow' : 'text-neutral-400'
              }`
            }
          >
            <item.icon className="text-lg" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
