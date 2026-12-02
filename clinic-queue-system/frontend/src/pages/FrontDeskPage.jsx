import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Ticket,
  UserPlus,
  Users
} from 'lucide-react';
import { api } from '../api/client';
import StatusBadge from '../components/StatusBadge';
import { formatTime } from '../utils/formatters';

export default function FrontDeskPage() {
  const [doctors, setDoctors] = useState([]);
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form state
  const [patientName, setPatientName] = useState('');
  const [patientAge, setPatientAge] = useState('');
  const [patientMobile, setPatientMobile] = useState('');
  const [doctorId, setDoctorId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [issuedTicket, setIssuedTicket] = useState(null);

  // Filter state
  const [selectedDoctorFilter, setSelectedDoctorFilter] = useState('ALL');

  const loadData = useCallback(async () => {
    try {
      setError('');
      const [doctorList, todayQueue] = await Promise.all([
        api.listDoctors(),
        api.getDeskTodayQueue()
      ]);
      setDoctors(doctorList);
      setQueue(todayQueue);
      setDoctorId((prev) => prev || (doctorList[0] ? String(doctorList[0].id) : ''));
    } catch (err) {
      setError(err.message || 'Failed to load clinic queue data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, [loadData]);

  async function handleRegister(e) {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setSubmitting(true);

    try {
      const created = await api.registerPatient({
        patientName: patientName.trim(),
        patientAge: Number(patientAge),
        patientMobile: patientMobile.trim(),
        doctorId: Number(doctorId)
      });
      setIssuedTicket(created);
      setPatientName('');
      setPatientAge('');
      setPatientMobile('');
      await loadData();
    } catch (err) {
      if (err.fieldErrors) {
        setFieldErrors(err.fieldErrors);
      }
      setError(err.message || 'Could not register patient.');
    } finally {
      setSubmitting(false);
    }
  }

  const activeQueue = queue.filter((item) => {
    if (item.status === 'DONE') return false;
    if (selectedDoctorFilter !== 'ALL' && String(item.doctorId) !== selectedDoctorFilter) {
      return false;
    }
    return true;
  });

  const waitingCount = queue.filter((q) => q.status === 'WAITING').length;
  const servingCount = queue.filter((q) => q.status === 'IN_CONSULTATION').length;
  const doneCount = queue.filter((q) => q.status === 'DONE').length;

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* KPI Strip */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Waiting Now
          </p>
          <p className="mt-1 text-2xl font-bold text-amber-600">{waitingCount}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            In Consultation
          </p>
          <p className="mt-1 text-2xl font-bold text-teal-600">{servingCount}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Completed Today
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-800">{doneCount}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Registration Form */}
        <section className="lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                <UserPlus className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-900">Register Patient</h1>
                <p className="text-xs text-slate-500">
                  Clinic-wide daily queue number is issued automatically
                </p>
              </div>
            </div>

            {error && (
              <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Patient Full Name
                </label>
                <input
                  type="text"
                  required
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="Enter patient name"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                />
                {fieldErrors.patientName && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.patientName}</p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Age
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    max="130"
                    value={patientAge}
                    onChange={(e) => setPatientAge(e.target.value)}
                    placeholder="Years"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                  />
                  {fieldErrors.patientAge && (
                    <p className="mt-1 text-xs text-red-600">{fieldErrors.patientAge}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={patientMobile}
                    onChange={(e) => setPatientMobile(e.target.value)}
                    placeholder="e.g. 9876543210"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                  />
                  {fieldErrors.patientMobile && (
                    <p className="mt-1 text-xs text-red-600">{fieldErrors.patientMobile}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Assign Doctor
                </label>
                <select
                  required
                  value={doctorId}
                  onChange={(e) => setDoctorId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                >
                  {doctors.map((doc) => (
                    <option key={doc.id} value={doc.id}>
                      {doc.fullName} — {doc.specialty} ({doc.roomNumber})
                    </option>
                  ))}
                </select>
                {fieldErrors.doctorId && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.doctorId}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting || doctors.length === 0}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Ticket className="h-4 w-4" />
                <span>{submitting ? 'Issuing Token...' : 'Register & Issue Queue Number'}</span>
              </button>
            </form>

            {/* Issued Token Slip Confirmation */}
            {issuedTicket && (
              <div className="mt-6 rounded-xl border-2 border-teal-200 bg-teal-50/70 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 text-teal-800">
                    <CheckCircle2 className="h-5 w-5 text-teal-600" />
                    <span className="text-sm font-semibold">Queue Slip Issued</span>
                  </div>
                  <span className="rounded-lg bg-teal-600 px-3 py-1 font-mono text-2xl font-bold tracking-wider text-white shadow-sm">
                    #{issuedTicket.queueCode}
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-700">
                  <div>
                    <span className="text-slate-500">Patient:</span>{' '}
                    <span className="font-semibold">{issuedTicket.patientName}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Doctor:</span>{' '}
                    <span className="font-semibold">{issuedTicket.doctorName}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Room:</span>{' '}
                    <span className="font-semibold">{issuedTicket.roomNumber}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Time:</span>{' '}
                    <span className="font-semibold">{formatTime(issuedTicket.registeredAt)}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Active Queue Table */}
        <section className="lg:col-span-7">
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <Users className="h-5 w-5 text-teal-600" />
                <h2 className="text-base font-bold text-slate-900">Active Queue Today</h2>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={selectedDoctorFilter}
                  onChange={(e) => setSelectedDoctorFilter(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-teal-600 focus:outline-none"
                >
                  <option value="ALL">All Doctors</option>
                  {doctors.map((doc) => (
                    <option key={doc.id} value={String(doc.id)}>
                      {doc.fullName}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={loadData}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Refresh</span>
                </button>
              </div>
            </div>

            {loading ? (
              <div className="p-10 text-center text-sm text-slate-500">Loading queue...</div>
            ) : activeQueue.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">
                No waiting or active patients right now. Register a patient to issue the next token.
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
                      <th className="px-5 py-3">Registered</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {activeQueue.map((entry) => (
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
                        <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-500">
                          {formatTime(entry.registeredAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
