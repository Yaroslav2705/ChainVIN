import { Outlet, NavLink } from 'react-router';
import { ConnectButton } from '../shared/ui/ConnectButton';
import { cn } from '../shared/lib/cn';

function NavItem({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        cn(
          'text-sm font-medium transition-colors',
          isActive ? 'text-white' : 'text-gray-400 hover:text-white',
        )
      }
    >
      {children}
    </NavLink>
  );
}

export function Layout() {
  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <header className="border-b border-gray-800 sticky top-0 bg-gray-900/95 backdrop-blur z-10">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <NavLink to="/" className="text-xl font-bold text-blue-400 tracking-tight">
            ChainVIN
          </NavLink>
          <nav className="flex items-center gap-6">
            <NavItem to="/">Search</NavItem>
            <NavItem to="/register">Register</NavItem>
            <NavItem to="/service">Service</NavItem>
            <NavItem to="/admin">Admin</NavItem>
            <ConnectButton />
          </nav>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
}
