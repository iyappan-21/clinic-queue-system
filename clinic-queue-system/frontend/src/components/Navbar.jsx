import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Activity,
  ClipboardList,
  ExternalLink,
  LogOut,
  Stethoscope,
  UserPlus
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const isDesk = user.role === 'FRONT_DESK';
  const primaryPath = isDesk ? '/desk' : '/doctor';

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  const linkClass = ({ isActive }) =>
    `inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-teal-50 text-teal-700'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-600 text-white shadow-sm">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-base font-bold tracking-tight text-slate-900">
              MedQueue Clinic
            </span>
            <span className="block text-xs text-slate-500">
              {isDesk ? 'Front Desk Portal' : 'Doctor Portal'}
            </span>
          </div>
        </div>

        {/* Center Navigation Tabs */}
        <nav className="flex items-center gap-1.5">
          <NavLink to={primaryPath} className={linkClass}>
            {isDesk ? (
              <>
                <UserPlus className="h-4 w-4" />
                <span>Registration</span>
              </>
            ) : (
              <>
                <Stethoscope className="h-4 w-4" />
                <span>My Queue</span>
              </>
            )}
          </NavLink>

          <NavLink to="/reports" className={linkClass}>
            <ClipboardList className="h-4 w-4" />
            <span>Today&apos;s Log</span>
          </NavLink>

          <a
            href="/display"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <span>Waiting Screen</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </nav>

        {/* User Info & Sign Out */}
        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-semibold text-slate-800">{user.fullName}</p>
            <p className="text-xs text-slate-500">
              {isDesk ? 'Front Desk' : `${user.specialty || 'Doctor'} • ${user.roomNumber || ''}`}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
