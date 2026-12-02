import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, ClipboardList, RefreshCw, Search } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import { formatTime } from '../utils/formatters';

export default function TodayReportPage() {
  const { user } = useAuth();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [statusFilter, setStatusFilter] = useState('ALL');
  const [doctorFilter, setDoctorFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const loadReport = useCallback(async () => {
    try {
      setError('');
      const data = await api.getTodayReport();
      setEntries(data);
    } catch (err) {
      setError(err.message || 'Failed to load today’s patient log.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  const doctorOptions = useMemo(() => {
    const map = new Map();
    entries.forEach((e) => map.set(e.doctorId, e.doctorName));
    return Array.from(map.entries());
  }, [entries]);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return entries.filter((item) => {
      if (statusFilter !== 'ALL' && item.status !== statusFilter) return false;
      if (doctorFilter !== 'ALL' && String(item.doctorId) !== doctorFilter) return false;
      if (
        q &&
        !item.queueCode.toLowerCase().includes(q) &&
        !item.patientName.toLowerCase().includes(q) &&
        !item.patientMobile.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [entries, statusFilter, doctorFilter, searchTerm]);

  const counts = useMemo(() => {
    return {
      total: entries.length,
      waiting: entries.filter((e) => e.status === 'WAITING').length,
      serving: entries.filter((e) => e.status === 'IN_CONSULTATION').length,
      done: entries.filter((e) => e.status === 'DONE').length
    };
  }, [entries]);

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
            <ClipboardList className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Today&apos;s Patient Log
            </h1>
            <p className="text-xs text-slate-500">
              Exact timestamps for registration, call, and completion
              {user?.role === 'DOCTOR' ? ' (your patients only)' : ' (all doctors)'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={loadReport}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Summary Strip */}
      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Total Today</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{counts.total}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Waiting</p>
          <p className="mt-1 text-2xl font-bold text-amber-600">{counts.waiting}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            In Consultation
          </p>
          <p className="mt-1 text-2xl font-bold text-teal-600">{counts.serving}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Completed</p>
          <p className="mt-1 text-2xl font-bold text-emerald-600">{counts.done}</p>
        </div>
      </div>

      {error && (
        <div className="mb-6 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filters & Table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 px-5 py-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search token, name, or mobile..."
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
            />
          </div>

          {user?.role === 'FRONT_DESK' && (
            <select
              value={doctorFilter}
              onChange={(e) => setDoctorFilter(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-teal-600 focus:outline-none"
            >
              <option value="ALL">All Doctors</option>
              {doctorOptions.map(([id, name]) => (
                <option key={id} value={String(id)}>
                  {name}
                </option>
              ))}
            </select>
          )}

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-teal-600 focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="WAITING">Waiting</option>
            <option value="IN_CONSULTATION">In Consultation</option>
            <option value="DONE">Done</option>
          </select>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading patient log...</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No matching patient records for today.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">Token</th>
                  <th className="px-5 py-3">Patient</th>
                  <th className="px-5 py-3">Doctor</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Registered At</th>
                  <th className="px-5 py-3">Called At</th>
                  <th className="px-5 py-3">Done At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-5 py-3.5 font-mono text-base font-bold text-teal-700">
                      #{entry.queueCode}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-medium text-slate-900">{entry.patientName}</div>
                      <div className="text-xs text-slate-500">
                        Age {entry.patientAge} • {entry.patientMobile}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-medium text-slate-800">{entry.doctorName}</div>
                      <div className="text-xs text-slate-500">{entry.roomNumber}</div>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5">
                      <StatusBadge status={entry.status} />
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs text-slate-700">
                      {formatTime(entry.registeredAt)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs text-slate-700">
                      {formatTime(entry.calledAt)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs text-slate-700">
                      {formatTime(entry.completedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
