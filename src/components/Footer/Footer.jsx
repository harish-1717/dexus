import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, Calendar, Mail, MapPin, Phone, Sparkles } from 'lucide-react';
import { COLLEGE_INFO, DEPARTMENT_INFO, SYMPOSIUM_INFO } from '../../data/symposiumData';

export default function Footer({ onOpenBrochure }) {
  return (
    <footer className="no-print relative z-10 mt-20 bg-[#030714]/85 backdrop-blur-xl">
      {/* Glowing Top Hairline */}
      <div className="h-px w-full bg-gradient-to-r from-transparent via-[#04D2FD]/50 to-transparent" />

      <div className="dexus-container py-14 lg:py-18">
        {/* Top Brand + CTA Strip */}
        <div className="flex flex-col items-start justify-between gap-6 border-b border-white/10 pb-10 md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <motion.img
              whileHover={{ rotate: 6, scale: 1.05 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              src={DEPARTMENT_INFO.dexusLogoUrl}
              onError={(e) => {
                e.currentTarget.src = DEPARTMENT_INFO.dexusLogoFallbackUrl;
              }}
              alt="DEXUS 2K26"
              className="h-12 w-auto drop-shadow-[0_0_20px_rgba(4,210,253,0.4)] lg:h-14"
            />
            <div>
              <div className="font-display text-2xl font-black tracking-wider text-white lg:text-3xl">
                {SYMPOSIUM_INFO.title}
              </div>
              <div className="font-mono text-xs tracking-widest text-[#40F0FF] uppercase">
                {SYMPOSIUM_INFO.tagline}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#04D2FD] via-[#7C3AED] to-[#D946EF] px-6 py-2.5 text-xs font-bold tracking-wider text-white shadow-[0_0_24px_rgba(4,210,253,0.35)] transition hover:brightness-110 lg:text-sm"
              >
                <Sparkles className="h-4 w-4" />
                REGISTER NOW
              </Link>
            </motion.div>
            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => onOpenBrochure?.('frontpage')}
              className="inline-flex items-center gap-1.5 border-b border-cyan-400/50 pb-1 text-xs font-semibold text-[#9AD8F5] transition hover:text-white lg:text-sm"
            >
              Official Brochure
              <ArrowUpRight className="h-3.5 w-3.5 text-[#04D2FD]" />
            </motion.button>
          </div>
        </div>

        {/* Middle Info Grid (Clean 3-Column Open Layout) */}
        <div className="grid gap-10 py-10 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-3">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#04D2FD]">
              Venue &amp; Schedule
            </span>
            <p className="text-sm font-semibold text-white">{COLLEGE_INFO.name}</p>
            <p className="flex items-center gap-2 text-xs text-slate-400 lg:text-sm">
              <MapPin className="h-4 w-4 shrink-0 text-[#D946EF]" />
              {COLLEGE_INFO.location}
            </p>
            <p className="flex items-center gap-2 text-xs text-slate-300 lg:text-sm">
              <Calendar className="h-4 w-4 shrink-0 text-[#04D2FD]" />
              {SYMPOSIUM_INFO.posterDateDisplay}
            </p>
          </div>

          <div id="contact" className="space-y-3">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#D946EF]">
              Organizing Desk
            </span>
            <p className="text-sm font-semibold text-white">{DEPARTMENT_INFO.name}</p>
            <a
              href={`mailto:${SYMPOSIUM_INFO.email}`}
              className="inline-flex items-center gap-2 text-xs font-medium text-[#40F0FF] transition hover:underline lg:text-sm"
            >
              <Mail className="h-4 w-4 shrink-0" />
              {SYMPOSIUM_INFO.email}
            </a>
            {SYMPOSIUM_INFO.phoneNumbers?.length > 0 && (
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-300 lg:text-sm">
                <Phone className="h-4 w-4 shrink-0 text-[#D946EF]" />
                <span>Queries:</span>
                {SYMPOSIUM_INFO.phoneNumbers.map((num, idx) => (
                  <span key={num}>
                    <a
                      href={`tel:${num}`}
                      className="font-mono text-[#9AD8F5] transition hover:text-white hover:underline"
                    >
                      {num}
                    </a>
                    {idx < SYMPOSIUM_INFO.phoneNumbers.length - 1 ? ',' : ''}
                  </span>
                ))}
              </div>
            )}
            <p className="text-xs text-slate-400">
              {SYMPOSIUM_INFO.level} · {SYMPOSIUM_INFO.sponsorship}
            </p>
          </div>

          <div className="space-y-3">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#FBBF24]">
              Quick Navigation
            </span>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-xs font-medium text-slate-300 lg:text-sm">
              <a href="/#events" className="transition hover:text-[#40F0FF]">
                Explore Events
              </a>
              <Link to="/register" className="transition hover:text-[#40F0FF]">
                Registration
              </Link>
              <Link to="/dashboard" className="transition hover:text-[#40F0FF]">
                My Dashboard
              </Link>
              <a href="/#organizers" className="transition hover:text-[#40F0FF]">
                Committee
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>
            © 2026 {SYMPOSIUM_INFO.title} · {DEPARTMENT_INFO.name}, {COLLEGE_INFO.shortName}.
          </p>
          <p className="font-mono tracking-wider text-slate-400">
            Data + Intelligence + Innovation
          </p>
        </div>
      </div>
    </footer>
  );
}
