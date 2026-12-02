import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Client } from '@stomp/stompjs';
import { Activity, Clock, Wifi, WifiOff } from 'lucide-react';
import { api, WS_URL } from '../api/client';
import { formatShortDate } from '../utils/formatters';

export default function PublicDisplayPage() {
  const [display, setDisplay] = useState(null);
  const [connected, setConnected] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const [changedDoctorIds, setChangedDoctorIds] = useState({});
  const prevServingRef = useRef({});

  const applyDisplayUpdate = useCallback((payload) => {
    const nextChanged = {};
    (payload?.doctors || []).forEach((doc) => {
      const prev = prevServingRef.current[doc.doctorId];
      if (prev !== undefined && prev !== doc.currentlyServing && doc.currentlyServing) {
        nextChanged[doc.doctorId] = Date.now();
      }
      prevServingRef.current[doc.doctorId] = doc.currentlyServing;
    });

    if (Object.keys(nextChanged).length > 0) {
      setChangedDoctorIds((prev) => ({ ...prev, ...nextChanged }));
    }
    setDisplay(payload);
  }, []);

  const fetchSnapshot = useCallback(async () => {
    try {
      const data = await api.getPublicDisplay();
      applyDisplayUpdate(data);
    } catch {
      // Retain last known state; retry on next poll or WebSocket reconnect
    }
  }, [applyDisplayUpdate]);

  // Live clock
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Initial fetch + STOMP WebSocket + fallback polling
  useEffect(() => {
    fetchSnapshot();

    const stompClient = new Client({
      brokerURL: WS_URL,
      reconnectDelay: 3000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
      onConnect: () => {
        setConnected(true);
        fetchSnapshot();
        stompClient.subscribe('/topic/public-display', (message) => {
          try {
            const payload = JSON.parse(message.body);
            applyDisplayUpdate(payload);
          } catch {
            // Ignore malformed frame
          }
        });
      },
      onDisconnect: () => setConnected(false),
      onWebSocketClose: () => setConnected(false),
      onStompError: () => setConnected(false)
    });

    stompClient.activate();

    // Safety-net polling every 5 seconds in case WebSocket is temporarily down
    const fallbackPoll = setInterval(() => {
      if (!stompClient.connected) {
        fetchSnapshot();
      }
    }, 5000);

    return () => {
      clearInterval(fallbackPoll);
      stompClient.deactivate();
    };
  }, [fetchSnapshot, applyDisplayUpdate]);

  const doctors = display?.doctors || [];

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
      {/* Top Bar */}
      <header className="border-b border-slate-800 bg-slate-900/90 px-6 py-4 lg:px-10">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-500 text-slate-950 shadow-lg shadow-teal-500/20">
              <Activity className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-white">
                MedQueue Clinic — Waiting Room
              </h1>
              <p className="text-sm text-slate-400">
                {display?.queueDate ? formatShortDate(display.queueDate) : 'Live Queue Display'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-5">
            <div
              className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                connected
                  ? 'bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30'
                  : 'bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30'
              }`}
            >
              {connected ? (
                <>
                  <Wifi className="h-3.5 w-3.5" />
                  <span>Live</span>
                </>
              ) : (
                <>
                  <WifiOff className="h-3.5 w-3.5" />
                  <span>Auto-Syncing</span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2 font-mono text-xl font-bold text-slate-200">
              <Clock className="h-5 w-5 text-teal-400" />
              <span>
                {now.toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit'
                })}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* 50/50 Side-by-Side Split Screen */}
      <main className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col justify-center px-6 py-8 lg:px-10">
        {doctors.length === 0 ? (
          <div className="rounded-3xl border border-slate-800 bg-slate-900 p-16 text-center text-lg text-slate-400">
            Connecting to clinic queue display...
          </div>
        ) : (
          <div className="grid flex-1 grid-cols-1 gap-8 lg:grid-cols-2">
            {doctors.map((doc) => {
              const pulseKey = changedDoctorIds[doc.doctorId] || 'static';
              return (
                <section
                  key={doc.doctorId}
                  className="flex flex-col justify-between rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-2xl"
                >
                  {/* Doctor Header */}
                  <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-6">
                    <div>
                      <h2 className="text-3xl font-extrabold tracking-tight text-white">
                        {doc.doctorName}
                      </h2>
                      <p className="mt-1 text-base font-medium text-teal-400">
                        {doc.specialty}
                      </p>
                    </div>
                    {doc.roomNumber && (
                      <span className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-base font-bold text-slate-200">
                        {doc.roomNumber}
                      </span>
                    )}
                  </div>

                  {/* Currently Serving Token */}
                  <div className="my-8 flex flex-1 flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-950/80 py-10 px-6 text-center">
                    <span className="text-sm font-bold uppercase tracking-[0.25em] text-slate-400">
                      Now Serving
                    </span>
                    <div
                      key={pulseKey}
                      className={`mt-4 font-mono text-8xl font-black tracking-wider sm:text-9xl ${
                        doc.currentlyServing
                          ? 'animate-token-highlight text-emerald-400'
                          : 'text-slate-700'
                      }`}
                    >
                      {doc.currentlyServing ? `#${doc.currentlyServing}` : '—'}
                    </div>
                    <p className="mt-4 text-sm text-slate-400">
                      {doc.currentlyServing
                        ? `Please proceed to ${doc.roomNumber || 'the consultation room'}`
                        : 'Waiting for next patient to be called'}
                    </p>
                  </div>

                  {/* Next 3 Numbers */}
                  <div>
                    <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-slate-400">
                      Next Up in Queue
                    </p>
                    <div className="grid grid-cols-3 gap-3.5">
                      {[0, 1, 2].map((slot) => {
                        const code = doc.nextUp?.[slot];
                        return (
                          <div
                            key={slot}
                            className={`flex flex-col items-center justify-center rounded-2xl border py-5 ${
                              code
                                ? 'border-slate-700 bg-slate-800/90 text-white'
                                : 'border-slate-800/80 bg-slate-950/40 text-slate-600'
                            }`}
                          >
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                              {slot === 0 ? 'Next' : `Wait #${slot + 1}`}
                            </span>
                            <span className="mt-1 font-mono text-3xl font-extrabold sm:text-4xl">
                              {code ? `#${code}` : '—'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </main>

      {/* Privacy Notice Footer */}
      <footer className="border-t border-slate-800/80 px-6 py-3 text-center text-xs text-slate-500">
        For patient privacy, only queue token numbers are displayed on this screen.
      </footer>
    </div>
  );
}
