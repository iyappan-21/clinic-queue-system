import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Activity, AlertCircle, Lock, Monitor, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const DEMO_ACCOUNTS = [
  { label: 'Front Desk 1', username: 'desk1', password: 'Desk@123', role: 'Front Desk' },
  { label: 'Dr. Ananya Rao', username: 'dr.ananya', password: 'Doctor@123', role: 'Room 1' },
  { label: 'Dr. Karthik Menon', username: 'dr.karthik', password: 'Doctor@123', role: 'Room 2' }
];

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return <Navigate to={user.role === 'FRONT_DESK' ? '/desk' : '/doctor'} replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const profile = await login(username, password);
      navigate(profile.role === 'FRONT_DESK' ? '/desk' : '/doctor', { replace: true });
    } catch (err) {
      setError(err.message || 'Sign-in failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemo(account) {
    setUsername(account.username);
    setPassword(account.password);
    setError('');
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm">
            <Activity className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">MedQueue Clinic</h1>
          <p className="mt-1 text-sm text-slate-500">
            Staff sign-in for Front Desk and Doctors
          </p>
        </div>

        {/* Sign-in Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          {error && (
            <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="username" className="mb-1.5 block text-sm font-medium text-slate-700">
                Username
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="username"
                  type="text"
                  required
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. desk1 or dr.ananya"
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-700">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {/* Demo Quick-Fill */}
          <div className="mt-6 border-t border-slate-100 pt-5">
            <p className="mb-2.5 text-xs font-medium uppercase tracking-wider text-slate-400">
              Quick-Fill Demo Accounts
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.username}
                  type="button"
                  onClick={() => fillDemo(acc)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-left transition-colors hover:border-teal-300 hover:bg-teal-50/60"
                >
                  <span className="block truncate text-xs font-semibold text-slate-800">
                    {acc.label}
                  </span>
                  <span className="block text-[11px] text-slate-500">{acc.role}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Public Display Link */}
        <div className="mt-6 text-center">
          <Link
            to="/display"
            className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-teal-700 transition-colors hover:bg-teal-50"
          >
            <Monitor className="h-4 w-4" />
            <span>Open Public Waiting Room Screen (No Sign-In)</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
