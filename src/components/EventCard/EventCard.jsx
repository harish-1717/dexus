import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, CheckCircle2, Users, User, Sparkles } from 'lucide-react';
import { cardItem } from '../../animations/variants';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export default function EventCard({
  event,
  isSelected = false,
  featuredWide = false,
  onOpenModal,
  onSelectForRegister,
}) {
  const cardRef = useRef(null);
  const prefersReduced = useReducedMotion();
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const isTeam = Boolean(event.teamBased || event.modeBadge?.startsWith('Team'));

  const handleMouseMove = (e) => {
    if (prefersReduced || !cardRef.current) return;
    const isTouch = window.matchMedia?.('(pointer: coarse)').matches;
    if (isTouch) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: -y * 8,
      rotateY: x * 8,
    });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  return (
    <motion.article
      ref={cardRef}
      variants={cardItem}
      whileHover={prefersReduced ? undefined : { y: -6 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transformPerspective: 1000,
        rotateX: prefersReduced ? 0 : tilt.rotateX,
        rotateY: prefersReduced ? 0 : tilt.rotateY,
      }}
      className={`group relative flex flex-col overflow-hidden rounded-3xl border border-cyan-400/20 bg-[#0B1534]/85 shadow-card-dark transition-[border-color,box-shadow] duration-300 hover:border-cyan-400/55 ${
        featuredWide ? 'lg:col-span-3 lg:grid lg:grid-cols-12' : ''
      }`}
    >
      {/* Dynamic outer accent glow on hover */}
      <div
        className="pointer-events-none absolute -inset-px rounded-3xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          boxShadow: `0 0 38px ${event.accentColor}30, inset 0 0 22px ${event.secondaryColor}18`,
        }}
      />

      {/* Event Artwork Banner */}
      <div
        onClick={() => onOpenModal?.(event)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenModal?.(event);
          }
        }}
        className={`relative cursor-pointer overflow-hidden bg-[#070E23] ${
          featuredWide
            ? 'aspect-[16/10] w-full lg:col-span-5 lg:aspect-auto lg:h-full lg:min-h-[300px]'
            : 'aspect-[16/10] w-full'
        }`}
      >
        <img
          src={event.image}
          onError={(e) => {
            e.currentTarget.src = event.fallbackImage;
          }}
          alt={`${event.name} official logo`}
          loading="lazy"
          className={`h-full w-full object-contain p-3 transition-transform duration-500 ease-out lg:p-4 ${
            isHovered && !prefersReduced ? 'scale-[1.07]' : 'scale-100'
          }`}
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: featuredWide
              ? 'linear-gradient(90deg, rgba(7,14,35,0) 70%, rgba(11,21,52,0.92) 100%)'
              : 'linear-gradient(180deg, rgba(7,14,35,0) 60%, rgba(11,21,52,0.95) 100%)',
          }}
        />

        {/* Top badges */}
        <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
          <span
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold backdrop-blur-md"
            style={{
              borderColor: `${event.accentColor}55`,
              backgroundColor: 'rgba(7,14,35,0.82)',
              color: event.accentColor,
            }}
          >
            {isTeam ? <Users className="h-3.5 w-3.5" /> : <User className="h-3.5 w-3.5" />}
            {event.modeBadge}
          </span>

          {isSelected && (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/50 bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-200 backdrop-blur-md">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Selected
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div
        className={`relative z-10 flex flex-1 flex-col justify-between p-5 pt-3 sm:p-6 lg:p-7 ${
          featuredWide ? 'lg:col-span-7 lg:p-9' : ''
        }`}
      >
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-medium uppercase tracking-wider text-[#9AD8F5]">
              {event.category}
            </span>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-amber-300">
                ₹{event.registrationFee ?? 200}
                <span className="text-[10px] font-normal text-slate-400">
                  /{event.pricingModel === 'per_team' ? 'team' : 'person'}
                </span>
              </span>
              {event.registrationOpen === false && (
                <span className="rounded-full bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold text-rose-300">
                  Closed
                </span>
              )}
            </div>
          </div>

          <h3
            onClick={() => onOpenModal?.(event)}
            className="cursor-pointer font-display text-xl font-extrabold tracking-wide text-white transition-colors group-hover:text-[#40F0FF] lg:text-2xl"
          >
            {event.name}
          </h3>

          <p className="mt-2.5 text-sm leading-relaxed text-slate-300 lg:text-[15px]">
            {event.shortDescription}
          </p>

          {/* Key rules preview (open layout without extra inner container) */}
          <div className="mt-5 space-y-2 border-t border-white/10 pt-4">
            <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
              Key Rules ({event.rules.length})
            </p>
            <ul
              className={`gap-2 text-xs text-slate-300 lg:text-sm ${
                featuredWide ? 'grid lg:grid-cols-2 lg:gap-x-6' : 'space-y-1.5'
              }`}
            >
              {event.rules.slice(0, featuredWide ? 4 : 2).map((rule, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: event.accentColor }}
                  />
                  <span className="line-clamp-1">{rule}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex items-center gap-3 pt-1">
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onOpenModal?.(event)}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-cyan-400/25 bg-cyan-400/5 px-4 py-3 text-xs font-semibold text-[#9AD8F5] transition hover:border-cyan-400/60 hover:bg-cyan-400/15 hover:text-white lg:text-sm"
          >
            Rules &amp; Details
            <ArrowUpRight className="h-4 w-4" />
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onSelectForRegister?.(event)}
            className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-3 text-xs font-bold transition lg:text-sm ${
              isSelected
                ? 'border border-emerald-400/60 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30'
                : 'bg-gradient-to-r from-[#04D2FD] to-[#7C3AED] text-white shadow-[0_0_16px_rgba(4,210,253,0.28)] hover:brightness-110'
            }`}
          >
            <Sparkles className="h-4 w-4" />
            {isSelected ? 'Selected ✓' : 'Register'}
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}
