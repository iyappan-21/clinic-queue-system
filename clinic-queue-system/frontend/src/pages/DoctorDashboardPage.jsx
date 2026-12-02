import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Phone,
  Play,
  RefreshCw,
  UserCheck,
  Users
} from 'lucide-react';
import { api } from '../api/client';
import StatusBadge from '../components/StatusBadge';
import { formatTime } from '../utils/formatters';

export default function DoctorDashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    try {
      const data = await api.getDoctorQueue();
      setDashboard(data);
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to load your queue.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
    const interval = setInterval(loadDashboard, 4000);
    return () => clearInterval(interval);
  }, [loadDashboard]);

  async function handleCallNext() {
    setError('');
    setActionLoading(true);
    try {
      await api.callNextPatient();
      await loadDashboard();
    } catch (err) {
      setError(err.message || 'Unable to call next patient.');
    } finally {
      setActionLoading(false);
    }
  }

  async function handleMarkDone(entryId) {
    setError('');
    setActionLoading(true);
    try {
      await api.markPatientDone(entryId);
      await loadDashboard();
    } catch (err) {
      setError(err.message || 'Unable to mark patient as done.');
    } finally {
      setActionLoading(false);
    }
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-12 text-center text-sm text-slate-500">
        Loading your patient queue...
      </main>
    );
  }

  const current = dashboard?.currentPatient || null;
  const waiting = dashboard?.waitingQueue || [];
  const completedCount = dashboard?.completedTodayCount ?? 0;

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Header & Stats */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {dashboard?.doctor?.fullName}
          </h1>
          <p className="text-sm text-slate-500">
            {dashboard?.doctor?.specialty} • {dashboard?.doctor?.roomNumber}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-center shadow-sm">
            <span className="block text-[11px] font-medium uppercase text-slate-500">Waiting</span>
            <span className="text-lg font-bold text-amber-600">{waiting.length}</span>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-center shadow-sm">
            <span className="block text-[11px] font-medium uppercase text-slate-500">Done Today</span>
            <span className="text-lg font-bold text-teal-600">{completedCount}</span>
          </div>
          <button
            type="button"
            onClick={loadDashboard}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Currently Seeing Card */}
      <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <UserCheck className="h-5 w-5 text-teal-600" />
            <h2 className="text-base font-bold text-slate-900">Currently Seeing</h2>
          </div>
          {current && <StatusBadge status={current.status} />}
        </div>

        {current ? (
          <div className="flex flex-col justify-between gap-6 rounded-xl border border-teal-100 bg-teal-50/50 p-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-5">
              <div className="flex h-20 w-24 shrink-0 flex-col items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm">
                <span className="text-[10px] font-semibold uppercase tracking-widest opacity-80">
                  Token
                </span>
                <span className="font-mono text-3xl font-extrabold">#{current.queueCode}</span>
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">{current.patientName}</h3>
                <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
                  <span>Age {current.patientAge}</span>
                  <span className="inline-flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                    {current.patientMobile}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    Called at {formatTime(current.calledAt)}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={actionLoading}
              onClick={() => handleMarkDone(current.id)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <CheckCircle2 className="h-5 w-5" />
              <span>{actionLoading ? 'Updating...' : 'Mark as Done'}</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-between gap-4 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center sm:flex-row sm:text-left">
            <div>
              <p className="font-semibold text-slate-800">No patient currently in consultation</p>
              <p className="mt-0.5 text-sm text-slate-500">
                {waiting.length > 0
                  ? `Next in line: Token #${waiting[0].queueCode} (${waiting[0].patientName})`
                  : 'Your waiting queue is currently empty.'}
              </p>
            </div>
            <button
              type="button"
              disabled={actionLoading || waiting.length === 0}
              onClick={handleCallNext}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>{actionLoading ? 'Calling...' : 'Call Next Patient'}</span>
            </button>
          </div>
        )}
      </section>

      {/* Waiting Queue List */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-teal-600" />
            <h2 className="text-base font-bold text-slate-900">
              My Waiting Queue ({waiting.length})
            </h2>
          </div>

          {current && waiting.length > 0 && (
            <span className="text-xs text-slate-500">
              Mark current patient as Done to call #{waiting[0].queueCode}
            </span>
          )}
        </div>

        {waiting.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No patients waiting in your queue right now.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3">Position</th>
                  <th className="px-6 py-3">Token</th>
                  <th className="px-6 py-3">Patient Name</th>
                  <th className="px-6 py-3">Age</th>
                  <th className="px-6 py-3">Mobile</th>
                  <th className="px-6 py-3">Registered At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {waiting.map((entry, idx) => (
                  <tr
                    key={entry.id}
                    className={idx === 0 ? 'bg-amber-50/40' : 'hover:bg-slate-50/70'}
                  >
                    <td className="whitespace-nowrap px-6 py-3.5 text-xs font-semibold text-slate-500">
                      {idx === 0 ? 'Next Up' : `#${idx + 1}`}
                    </td>
                    <td className="whitespace-nowrap px-6 py-3.5 font-mono text-base font-bold text-teal-700">
                      #{entry.queueCode}
                    </td>
                    <td className="px-6 py-3.5 font-medium text-slate-900">
                      {entry.patientName}
                    </td>
                    <td className="whitespace-nowrap px-6 py-3.5 text-slate-600">
                      {entry.patientAge}
                    </td>
                    <td className="whitespace-nowrap px-6 py-3.5 text-slate-600">
                      {entry.patientMobile}
                    </td>
                    <td className="whitespace-nowrap px-6 py-3.5 text-xs text-slate-500">
                      {formatTime(entry.registeredAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
