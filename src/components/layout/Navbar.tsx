import { useState, useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { Briefcase, Bell, ChevronDown, LogOut, User, LayoutDashboard, Search } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useJobs } from '../../contexts/JobsContext';
import { NotificationDropdown } from '../notifications/NotificationDropdown';

type View = 'jobs' | 'candidate-dashboard' | 'employer-dashboard';

interface NavbarProps {
  currentView: View;
  onViewChange: (view: View) => void;
}

export function Navbar({ currentView, onViewChange }: NavbarProps) {
  const { user, logout } = useAuth();
  const { unreadCount } = useJobs();
  const [notifOpen, setNotifOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.fromTo(navRef.current,
      { y: -20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, ease: 'power3.out' }
    );
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    if (userMenuOpen) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [userMenuOpen]);

  const dashboardView: View = user?.role === 'employer' ? 'employer-dashboard' : 'candidate-dashboard';

  return (
    <nav ref={navRef} className="fixed top-0 left-0 right-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-14">
        {/* Logo */}
        <button
          onClick={() => onViewChange('jobs')}
          className="flex items-center gap-2 hover:opacity-80 transition-opacity"
        >
          <div className="w-7 h-7 bg-emerald-500 rounded-lg flex items-center justify-center">
            <Briefcase size={13} className="text-white" />
          </div>
          <span className="font-bold text-slate-900 text-base">HireBoard</span>
        </button>

        {/* Center nav links */}
        <div className="hidden md:flex items-center gap-1">
          <NavLink
            active={currentView === 'jobs'}
            onClick={() => onViewChange('jobs')}
            icon={<Search size={13} />}
            label="Browse Jobs"
          />
          <NavLink
            active={currentView === dashboardView}
            onClick={() => onViewChange(dashboardView)}
            icon={<LayoutDashboard size={13} />}
            label={user?.role === 'employer' ? 'Employer Hub' : 'My Dashboard'}
          />
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2">
          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setNotifOpen(p => !p)}
              className="relative p-2 rounded-xl hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors"
            >
              <Bell size={17} />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-emerald-500 text-white text-xs font-bold rounded-full flex items-center justify-center leading-none">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
            <NotificationDropdown isOpen={notifOpen} onClose={() => setNotifOpen(false)} />
          </div>

          {/* User menu */}
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setUserMenuOpen(p => !p)}
              className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 transition-colors"
            >
              {user?.avatar_url ? (
                <img src={user.avatar_url} alt="" className="w-7 h-7 rounded-full object-cover" />
              ) : (
                <div className="w-7 h-7 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 text-xs font-semibold">
                  {user?.full_name?.[0] || 'U'}
                </div>
              )}
              <span className="hidden sm:block text-sm font-medium text-slate-700 max-w-24 truncate">
                {user?.full_name || 'User'}
              </span>
              <ChevronDown size={13} className="text-slate-400" />
            </button>

            {userMenuOpen && (
              <UserMenu
                user={{ name: user?.full_name || '', role: user?.role || 'candidate' }}
                onDashboard={() => { onViewChange(dashboardView); setUserMenuOpen(false); }}
                onLogout={logout}
              />
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

function NavLink({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button
      onClick={onClick}
      className={[
        'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-150',
        active
          ? 'bg-slate-900 text-white'
          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
      ].join(' ')}
    >
      {icon}
      {label}
    </button>
  );
}

function UserMenu({ user, onDashboard, onLogout }: { user: { name: string; role: string }; onDashboard: () => void; onLogout: () => void }) {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.fromTo(menuRef.current,
      { opacity: 0, y: -6, scale: 0.97 },
      { opacity: 1, y: 0, scale: 1, duration: 0.18, ease: 'back.out(1.4)' }
    );
  }, []);

  return (
    <div ref={menuRef} className="absolute right-0 top-full mt-1.5 w-52 bg-white rounded-xl shadow-xl border border-slate-100 overflow-hidden z-50">
      <div className="px-3 py-3 border-b border-slate-100">
        <p className="text-sm font-semibold text-slate-900 truncate">{user.name}</p>
        <p className="text-xs text-slate-500 capitalize">{user.role}</p>
      </div>
      <div className="py-1">
        <MenuItem icon={<LayoutDashboard size={13} />} label="Dashboard" onClick={onDashboard} />
        <MenuItem icon={<User size={13} />} label="Profile" onClick={onDashboard} />
        <div className="my-1 border-t border-slate-100" />
        <MenuItem icon={<LogOut size={13} />} label="Sign Out" onClick={onLogout} danger />
      </div>
    </div>
  );
}

function MenuItem({ icon, label, onClick, danger }: { icon: React.ReactNode; label: string; onClick: () => void; danger?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={[
        'w-full flex items-center gap-2.5 px-3 py-2 text-sm transition-colors',
        danger ? 'text-red-500 hover:bg-red-50' : 'text-slate-700 hover:bg-slate-50',
      ].join(' ')}
    >
      {icon}
      {label}
    </button>
  );
}
