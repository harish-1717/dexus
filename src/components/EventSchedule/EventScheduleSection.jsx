import { Award, Calendar, Clock, MapPin, Sparkles } from 'lucide-react';
import {
  EVENT_SCHEDULE_HEADING,
  OFFICIAL_EVENT_SCHEDULE,
  SPECIAL_FUNCTIONS_SCHEDULE,
} from '../../data/eventSchedule';
import { SYMPOSIUM_INFO } from '../../data/symposiumData';

export default function EventScheduleSection({ className = '' }) {
  return (
    <section
      aria-label={EVENT_SCHEDULE_HEADING}
      className={`space-y-6 ${className}`.trim()}
    >
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-cyan-700 dark:text-[#40F0FF]">
            Official Symposium Schedule
          </span>
          <h2 className="mt-1 font-display text-xl font-black tracking-tight text-slate-900 dark:text-white sm:text-2xl">
            {EVENT_SCHEDULE_HEADING}
          </h2>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-600/25 bg-cyan-50 px-3.5 py-1.5 font-mono text-xs font-semibold text-cyan-800 dark:border-cyan-400/30 dark:bg-cyan-400/10 dark:text-cyan-200">
          <Calendar className="h-3.5 w-3.5 shrink-0" />
          <span>{SYMPOSIUM_INFO.dateDisplay}</span>
        </span>
      </div>

      {/* Special Functions — Always at the Top (Side-by-side on Desktop, Stacked on Mobile) */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {SPECIAL_FUNCTIONS_SCHEDULE.map((fn) => {
          const isInaugural = fn.id === 'inaugural';
          const Icon = isInaugural ? Sparkles : Award;

          return (
            <div
              key={fn.id}
              className={`relative overflow-hidden rounded-2xl border p-5 shadow-sm transition-colors sm:p-6 ${
                isInaugural
                  ? 'border-cyan-600/30 bg-gradient-to-br from-cyan-50/90 via-white to-white dark:border-cyan-400/35 dark:from-cyan-500/10 dark:via-[#070E23]/95 dark:to-[#050b1d]/95'
                  : 'border-fuchsia-600/30 bg-gradient-to-br from-fuchsia-50/85 via-white to-white dark:border-fuchsia-400/35 dark:from-fuchsia-500/10 dark:via-[#070E23]/95 dark:to-[#050b1d]/95'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                      isInaugural
                        ? 'border-cyan-600/30 bg-cyan-600/10 text-cyan-700 dark:border-cyan-400/35 dark:bg-cyan-400/15 dark:text-[#40F0FF]'
                        : 'border-fuchsia-600/30 bg-fuchsia-600/10 text-fuchsia-700 dark:border-fuchsia-400/35 dark:bg-fuchsia-400/15 dark:text-[#F0ABFC]'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <span
                      className={`block font-mono text-[10px] font-bold uppercase tracking-widest ${
                        isInaugural
                          ? 'text-cyan-700 dark:text-[#40F0FF]'
                          : 'text-fuchsia-700 dark:text-[#F0ABFC]'
                      }`}
                    >
                      {fn.badge}
                    </span>
                    <h3 className="mt-0.5 font-display text-lg font-black text-slate-900 dark:text-white sm:text-xl">
                      {fn.name}
                    </h3>
                  </div>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-2.5 border-t border-slate-900/[0.08] pt-3.5 text-xs dark:border-white/10 sm:grid-cols-2 sm:text-sm">
                <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
                  <MapPin
                    className={`h-4 w-4 shrink-0 ${
                      isInaugural
                        ? 'text-cyan-700 dark:text-[#40F0FF]'
                        : 'text-fuchsia-700 dark:text-[#F0ABFC]'
                    }`}
                  />
                  <div className="min-w-0">
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Venue
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {fn.venue}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
                  <Clock
                    className={`h-4 w-4 shrink-0 ${
                      isInaugural
                        ? 'text-cyan-700 dark:text-[#40F0FF]'
                        : 'text-fuchsia-700 dark:text-[#F0ABFC]'
                    }`}
                  />
                  <div className="min-w-0">
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Time
                    </span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">
                      {fn.time}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Official Seven-Event Timing Table (Desktop & Tablet) */}
      <div className="hidden overflow-hidden rounded-2xl border border-slate-900/[0.08] bg-white/95 shadow-sm dark:border-white/10 dark:bg-[#050b1d]/85 dark:shadow-none md:block">
        <table className="w-full table-fixed border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/95 dark:border-white/10 dark:bg-[#0B1534]/80">
              <th className="w-[38%] px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-cyan-300">
                Event Name
              </th>
              <th className="w-[32%] px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-cyan-300">
                Venue
              </th>
              <th className="w-[30%] px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-cyan-300">
                Time
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/80 dark:divide-white/[0.07]">
            {OFFICIAL_EVENT_SCHEDULE.map((item) => (
              <tr
                key={item.id}
                className="transition-colors hover:bg-slate-50/80 dark:hover:bg-white/[0.03]"
              >
                <td className="break-words px-6 py-4 align-middle">
                  <span className="font-display text-sm font-bold text-slate-900 dark:text-white lg:text-base">
                    {item.eventName}
                  </span>
                </td>
                <td className="break-words px-6 py-4 align-middle text-sm text-slate-700 dark:text-slate-200">
                  <span className="inline-flex items-center gap-2">
                    <MapPin className="h-4 w-4 shrink-0 text-cyan-700 dark:text-[#04D2FD]" />
                    <span>{item.venue}</span>
                  </span>
                </td>
                <td className="break-words px-6 py-4 align-middle font-mono text-sm font-semibold text-slate-800 dark:text-cyan-100">
                  <span className="inline-flex items-center gap-2">
                    <Clock className="h-4 w-4 shrink-0 text-fuchsia-700 dark:text-[#D946EF]" />
                    <span>{item.time}</span>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Event Cards (No Horizontal Scrolling) */}
      <div className="grid grid-cols-1 gap-3 md:hidden">
        {OFFICIAL_EVENT_SCHEDULE.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl border border-slate-900/[0.08] bg-white/95 p-4 shadow-sm dark:border-white/10 dark:bg-[#050b1d]/85 dark:shadow-none"
          >
            <div className="font-display text-base font-bold text-slate-900 dark:text-white">
              {item.eventName}
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2 border-t border-slate-900/[0.07] pt-3 text-xs dark:border-white/10">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-cyan-700 dark:text-[#04D2FD]" />
                  Venue
                </span>
                <span className="text-right font-semibold text-slate-800 dark:text-slate-100">
                  {item.venue}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <Clock className="h-3.5 w-3.5 shrink-0 text-fuchsia-700 dark:text-[#D946EF]" />
                  Time
                </span>
                <span className="text-right font-mono font-semibold text-slate-900 dark:text-cyan-200">
                  {item.time}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
