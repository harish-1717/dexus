import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Calendar,
  MapPin,
  Sparkles,
  ArrowDown,
  Award,
  Cpu,
  Utensils,
  ShieldAlert,
  FileImage,
  CheckCircle2,
  Users,
  GraduationCap,
  Layers,
  User,
} from 'lucide-react';
import {
  BROCHURE_IMAGES,
  COLLEGE_INFO,
  DEPARTMENT_INFO,
  GENERAL_RULES,
  ORGANIZING_COMMITTEE,
  STUDENT_REP_SLOTS,
  SYMPOSIUM_INFO,
} from '../../data/symposiumData';
import { useEvents } from '../../hooks/useEvents';
import { fadeUp, staggerContainer } from '../../animations/variants';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import RevealText from '../../components/common/RevealText';
import MagneticButton from '../../components/common/MagneticButton';
import EventCard from '../../components/EventCard/EventCard';
import EventModal from '../../components/EventModal/EventModal';
import RegistrationForm from '../../components/RegistrationForm/RegistrationForm';

gsap.registerPlugin(ScrollTrigger);

function getCountdown() {
  const target = new Date(SYMPOSIUM_INFO.eventDateISO).getTime();
  const diff = Math.max(0, target - Date.now());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export default function Home({ onOpenBrochure }) {
  const prefersReduced = useReducedMotion();
  const pageRef = useRef(null);
  const { events, loading: eventsLoading } = useEvents();
  const [countdown, setCountdown] = useState(getCountdown);
  const [eventFilter, setEventFilter] = useState('All');
  const [modalEvent, setModalEvent] = useState(null);
  const [preselectedEventId, setPreselectedEventId] = useState(null);
  const [selectedEventIds, setSelectedEventIds] = useState([]);

  useEffect(() => {
    const timer = setInterval(() => setCountdown(getCountdown()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (prefersReduced || !pageRef.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.to('.hero-parallax-logo', {
        yPercent: -8,
        ease: 'none',
        scrollTrigger: {
          trigger: '#hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      gsap.utils.toArray('.gsap-section-reveal').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 34, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });
    }, pageRef);

    return () => ctx.revert();
  }, [prefersReduced]);

  const filteredEvents = events.filter((ev) => {
    if (eventFilter === 'All') return true;
    if (eventFilter === 'Solo') return !ev.teamBased;
    if (eventFilter === 'Team') return Boolean(ev.teamBased);
    return true;
  });

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectForRegister = (event) => {
    setPreselectedEventId(event.id);
    setSelectedEventIds((prev) => (prev.includes(event.id) ? prev : [...prev, event.id]));
    scrollToSection('register');
  };

  return (
    <div ref={pageRef} className="relative z-10 pt-24 lg:pt-28">
      {/* =====================================================================
          SECTION 1: OPEN CINEMATIC HERO — ZERO HEAVY CONTAINERS
      ====================================================================== */}
      <section
        id="hero"
        className="dexus-container relative flex min-h-[calc(100vh-5.5rem)] flex-col justify-center overflow-hidden pb-12 pt-4 lg:py-10"
      >
        {/* Ambient Hero Glows */}
        <div className="pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full bg-[#04D2FD]/12 blur-[120px]" />
        <div className="pointer-events-none absolute -right-24 bottom-10 h-96 w-96 rounded-full bg-[#D946EF]/12 blur-[130px]" />

        <div className="relative z-10 grid items-center gap-12 lg:grid-cols-12 lg:gap-12 xl:gap-16">
          {/* Left Column: Open Kinetic Typography & CTAs */}
          <div className="flex flex-col items-center text-center lg:col-span-7 lg:items-start lg:text-left">
            {/* Live Event Pill */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.02}
              className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-[#0B1534]/80 px-3.5 py-1.5 backdrop-blur-md shadow-[0_0_20px_rgba(4,210,253,0.16)]"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#04D2FD] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#40F0FF]" />
              </span>
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#9AD8F5] sm:text-[11px]">
                {SYMPOSIUM_INFO.sponsorship} · {SYMPOSIUM_INFO.dateDisplay}
              </span>
            </motion.div>

            {/* Open Institutional Eyebrow */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.06}
              className="mb-6 flex flex-col items-center justify-center gap-3 text-center sm:flex-row sm:gap-3.5 sm:text-left lg:justify-start"
            >
              <img
                src={COLLEGE_INFO.logoUrl}
                onError={(e) => {
                  e.currentTarget.src = COLLEGE_INFO.logoFallbackUrl;
                }}
                alt={`${COLLEGE_INFO.name} official logo`}
                className="h-12 w-12 shrink-0 rounded-full bg-white/95 p-1 object-contain ring-2 ring-[#04D2FD]/45 shadow-[0_0_18px_rgba(4,210,253,0.28)]"
              />
              <div className="hidden h-8 w-px bg-gradient-to-b from-[#04D2FD] to-[#D946EF] opacity-70 sm:block" />
              <div className="text-center sm:text-left">
                <p className="font-heading text-xs font-bold leading-snug tracking-[0.12em] text-white uppercase sm:text-sm">
                  {COLLEGE_INFO.name}
                </p>
                <p className="mt-0.5 font-mono text-[11px] font-medium leading-relaxed text-[#9AD8F5]">
                  {DEPARTMENT_INFO.name} · {SYMPOSIUM_INFO.level}
                </p>
              </div>
            </motion.div>

            {/* Monumental Single-Line Title */}
            <RevealText
              as="h1"
              text={SYMPOSIUM_INFO.title}
              mode="chars"
              immediate
              delay={0.14}
              className="font-display text-5xl font-black leading-[0.98] tracking-tight text-white drop-shadow-[0_0_40px_rgba(4,210,253,0.4)] sm:whitespace-nowrap sm:text-6xl lg:text-7xl xl:text-[5.25rem]"
            />

            <motion.p
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.26}
              className="mt-4 font-heading text-base font-extrabold tracking-[0.16em] text-dexus-gradient sm:text-xl lg:text-2xl"
            >
              {SYMPOSIUM_INFO.tagline}
            </motion.p>

            <motion.p
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.34}
              className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300 lg:text-base"
            >
              State-level intercollegiate technology symposium uniting coding, generative AI, and innovation under one roof.
            </motion.p>

            {/* Open Inline Metadata Strip */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.46}
              className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 border-y border-white/10 py-3.5 text-xs font-semibold sm:gap-x-6 sm:text-sm lg:justify-start"
            >
              <span className="inline-flex items-center gap-2 text-white">
                <Calendar className="h-4 w-4 text-[#04D2FD]" />
                {SYMPOSIUM_INFO.dateDisplay}
              </span>
              <span className="hidden h-3.5 w-px bg-white/20 sm:inline-block" />
              <span className="inline-flex items-center gap-2 text-slate-200">
                <MapPin className="h-4 w-4 text-[#D946EF]" />
                ANJAC, Sivakasi
              </span>
              <span className="hidden h-3.5 w-px bg-white/20 sm:inline-block" />
              <span className="inline-flex items-center gap-2 text-emerald-300">
                <Utensils className="h-4 w-4" />
                Lunch Included
              </span>
            </motion.div>

            {/* Hero CTAs */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.54}
              className="mt-8 flex w-full flex-col items-center justify-center gap-4 sm:w-auto sm:flex-row lg:justify-start"
            >
              <MagneticButton
                onClick={() => scrollToSection('register')}
                className="dexus-shimmer-btn inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#04D2FD] via-[#7C3AED] to-[#D946EF] px-8 py-4 font-display text-sm font-bold tracking-wider text-white shadow-[0_0_36px_rgba(4,210,253,0.45)] transition hover:brightness-110 sm:w-auto lg:px-10 lg:py-4 lg:text-base"
              >
                <Sparkles className="h-5 w-5" />
                REGISTER NOW
              </MagneticButton>

              <MagneticButton
                onClick={() => scrollToSection('events')}
                className="group inline-flex w-full items-center justify-center gap-2.5 px-4 py-3 font-display text-sm font-bold tracking-wider text-[#9AD8F5] transition hover:text-white sm:w-auto lg:text-base"
              >
                <span className="border-b border-cyan-400/50 pb-0.5 group-hover:border-[#40F0FF]">
                  EXPLORE EVENTS
                </span>
                <ArrowDown className="h-4 w-4 text-[#04D2FD] transition-transform group-hover:translate-y-1" />
              </MagneticButton>
            </motion.div>
          </div>

          {/* Right Column: Open Floating Orbital Stage + Typographic Countdown (No Box) */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0.2}
            className="hero-parallax-logo flex flex-col items-center lg:col-span-5"
          >
            <div className="relative flex items-center justify-center py-8 sm:py-6">
              {!prefersReduced && (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
                    className="pointer-events-none absolute -inset-3 rounded-full border border-dashed border-[#04D2FD]/35 sm:-inset-7"
                  />
                  <motion.div
                    animate={{ rotate: -360 }}
                    transition={{ duration: 36, repeat: Infinity, ease: 'linear' }}
                    className="pointer-events-none absolute -inset-6 rounded-full border border-[#D946EF]/25 sm:-inset-12"
                  />
                  <motion.div
                    animate={{ scale: [1, 1.08, 1], opacity: [0.35, 0.6, 0.35] }}
                    transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                    className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-tr from-[#04D2FD]/20 via-transparent to-[#D946EF]/20 blur-2xl"
                  />
                  <motion.div
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                    className="pointer-events-none absolute -right-6 top-2 hidden text-[#04D2FD] drop-shadow-[0_0_12px_#04D2FD] lg:block"
                  >
                    <Cpu className="h-6 w-6" />
                  </motion.div>
                  <motion.div
                    animate={{ y: [0, 10, 0] }}
                    transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
                    className="pointer-events-none absolute bottom-2 -left-6 hidden text-[#D946EF] drop-shadow-[0_0_12px_#D946EF] lg:block"
                  >
                    <Sparkles className="h-6 w-6" />
                  </motion.div>
                </>
              )}

              <motion.img
                animate={prefersReduced ? undefined : { y: [0, -8, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                src={DEPARTMENT_INFO.dexusLogoUrl}
                onError={(e) => {
                  e.currentTarget.src = DEPARTMENT_INFO.dexusLogoFallbackUrl;
                }}
                alt="DEXUS 2K26 Official Symposium Logo"
                className="relative z-10 h-32 w-auto drop-shadow-[0_0_42px_rgba(4,210,253,0.5)] sm:h-52 lg:h-64 xl:h-72"
              />
            </div>

            {/* Glassmorphic Countdown Grid */}
            <div className="mt-8 w-full max-w-md">
              <p className="mb-3 text-center font-mono text-[11px] font-semibold uppercase tracking-[0.26em] text-[#9AD8F5]/85">
                Symposium Launch Countdown
              </p>
              <div className="grid grid-cols-4 gap-2 sm:gap-3.5">
                {[
                  ['Days', countdown.days],
                  ['Hours', countdown.hours],
                  ['Mins', countdown.minutes],
                  ['Secs', countdown.seconds],
                ].map(([label, val], idx) => (
                  <motion.div
                    key={label}
                    whileHover={{ y: -4, scale: 1.04 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                    className="relative overflow-hidden rounded-2xl border border-cyan-400/25 bg-[#0B1534]/75 px-2 py-3 text-center backdrop-blur-md shadow-[0_10px_24px_rgba(1,3,9,0.55)] sm:py-3.5"
                  >
                    <div
                      className="pointer-events-none absolute inset-x-0 top-0 h-px"
                      style={{
                        background:
                          idx % 2 === 0
                            ? 'linear-gradient(90deg, transparent, #04D2FD, transparent)'
                            : 'linear-gradient(90deg, transparent, #D946EF, transparent)',
                      }}
                    />
                    <div className="font-display text-2xl font-black tabular-nums text-white drop-shadow-[0_0_14px_rgba(4,210,253,0.45)] sm:text-3xl lg:text-4xl">
                      {String(val).padStart(2, '0')}
                    </div>
                    <div className="mt-1 font-mono text-[9px] font-bold uppercase tracking-widest text-[#40F0FF] sm:text-[10px]">
                      {label}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.button
          type="button"
          onClick={() => scrollToSection('events')}
          aria-label="Scroll to Events"
          animate={prefersReduced ? undefined : { y: [0, 8, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          className="mx-auto mt-10 inline-flex flex-col items-center gap-1 font-mono text-[11px] uppercase tracking-widest text-slate-400 transition hover:text-[#40F0FF] lg:mt-14"
        >
          <span>Explore Events</span>
          <ArrowDown className="h-4 w-4 text-[#04D2FD]" />
        </motion.button>
      </section>

      {/* =====================================================================
          SECTION 2: EXPLORE EVENTS + GENERAL RULES
      ====================================================================== */}
      <section id="events" className="dexus-container py-20 lg:py-28">
        <div className="mb-10 flex flex-col items-start justify-between gap-6 border-b border-white/10 pb-6 md:flex-row md:items-end">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.25em] text-[#04D2FD] lg:text-sm">
              01 // 7 OFFICIAL ARENAS
            </span>
            <RevealText
              as="h2"
              text="EXPLORE EVENTS"
              className="mt-2 font-display text-3xl font-black text-white sm:text-4xl lg:text-5xl xl:text-6xl"
            />
            <p className="mt-3 max-w-2xl text-sm text-slate-300 lg:text-base">
              Click any event card to view full rules or select events to register.
            </p>
          </div>

          {/* Sleek Open Filter Tabs (No Box Container) */}
          <div className="flex flex-wrap items-center gap-1 sm:gap-2">
            {['All', 'Solo', 'Team'].map((tab) => {
              const active = eventFilter === tab;
              return (
                <motion.button
                  key={tab}
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setEventFilter(tab)}
                  className={`relative px-3.5 py-2 text-xs font-bold tracking-wide transition lg:px-4 lg:text-sm ${
                    active ? 'text-[#40F0FF]' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <span className="relative z-10 flex items-center gap-1.5">
                    {tab === 'All' && <Layers className="h-3.5 w-3.5" />}
                    {tab === 'Solo' && <User className="h-3.5 w-3.5" />}
                    {tab === 'Team' && <Users className="h-3.5 w-3.5" />}
                    {tab}
                  </span>
                  {active && (
                    <motion.span
                      layoutId="event-filter-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-x-1 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-[#04D2FD] via-[#7C3AED] to-[#D946EF] shadow-[0_0_12px_#04D2FD]"
                    />
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Staggered Event Grid */}
        {eventsLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-80 animate-pulse rounded-3xl border border-white/10 bg-[#0B1534]/60" />
            ))}
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="py-12 text-center">
            <p className="font-display text-lg font-bold text-white">No Events Found</p>
            <p className="mt-2 text-sm text-slate-300">
              No events match this filter yet.
            </p>
          </div>
        ) : (
          <motion.div
            key={eventFilter}
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.08 }}
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8"
          >
            {filteredEvents.map((ev, index) => (
              <EventCard
                key={ev.id}
                event={ev}
                featuredWide={filteredEvents.length === 7 && index === 6}
                isSelected={selectedEventIds.includes(ev.id)}
                onOpenModal={setModalEvent}
                onSelectForRegister={handleSelectForRegister}
              />
            ))}
          </motion.div>
        )}

        {/* Reworked Animated Numbered Rules Section */}
        <div className="gsap-section-reveal mt-24 border-t border-white/10 pt-16">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.25em] text-[#FF2A4B]">
                <ShieldAlert className="h-4 w-4" />
                MANDATORY GUIDELINES
              </span>
              <h3 className="mt-2 font-display text-2xl font-black tracking-wide text-white sm:text-3xl lg:text-4xl">
                GENERAL RULES &amp; PROTOCOL
              </h3>
            </div>
            <motion.span
              whileHover={{ scale: 1.04 }}
              className="inline-flex items-center gap-2 border-b border-[#FF0030]/60 pb-1 font-mono text-xs font-bold text-rose-300 lg:text-sm"
            >
              On-Spot Cutoff: {SYMPOSIUM_INFO.onSpotCutoff}
            </motion.span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {GENERAL_RULES.map((rule, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: index * 0.03 }}
                whileHover={{ y: -3, borderColor: 'rgba(255,42,75,0.5)' }}
                className="group relative flex items-start gap-3.5 rounded-2xl border border-white/10 bg-[#0B1534]/55 p-4 backdrop-blur-md transition-all duration-300"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#FF2A4B]/40 bg-[#FF0030]/15 font-mono text-xs font-black text-[#FF4D6D] transition-colors group-hover:bg-[#FF0030]/25 group-hover:text-white">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <p className="text-xs leading-relaxed text-slate-300 transition-colors group-hover:text-white sm:text-sm">
                  {rule}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 3: REGISTRATION WORKFLOW (INCLUDES PAYMENT)
      ====================================================================== */}
      <section id="register" className="dexus-container gsap-section-reveal py-20 lg:py-24">
        <div className="mb-10 text-center">
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.25em] text-[#04D2FD] lg:text-sm">
            02 // STUDENT REGISTRATION PORTAL
          </span>
          <RevealText
            as="h2"
            text="REGISTER FOR DEXUS 2K26"
            className="mt-2 font-display text-3xl font-black text-white sm:text-4xl lg:text-5xl xl:text-6xl"
          />
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-300 lg:text-base">
            Quick 4-step registration — sign in, pick your events, add members, and submit UPI payment in under a minute.
          </p>
        </div>

        <div className="dexus-glass dexus-animated-border rounded-3xl p-4 sm:p-6 lg:p-8">
          <RegistrationForm preselectedEventId={preselectedEventId} />
        </div>
      </section>

      {/* =====================================================================
          SECTION 4: ABOUT DEXUS 2K26 (CLEAN & BALANCED)
      ====================================================================== */}
      <section id="about" className="dexus-container gsap-section-reveal border-t border-white/10 py-20 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left Column: Clean Narrative + Compact 4-Metric Row */}
          <div className="space-y-7 lg:col-span-7">
            <div>
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.25em] text-[#04D2FD]">
                03 // ABOUT THE SYMPOSIUM
              </span>
              <RevealText
                as="h2"
                text="WHERE DATA SCIENCE MEETS NEXT-GEN AI"
                className="mt-2 font-display text-2xl font-black leading-tight text-white sm:text-3xl lg:text-4xl"
              />
            </div>

            <p className="max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              <strong className="text-white">DEXUS 2K26</strong> is an ANJAC Management Sponsored State-Level Intercollegiate Meet hosted by the{' '}
              <strong className="text-[#9AD8F5]">Department of Data Science</strong>, Ayya Nadar Janaki Ammal College, Sivakasi — bringing UG &amp; PG tech talent together for coding, prompt engineering, AI creation, and strategic innovation.
            </p>

            <div className="grid grid-cols-2 gap-6 border-y border-white/10 py-6 sm:grid-cols-4">
              {[
                { num: '07', label: 'Arenas', accent: 'text-[#04D2FD]' },
                { num: '23 DEC', label: 'Event Day', accent: 'text-[#D946EF]' },
                { num: 'UG + PG', label: 'Eligible', accent: 'text-[#FBBF24]' },
                { num: '100%', label: 'E-Certs & Lunch', accent: 'text-emerald-300' },
              ].map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.06 }}
                >
                  <div className={`font-display text-2xl font-black sm:text-3xl ${stat.accent}`}>
                    {stat.num}
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    {stat.label}
                  </div>
                </motion.div>
              ))}
            </div>

            <div>
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onOpenBrochure?.('frontpage')}
                className="inline-flex items-center gap-2 border-b border-cyan-400/50 pb-1 text-xs font-semibold text-[#40F0FF] transition hover:text-white sm:text-sm"
              >
                <FileImage className="h-4 w-4" />
                View Official Invitation Brochure ↗
              </motion.button>
            </div>
          </div>

          {/* Right Column: Clean Side-by-Side Brochure Previews (Straight, No Crooked Tilt) */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-5">
            {[
              {
                key: 'frontpage',
                label: 'Front Cover',
                src: BROCHURE_IMAGES.frontpage,
                fallback: BROCHURE_IMAGES.frontpageFallback,
              },
              {
                key: 'backpage',
                label: 'Events & Rules',
                src: BROCHURE_IMAGES.backpage,
                fallback: BROCHURE_IMAGES.backpageFallback,
              },
            ].map((poster) => (
              <motion.button
                key={poster.key}
                type="button"
                whileHover={{ y: -6, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onOpenBrochure?.(poster.key)}
                className="group text-left"
              >
                <div className="aspect-[1024/724] overflow-hidden rounded-2xl border border-white/15 bg-[#050b1d] shadow-xl transition group-hover:border-cyan-400/50 group-hover:shadow-[0_0_24px_rgba(4,210,253,0.2)]">
                  <img
                    src={poster.src}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = poster.fallback;
                    }}
                    alt={poster.label}
                    loading="lazy"
                    className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="mt-2.5 flex items-center justify-between text-xs font-semibold text-slate-200">
                  <span>{poster.label}</span>
                  <span className="font-mono text-[#40F0FF]">Zoom ↗</span>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 6: ORGANIZING COMMITTEE & INSTITUTIONAL IDENTITY (AT BOTTOM)
      ====================================================================== */}
      <section id="organizers" className="dexus-container gsap-section-reveal border-t border-white/10 py-20 lg:py-24">
        <div className="mb-12">
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.25em] text-[#FBBF24] lg:text-sm">
            04 // ORGANIZING COMMITTEE &amp; HOST
          </span>
          <RevealText
            as="h2"
            text="ORGANIZING COMMITTEE"
            className="mt-2 font-display text-3xl font-black text-white sm:text-4xl lg:text-5xl xl:text-6xl"
          />
          <p className="mt-3 max-w-3xl text-sm text-slate-300 lg:text-base">
            {DEPARTMENT_INFO.hostStatement}
          </p>
        </div>

        {/* Glass Organizing Committee Grid */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ORGANIZING_COMMITTEE.map((group, idx) => (
            <motion.div
              key={group.role}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
              whileHover={{ y: -4 }}
              className="rounded-2xl border border-white/10 bg-[#0B1534]/55 p-5 backdrop-blur-md transition-colors hover:border-[#04D2FD]/45"
            >
              <p className="font-mono text-xs font-bold tracking-widest text-[#04D2FD] uppercase">
                {group.role}
              </p>
              <ul className="mt-3 space-y-3">
                {group.members.map((m) => (
                  <li key={m.name}>
                    <div className="text-sm font-semibold text-white lg:text-base">{m.name}</div>
                    {m.title && (
                      <div className="text-xs font-medium text-[#D946EF]">{m.title}</div>
                    )}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.3 }}
            whileHover={{ y: -4 }}
            className="rounded-2xl border border-[#D946EF]/30 bg-[#0B1534]/55 p-5 backdrop-blur-md transition-colors hover:border-[#D946EF]/60 sm:col-span-2 lg:col-span-1"
          >
            <p className="font-mono text-xs font-bold tracking-widest text-[#9AD8F5] uppercase">
              STUDENT REPRESENTATIVES
            </p>
            <ul className="mt-3 grid grid-cols-1 gap-x-4 gap-y-2 text-xs text-slate-200 sm:grid-cols-2 sm:text-sm">
              {STUDENT_REP_SLOTS.map((student) => (
                <li key={student} className="leading-snug">
                  · {student}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        {/* Open Host College & Organizing Department Showcase */}
        <div className="mt-16 grid gap-12 border-t border-white/10 pt-14 lg:grid-cols-2">
          {/* Host College */}
          <div className="space-y-6">
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-5">
              <img
                src={COLLEGE_INFO.logoUrl}
                onError={(e) => {
                  e.currentTarget.src = COLLEGE_INFO.logoFallbackUrl;
                }}
                alt={COLLEGE_INFO.name}
                className="h-20 w-20 shrink-0 rounded-full bg-white/95 p-1.5 object-contain ring-2 ring-[#04D2FD]/40"
              />
              <div>
                <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#04D2FD]">
                  Host Institution · {COLLEGE_INFO.motto}
                </span>
                <h3 className="mt-1 font-display text-xl font-extrabold text-white sm:text-2xl">
                  {COLLEGE_INFO.name}
                </h3>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-300 lg:text-sm">
                  <MapPin className="h-4 w-4 text-[#D946EF]" />
                  {COLLEGE_INFO.location}
                </p>
              </div>
            </div>

            <ul className="grid gap-2.5 sm:grid-cols-2">
              {COLLEGE_INFO.accreditations.map((acc) => (
                <li
                  key={acc}
                  className="flex items-start gap-2.5 text-xs text-slate-300 lg:text-sm"
                >
                  <Award className="mt-0.5 h-4 w-4 shrink-0 text-[#FBBF24]" />
                  <span>{acc}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Organizing Department */}
          <div className="space-y-6">
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-5">
              <img
                src={DEPARTMENT_INFO.dexusLogoUrl}
                onError={(e) => {
                  e.currentTarget.src = DEPARTMENT_INFO.dexusLogoFallbackUrl;
                }}
                alt="Department of Data Science DEXUS Emblem"
                className="h-20 w-24 shrink-0 object-contain drop-shadow-[0_0_20px_rgba(217,70,239,0.4)]"
              />
              <div>
                <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#D946EF]">
                  Organizing Department
                </span>
                <h3 className="mt-1 font-display text-xl font-extrabold text-white sm:text-2xl">
                  {DEPARTMENT_INFO.name}
                </h3>
                <p className="mt-1 text-xs text-[#9AD8F5] lg:text-sm">
                  Presents {SYMPOSIUM_INFO.posterTitle} · {SYMPOSIUM_INFO.level}
                </p>
              </div>
            </div>

            <div>
              <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#40F0FF] lg:text-sm">
                <GraduationCap className="h-4 w-4" />
                Eligible Streams &amp; Departments
              </p>
              <div className="flex flex-wrap gap-2.5">
                {DEPARTMENT_INFO.eligibleStreams.map((stream) => (
                  <span
                    key={stream}
                    className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-4 py-1.5 text-xs font-semibold text-white lg:text-sm"
                  >
                    {stream}
                  </span>
                ))}
              </div>
            </div>

            <p className="border-l-2 border-[#D946EF]/60 pl-4 text-xs leading-relaxed text-slate-300 lg:text-sm">
              <span className="font-semibold text-[#D946EF]">UG &amp; PG Teams Allowed: </span>
              {DEPARTMENT_INFO.ugPgNote} Only one team per Department as per General Rules.
            </p>
          </div>
        </div>
      </section>

      {/* Event Modal */}
      <EventModal
        event={modalEvent}
        isSelected={modalEvent ? selectedEventIds.includes(modalEvent.id) : false}
        onClose={() => setModalEvent(null)}
        onRegister={handleSelectForRegister}
      />
    </div>
  );
}
