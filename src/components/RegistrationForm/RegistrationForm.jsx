import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  Building2,
  GraduationCap,
  Sparkles,
  Users,
  Calculator,
  CreditCard,
  ClipboardCheck,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Plus,
  Trash2,
  Copy,
  Check,
  ShieldAlert,
  Ticket,
  Lock,
  Calendar,
  MapPin,
  LayoutDashboard,
} from 'lucide-react';
import { ASSET_MANIFEST } from '../../assets/assetManifest';
import { useAuth } from '../../hooks/useAuth';
import { useEvents, usePaymentSettings } from '../../hooks/useEvents';
import { getFriendlyAuthError } from '../../firebase/auth';
import { calculateRegistrationTotal } from '../../firebase/firestore';
import { submitSymposiumRegistration } from '../../services/registrationService';
import {
  formatMobile,
  validatePaymentStep,
  validateTeamMembersStep,
} from '../../utils/validators';
import { stepSlide, scaleReveal } from '../../animations/variants';

const DEPARTMENT_SUGGESTIONS = [
  'Computer Science',
  'Information Technology',
  'Data Science',
  'Computer Applications',
  'Artificial Intelligence & Data Science',
  'BCA',
  'MCA',
];

const STEPS = [
  { id: 0, short: 'Login', title: 'Google Sign-In', icon: User },
  { id: 1, short: 'College', title: 'College Details', icon: Building2 },
  { id: 2, short: 'Dept', title: 'Department', icon: GraduationCap },
  { id: 3, short: 'Events', title: 'Select Events', icon: Sparkles },
  { id: 4, short: 'Members', title: 'Participant Details', icon: Users },
  { id: 5, short: 'Summary', title: 'Fee Summary', icon: Calculator },
  { id: 6, short: 'Payment', title: 'UPI & QR Payment', icon: CreditCard },
  { id: 7, short: 'Review', title: 'Review & Submit', icon: ClipboardCheck },
];

function createInitialMembersForEvent(ev, defaultName = '') {
  const min = Math.max(1, Number(ev?.minMembers) || 1);
  return Array.from({ length: min }, (_, idx) => ({
    name: idx === 0 ? defaultName : '',
    phone: '',
  }));
}

export default function RegistrationForm({ preselectedEventId = null }) {
  const {
    user,
    authLoading: globalAuthLoading,
    isFirebaseConfigured,
    userRegistrations,
    refreshRegistrations,
    signInWithGoogle,
    logout,
  } = useAuth();

  const { events, loading: eventsLoading, error: eventsError } = useEvents();
  const { settings: paymentSettings } = usePaymentSettings();

  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);

  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [eventTypeFilter, setEventTypeFilter] = useState('All');

  // College & Department (user types directly)
  const [collegeName, setCollegeName] = useState('');
  const [collegeLocation, setCollegeLocation] = useState('');
  const [departmentName, setDepartmentName] = useState('');

  // Multi-event selection + per-event members state
  const [selectedEvents, setSelectedEvents] = useState([]);
  const [eventTeams, setEventTeams] = useState({});

  const [transactionId, setTransactionId] = useState('');
  const [acceptedRules, setAcceptedRules] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);

  const [errors, setErrors] = useState({});
  const [submitState, setSubmitState] = useState({
    loading: false,
    statusText: '',
    error: '',
  });
  const [completedRegistrations, setCompletedRegistrations] = useState(null);

  // Pre-fill college & department from previous registration if returning user adds more events
  useEffect(() => {
    if (!user || !userRegistrations?.length) return;
    const latest = userRegistrations[0];
    if (!collegeName && latest.collegeName) setCollegeName(latest.collegeName);
    if (!collegeLocation && latest.collegeLocation) setCollegeLocation(latest.collegeLocation);
    if (!departmentName && latest.departmentName) setDepartmentName(latest.departmentName);
  }, [user, userRegistrations, collegeName, collegeLocation, departmentName]);

  const activeRegisteredEventIds = useMemo(() => {
    return new Set(
      (userRegistrations || [])
        .filter((r) => r.registrationStatus !== 'cancelled')
        .map((r) => r.eventId)
    );
  }, [userRegistrations]);

  const remainingOpenEvents = useMemo(
    () =>
      events.filter(
        (ev) => ev.registrationOpen !== false && !activeRegisteredEventIds.has(ev.id)
      ),
    [events, activeRegisteredEventIds]
  );

  // Preselect event if passed via URL query (?event=...)
  useEffect(() => {
    if (!preselectedEventId || events.length === 0) return;
    const found = events.find((ev) => ev.id === preselectedEventId);
    if (
      found &&
      found.registrationOpen !== false &&
      !activeRegisteredEventIds.has(found.id)
    ) {
      setSelectedEvents((prev) =>
        prev.some((e) => e.id === found.id) ? prev : [...prev, found]
      );
      setEventTeams((prev) => {
        if (prev[found.id]) return prev;
        return {
          ...prev,
          [found.id]: {
            members: createInitialMembersForEvent(found, user?.displayName || ''),
          },
        };
      });
    }
  }, [preselectedEventId, events, activeRegisteredEventIds, user?.displayName]);

  const filteredEvents = useMemo(() => {
    if (eventTypeFilter === 'Solo') return events.filter((e) => !e.teamBased);
    if (eventTypeFilter === 'Team') return events.filter((e) => Boolean(e.teamBased));
    return events;
  }, [events, eventTypeFilter]);

  const eventSummaries = useMemo(() => {
    return selectedEvents.map((ev) => {
      const teamData = eventTeams[ev.id] || {
        members: createInitialMembersForEvent(ev, user?.displayName || ''),
      };
      const subtotal = calculateRegistrationTotal({
        pricingModel: ev.pricingModel || 'per_person',
        unitFee: ev.registrationFee ?? 200,
        participantCount: teamData.members.length,
      });
      return {
        event: ev,
        members: teamData.members,
        subtotal,
      };
    });
  }, [selectedEvents, eventTeams, user?.displayName]);

  const grandTotalAmount = useMemo(
    () => eventSummaries.reduce((sum, item) => sum + item.subtotal, 0),
    [eventSummaries]
  );

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setAuthBusy(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(getFriendlyAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleToggleEvent = (ev) => {
    if (ev.registrationOpen === false || activeRegisteredEventIds.has(ev.id)) return;
    setErrors((prev) => ({ ...prev, events: undefined }));
    setSelectedEvents((prev) => {
      const exists = prev.some((item) => item.id === ev.id);
      if (exists) {
        return prev.filter((item) => item.id !== ev.id);
      }
      return [...prev, ev];
    });
    setEventTeams((prev) => {
      if (prev[ev.id]) return prev;
      return {
        ...prev,
        [ev.id]: {
          members: createInitialMembersForEvent(ev, user?.displayName || ''),
        },
      };
    });
  };

  const handleAddMember = (eventObj) => {
    const max = Math.max(1, Number(eventObj.maxMembers) || 1);
    setEventTeams((prev) => {
      const current = prev[eventObj.id] || {
        members: createInitialMembersForEvent(eventObj),
      };
      if (current.members.length >= max) return prev;
      return {
        ...prev,
        [eventObj.id]: {
          ...current,
          members: [...current.members, { name: '', phone: '' }],
        },
      };
    });
  };

  const handleRemoveMember = (eventObj, index) => {
    const min = Math.max(1, Number(eventObj.minMembers) || 1);
    setEventTeams((prev) => {
      const current = prev[eventObj.id];
      if (!current || current.members.length <= min) return prev;
      return {
        ...prev,
        [eventObj.id]: {
          ...current,
          members: current.members.filter((_, i) => i !== index),
        },
      };
    });
  };

  const handleMemberChange = (eventId, index, field, value) => {
    setEventTeams((prev) => {
      const current = prev[eventId] || { members: [{ name: '', phone: '' }] };
      const updatedMembers = current.members.map((m, i) =>
        i === index ? { ...m, [field]: field === 'phone' ? formatMobile(value) : value } : m
      );
      return {
        ...prev,
        [eventId]: { ...current, members: updatedMembers },
      };
    });
    setErrors((prev) => {
      const next = { ...(prev.eventTeamErrors || {}) };
      if (next[eventId]) {
        next[eventId] = { ...next[eventId], memberErrors: undefined, membersCount: undefined };
      }
      return { ...prev, eventTeamErrors: next };
    });
  };

  const handleCopyMembersFrom = (targetEventObj, sourceEventId) => {
    const source = eventTeams[sourceEventId];
    if (!source) return;
    const min = Math.max(1, Number(targetEventObj.minMembers) || 1);
    const max = Math.max(min, Number(targetEventObj.maxMembers) || 1);
    const copied = source.members.slice(0, max).map((m) => ({ ...m }));
    while (copied.length < min) {
      copied.push({ name: '', phone: '' });
    }
    setEventTeams((prev) => ({
      ...prev,
      [targetEventObj.id]: {
        members: copied,
      },
    }));
  };

  const handleCopyUpi = () => {
    if (!paymentSettings.upiId) return;
    navigator.clipboard?.writeText(paymentSettings.upiId);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  const validateStep = (currentStep) => {
    const nextErrors = {};
    if (currentStep === 0 && !user) {
      nextErrors.auth = 'Please sign in with Google to continue.';
    }
    if (currentStep === 1 && collegeName.trim().length < 3) {
      nextErrors.college = 'Please enter your college name (at least 3 characters).';
    }
    if (currentStep === 2 && departmentName.trim().length < 2) {
      nextErrors.department = 'Please enter your department name.';
    }
    if (currentStep === 3 && selectedEvents.length === 0) {
      nextErrors.events = 'Select at least one event to continue.';
    }
    if (currentStep === 4) {
      const eventTeamErrors = {};
      selectedEvents.forEach((ev) => {
        const teamData = eventTeams[ev.id] || { members: [] };
        const err = validateTeamMembersStep({
          members: teamData.members,
          event: ev,
        });
        if (Object.keys(err).length > 0) {
          eventTeamErrors[ev.id] = err;
        }
      });
      if (Object.keys(eventTeamErrors).length > 0) {
        nextErrors.eventTeamErrors = eventTeamErrors;
      }
    }
    if (currentStep === 6) {
      const payErrs = validatePaymentStep({ transactionId });
      Object.assign(nextErrors, payErrs);
    }
    if (currentStep === 7 && !acceptedRules) {
      nextErrors.acceptedRules =
        'Please confirm that all details are accurate and accept the symposium rules.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const goToStep = (targetStep) => {
    if (targetStep === step) return;
    setDirection(targetStep > step ? 1 : -1);
    setErrors({});
    setStep(targetStep);
  };

  const handleNext = () => {
    if (!validateStep(step)) return;
    goToStep(Math.min(STEPS.length - 1, step + 1));
  };

  const handleBack = () => {
    goToStep(Math.max(0, step - 1));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep(7)) return;

    setSubmitState({
      loading: true,
      statusText: 'Submitting registrations to Firestore...',
      error: '',
    });

    try {
      const records = await submitSymposiumRegistration(
        {
          collegeName: collegeName.trim(),
          collegeLocation: collegeLocation.trim(),
          departmentName: departmentName.trim(),
          eventEntries: eventSummaries.map((s) => ({
            event: s.event,
            teamName: s.members[0]?.name || '',
            members: s.members,
          })),
          transactionId,
        },
        {
          onStatus: (statusText) => setSubmitState((prev) => ({ ...prev, statusText })),
        }
      );

      await refreshRegistrations(user.uid);
      setCompletedRegistrations(records);
      setSubmitState({ loading: false, statusText: '', error: '' });
    } catch (err) {
      setSubmitState({
        loading: false,
        statusText: '',
        error: err.message || 'Could not save your registration. Please try again.',
      });
    }
  };

  const handleRegisterRemaining = () => {
    setCompletedRegistrations(null);
    setSelectedEvents([]);
    setEventTeams({});
    setTransactionId('');
    setAcceptedRules(false);
    setErrors({});
    goToStep(3);
  };

  // Animated success screen
  if (completedRegistrations) {
    const batchTotal = completedRegistrations.reduce(
      (sum, r) => sum + Number(r.totalAmount ?? r.registrationFee ?? 0),
      0
    );

    return (
      <motion.div
        variants={scaleReveal}
        initial="hidden"
        animate="visible"
        className="mx-auto max-w-3xl py-6 text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-500/20 text-emerald-300 shadow-[0_0_30px_rgba(16,185,129,0.3)]"
        >
          <CheckCircle2 className="h-9 w-9" />
        </motion.div>

        <h2 className="mt-5 font-display text-2xl font-black text-white sm:text-3xl">
          {completedRegistrations.length} Event Registration{completedRegistrations.length > 1 ? 's' : ''} Submitted!
        </h2>
        <p className="mt-2 text-sm text-slate-300">
          Recorded under Transaction ID{' '}
          <span className="font-mono font-bold text-[#40F0FF]">
            {completedRegistrations[0]?.transactionId}
          </span>
          . Payment status is <strong className="text-amber-300">Pending</strong> until verified by an organizer.
        </p>

        <div className="mt-6 space-y-3 text-left">
          {completedRegistrations.map((reg) => (
            <div
              key={reg.registrationId}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-400/25 bg-[#070E23]/80 p-4"
            >
              <div>
                <span className="font-mono text-xs font-bold text-[#40F0FF]">
                  {reg.registrationId}
                </span>
                <div className="font-display text-base font-bold text-white">
                  {reg.eventName}
                </div>
                <div className="text-xs text-slate-400">
                  {reg.participantCount} participant(s) · ₹{reg.totalAmount}
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                <Lock className="h-3 w-3" />
                Team Locked
              </span>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between rounded-2xl border border-emerald-400/30 bg-emerald-500/10 px-5 py-3 text-sm">
          <span className="font-semibold text-emerald-200">Total Amount Submitted</span>
          <span className="font-display text-xl font-black text-emerald-300">₹{batchTotal}</span>
        </div>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#04D2FD] via-[#7C3AED] to-[#D946EF] px-6 py-3 text-sm font-bold text-white shadow-glow-cyan transition hover:brightness-110"
          >
            <LayoutDashboard className="h-4 w-4" />
            Go to My Dashboard
          </Link>
          {remainingOpenEvents.length > 0 && (
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleRegisterRemaining}
              className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-400/10 px-5 py-3 text-sm font-semibold text-[#40F0FF] transition hover:bg-cyan-400/20"
            >
              <Plus className="h-4 w-4" />
              Add More Events ({remainingOpenEvents.length} left)
            </motion.button>
          )}
        </div>
      </motion.div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl py-2 sm:py-4">
      {!isFirebaseConfigured && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-400/40 bg-amber-500/10 p-4 text-xs text-amber-200 lg:text-sm">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
          <div>
            <p className="font-semibold">Firebase is not configured</p>
            <p className="mt-1 text-amber-100/80">
              Please verify your `.env` Firebase keys to enable Google Login and Firestore registration.
            </p>
          </div>
        </div>
      )}

      {/* Sleek Step Progress Header */}
      <div className="mb-10">
        <div className="mb-3 flex items-center justify-between text-xs">
          <span className="font-mono font-bold uppercase tracking-widest text-[#40F0FF]">
            Step {step + 1} / {STEPS.length} — {STEPS[step].title}
          </span>
          <span className="font-mono text-slate-400">
            {Math.round(((step + 1) / STEPS.length) * 100)}%
          </span>
        </div>

        <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-[#04D2FD] via-[#7C3AED] to-[#D946EF]"
            initial={false}
            animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>

        <div className="mt-4 flex items-center justify-between gap-1 overflow-x-auto pb-1">
          {STEPS.map((s) => {
            const Icon = s.icon;
            const active = s.id === step;
            const completed = s.id < step;
            const canClick = s.id < step && Boolean(user);
            return (
              <motion.button
                key={s.id}
                type="button"
                disabled={!canClick}
                whileHover={canClick ? { y: -2 } : undefined}
                whileTap={canClick ? { scale: 0.96 } : undefined}
                onClick={() => canClick && goToStep(s.id)}
                className={`relative flex shrink-0 items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'text-[#40F0FF]'
                    : completed
                    ? 'text-emerald-300 hover:text-emerald-200'
                    : 'text-slate-500'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{s.short}</span>
                {active && (
                  <motion.span
                    layoutId="reg-step-underline"
                    className="absolute inset-x-1 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-[#04D2FD] to-[#D946EF]"
                  />
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Step Content */}
      <form onSubmit={handleSubmit} noValidate>
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            variants={stepSlide}
            initial="enter"
            animate="center"
            exit="exit"
            className="min-h-[320px]"
          >
            {/* STEP 1: GOOGLE LOGIN */}
            {step === 0 && (
              <div className="mx-auto max-w-xl space-y-6 py-4">
                <div className="text-center">
                  <h3 className="font-display text-2xl font-bold text-white">
                    Participant Google Sign-In
                  </h3>
                  <p className="mt-2 text-sm text-slate-300">
                    Sign in with Google to select events, enter participant details, and generate your pass.
                  </p>
                </div>

                {globalAuthLoading ? (
                  <div className="flex flex-col items-center justify-center gap-3 py-10">
                    <Loader2 className="h-8 w-8 animate-spin text-[#04D2FD]" />
                    <p className="text-xs text-slate-400">Checking authentication session...</p>
                  </div>
                ) : user ? (
                  <div className="space-y-4">
                    <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-5 sm:flex-row">
                      <div className="flex items-center gap-4">
                        {user.photoURL ? (
                          <img
                            src={user.photoURL}
                            alt={user.displayName || 'Profile'}
                            referrerPolicy="no-referrer"
                            className="h-14 w-14 rounded-full border-2 border-[#04D2FD] object-cover"
                          />
                        ) : (
                          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#04D2FD]/20 font-display text-lg font-bold text-[#40F0FF]">
                            {(user.displayName || user.email || 'U')[0].toUpperCase()}
                          </div>
                        )}
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-display text-base font-bold text-white">
                              {user.displayName || 'Google User'}
                            </span>
                            <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-300">
                              Verified
                            </span>
                          </div>
                          <p className="text-xs text-slate-300">{user.email}</p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={logout}
                        className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-300 transition hover:border-rose-400/40 hover:text-rose-200"
                      >
                        Switch Account
                      </button>
                    </div>

                    {userRegistrations.length > 0 && (
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-400/25 bg-cyan-400/10 p-4">
                        <div>
                          <p className="font-display text-sm font-bold text-white">
                            You have {userRegistrations.length} existing registration{userRegistrations.length > 1 ? 's' : ''}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-300">
                            {remainingOpenEvents.length > 0
                              ? `${remainingOpenEvents.length} more event(s) available to add.`
                              : 'You have registered for all available open events!'}
                          </p>
                        </div>
                        <Link
                          to="/dashboard"
                          className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/40 bg-[#070E23] px-4 py-2 text-xs font-bold text-[#40F0FF] transition hover:bg-cyan-400/20"
                        >
                          <LayoutDashboard className="h-4 w-4" />
                          My Dashboard
                        </Link>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="py-6 text-center">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={handleGoogleSignIn}
                      disabled={authBusy || !isFirebaseConfigured}
                      className="inline-flex w-full items-center justify-center gap-3 rounded-full bg-white px-8 py-3.5 text-sm font-bold text-slate-900 shadow-lg transition hover:bg-slate-100 disabled:opacity-60 sm:w-auto"
                    >
                      {authBusy ? (
                        <Loader2 className="h-5 w-5 animate-spin text-slate-700" />
                      ) : (
                        <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                          <path
                            fill="#4285F4"
                            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                          />
                          <path
                            fill="#34A853"
                            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                          />
                          <path
                            fill="#FBBC05"
                            d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                          />
                          <path
                            fill="#EA4335"
                            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                          />
                        </svg>
                      )}
                      {authBusy ? 'Signing in...' : 'Continue with Google'}
                    </motion.button>

                    <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-slate-400">
                      <Lock className="h-3.5 w-3.5 text-[#04D2FD]" />
                      Your session stays active across page refreshes.
                    </p>
                  </div>
                )}

                {(authError || errors.auth) && (
                  <div className="flex items-center gap-2 rounded-xl border border-rose-400/40 bg-rose-500/10 p-3.5 text-xs text-rose-200">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{authError || errors.auth}</span>
                  </div>
                )}
              </div>
            )}

            {/* STEP 2: COLLEGE DETAILS */}
            {step === 1 && (
              <div className="mx-auto max-w-2xl space-y-6 py-2">
                <div>
                  <h3 className="font-display text-xl font-bold text-white sm:text-2xl">
                    Enter Your College Details
                  </h3>
                  <p className="mt-1 text-xs text-slate-300 sm:text-sm">
                    Type your institution name and city/location.
                  </p>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className="dexus-label" htmlFor="college-name-input">
                      College / Institution Name *
                    </label>
                    <input
                      id="college-name-input"
                      type="text"
                      value={collegeName}
                      onChange={(e) => {
                        setCollegeName(e.target.value);
                        setErrors((prev) => ({ ...prev, college: undefined }));
                      }}
                      placeholder="e.g., Ayya Nadar Janaki Ammal College, Sivakasi"
                      className="dexus-input"
                    />
                    {errors.college && (
                      <p className="mt-1.5 text-xs font-medium text-rose-300">{errors.college}</p>
                    )}
                  </div>

                  <div>
                    <label className="dexus-label" htmlFor="college-location-input">
                      City / Location (Optional)
                    </label>
                    <input
                      id="college-location-input"
                      type="text"
                      value={collegeLocation}
                      onChange={(e) => setCollegeLocation(e.target.value)}
                      placeholder="e.g., Sivakasi, Tamil Nadu"
                      className="dexus-input"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: DEPARTMENT */}
            {step === 2 && (
              <div className="mx-auto max-w-2xl space-y-6 py-2">
                <div>
                  <h3 className="font-display text-xl font-bold text-white sm:text-2xl">
                    Enter Your Department
                  </h3>
                  <p className="mt-1 text-xs text-slate-300 sm:text-sm">
                    Type your department for <span className="font-semibold text-[#40F0FF]">{collegeName}</span> or tap a quick suggestion.
                  </p>
                </div>

                <div>
                  <label className="dexus-label" htmlFor="department-name-input">
                    Department Name *
                  </label>
                  <input
                    id="department-name-input"
                    type="text"
                    value={departmentName}
                    onChange={(e) => {
                      setDepartmentName(e.target.value);
                      setErrors((prev) => ({ ...prev, department: undefined }));
                    }}
                    placeholder="e.g., Data Science / Computer Science / BCA"
                    className="dexus-input"
                  />
                  {errors.department && (
                    <p className="mt-1.5 text-xs font-medium text-rose-300">{errors.department}</p>
                  )}
                </div>

                <div>
                  <span className="mb-2.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Quick Suggestions
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {DEPARTMENT_SUGGESTIONS.map((dept) => {
                      const active = departmentName.trim().toLowerCase() === dept.toLowerCase();
                      return (
                        <motion.button
                          key={dept}
                          type="button"
                          whileHover={{ scale: 1.04 }}
                          whileTap={{ scale: 0.96 }}
                          onClick={() => {
                            setDepartmentName(dept);
                            setErrors((prev) => ({ ...prev, department: undefined }));
                          }}
                          className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                            active
                              ? 'border-[#04D2FD] bg-[#04D2FD]/20 text-white'
                              : 'border-white/15 bg-white/5 text-slate-300 hover:border-cyan-400/40 hover:text-white'
                          }`}
                        >
                          {dept}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4: MULTI-EVENT SELECTION */}
            {step === 3 && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <div>
                    <h3 className="font-display text-xl font-bold text-white sm:text-2xl">
                      Select One or More Events
                    </h3>
                    <p className="mt-1 text-xs text-slate-300 sm:text-sm">
                      Tap events to add them. You will enter participant details for each event next.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span className="rounded-full border border-cyan-400/35 bg-cyan-400/10 px-3.5 py-1 font-mono text-xs font-bold text-[#40F0FF]">
                      {selectedEvents.length} Selected
                    </span>
                    <div className="flex gap-1 text-xs font-semibold">
                      {[
                        { key: 'All', label: 'All' },
                        { key: 'Solo', label: 'Solo Events' },
                        { key: 'Team', label: 'Team Events' },
                      ].map((tab) => (
                        <button
                          key={tab.key}
                          type="button"
                          onClick={() => setEventTypeFilter(tab.key)}
                          className={`relative px-3 py-1.5 transition ${
                            eventTypeFilter === tab.key
                              ? 'text-[#40F0FF]'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {tab.label}
                          {eventTypeFilter === tab.key && (
                            <motion.span
                              layoutId="reg-ev-type-line"
                              className="absolute inset-x-1 bottom-0 h-0.5 rounded-full bg-[#04D2FD]"
                            />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {eventsLoading ? (
                  <div className="grid gap-4 md:grid-cols-2">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="h-40 animate-pulse rounded-2xl bg-white/10" />
                    ))}
                  </div>
                ) : eventsError ? (
                  <div className="rounded-xl border border-rose-400/40 bg-rose-500/10 p-4 text-sm text-rose-200">
                    {eventsError}
                  </div>
                ) : filteredEvents.length === 0 ? (
                  <div className="rounded-xl border border-white/10 bg-[#050b1d]/60 p-6 text-center text-sm text-slate-300">
                    No events available for this filter.
                  </div>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2">
                    {filteredEvents.map((ev) => {
                              const isSel = selectedEvents.some((s) => s.id === ev.id);
                              const alreadyReg = activeRegisteredEventIds.has(ev.id);
                              const isOpen = ev.registrationOpen !== false;
                              const disabled = !isOpen || alreadyReg;

                              return (
                                <motion.button
                                  key={ev.id}
                                  type="button"
                                  disabled={disabled}
                                  whileHover={!disabled ? { y: -3, scale: 1.01 } : undefined}
                                  whileTap={!disabled ? { scale: 0.99 } : undefined}
                                  onClick={() => handleToggleEvent(ev)}
                                  className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition ${
                                    isSel
                                      ? 'border-[#04D2FD] bg-[#04D2FD]/15 shadow-[0_0_24px_rgba(4,210,253,0.22)]'
                                      : disabled
                                      ? 'cursor-not-allowed border-white/5 bg-[#050b1d]/40 opacity-60'
                                      : 'border-white/10 bg-[#050b1d]/70 hover:border-cyan-400/45'
                                  }`}
                                >
                                  <div>
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <span className="font-display text-base font-bold text-white">
                                        {ev.name}
                                      </span>
                                      <div className="flex items-center gap-1.5">
                                        {isSel ? (
                                          <span className="inline-flex items-center gap-1 rounded-full bg-[#04D2FD] px-2.5 py-0.5 text-[10px] font-black text-[#070E23]">
                                            <CheckCircle2 className="h-3 w-3" />
                                            Selected
                                          </span>
                                        ) : alreadyReg ? (
                                          <span className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                                            Already Registered
                                          </span>
                                        ) : isOpen ? (
                                          <span className="rounded-full border border-cyan-400/35 bg-cyan-400/10 px-2.5 py-0.5 text-[10px] font-bold text-[#40F0FF]">
                                            Open
                                          </span>
                                        ) : (
                                          <span className="rounded-full border border-rose-400/35 bg-rose-500/15 px-2.5 py-0.5 text-[10px] font-bold text-rose-300">
                                            Closed
                                          </span>
                                        )}
                                      </div>
                                    </div>

                                    <p className="mt-2 line-clamp-2 text-xs text-slate-300">
                                      {ev.description}
                                    </p>
                                  </div>

                                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-xs">
                                    <span className="font-semibold text-amber-300">
                                      ₹{ev.registrationFee} / {ev.pricingModel === 'per_team' ? 'team' : 'person'}
                                    </span>
                                    <span className="text-slate-300">
                                      {ev.teamBased
                                        ? ev.minMembers === ev.maxMembers
                                          ? `${ev.minMembers} members`
                                          : `${ev.minMembers}–${ev.maxMembers} members`
                                        : 'Individual (1 member)'}
                                    </span>
                                  </div>

                                  {(ev.venue || ev.schedule) && (
                                    <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-slate-400">
                                      {ev.venue && (
                                        <span className="inline-flex items-center gap-1">
                                          <MapPin className="h-3 w-3 text-[#D946EF]" />
                                          {ev.venue}
                                        </span>
                                      )}
                                      {ev.schedule && (
                                        <span className="inline-flex items-center gap-1">
                                          <Calendar className="h-3 w-3 text-[#04D2FD]" />
                                          {ev.schedule}
                                        </span>
                                      )}
                                    </div>
                                  )}
                            </motion.button>
                          );
                        })}
                  </div>
                )}

                {errors.events && (
                  <p className="text-xs font-medium text-rose-300">{errors.events}</p>
                )}
              </div>
            )}

            {/* STEP 5: PARTICIPANT DETAILS FOR EACH EVENT (NO TEAM NAME BOX) */}
            {step === 4 && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-display text-xl font-bold text-white sm:text-2xl">
                    Enter Participant Details
                  </h3>
                  <p className="mt-1 text-xs text-slate-300 sm:text-sm">
                    Add participant names and mobile numbers for each of your {selectedEvents.length} selected event(s).
                  </p>
                </div>

                <div className="space-y-8">
                  {selectedEvents.map((ev, evIdx) => {
                    const existingMembers = eventTeams[ev.id]?.members;
                    const teamData = {
                      members:
                        Array.isArray(existingMembers) && existingMembers.length > 0
                          ? existingMembers
                          : createInitialMembersForEvent(ev, user?.displayName || ''),
                    };
                    const evErr = errors.eventTeamErrors?.[ev.id] || {};

                    return (
                      <div
                        key={ev.id}
                        className="border-l-2 border-[#04D2FD]/60 pl-4 sm:pl-6"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
                          <div>
                            <span className="font-mono text-[10px] uppercase tracking-wider text-[#40F0FF]">
                              Event #{evIdx + 1} · {ev.category}
                            </span>
                            <h4 className="font-display text-lg font-bold text-white">{ev.name}</h4>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {evIdx > 0 && (
                              <button
                                type="button"
                                onClick={() => handleCopyMembersFrom(ev, selectedEvents[0].id)}
                                className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-slate-200 hover:border-cyan-400/40"
                              >
                                Copy from {selectedEvents[0].name}
                              </button>
                            )}
                            <span className="rounded-full border border-cyan-400/35 bg-cyan-400/10 px-3 py-1 font-mono text-xs font-bold text-[#40F0FF]">
                              {teamData.members.length} / {ev.maxMembers} Members
                            </span>
                          </div>
                        </div>

                        <div className="space-y-3">
                          {teamData.members.map((member, idx) => {
                            const mErr = evErr.memberErrors?.[idx] || {};
                            return (
                              <div
                                key={idx}
                                className="grid gap-3 rounded-2xl border border-white/10 bg-[#050b1d]/70 p-4 sm:grid-cols-12"
                              >
                                <div className="sm:col-span-5">
                                  <label className="dexus-label">Participant #{idx + 1} Name *</label>
                                  <input
                                    type="text"
                                    value={member.name}
                                    onChange={(e) =>
                                      handleMemberChange(ev.id, idx, 'name', e.target.value)
                                    }
                                    placeholder="Student full name"
                                    className="dexus-input"
                                  />
                                  {mErr.name && (
                                    <p className="mt-1 text-xs text-rose-300">{mErr.name}</p>
                                  )}
                                </div>

                                <div className="sm:col-span-5">
                                  <label className="dexus-label">Mobile Number *</label>
                                  <input
                                    type="tel"
                                    inputMode="numeric"
                                    maxLength={10}
                                    value={member.phone}
                                    onChange={(e) =>
                                      handleMemberChange(ev.id, idx, 'phone', e.target.value)
                                    }
                                    placeholder="10-digit mobile"
                                    className="dexus-input font-mono"
                                  />
                                  {mErr.phone && (
                                    <p className="mt-1 text-xs text-rose-300">{mErr.phone}</p>
                                  )}
                                </div>

                                <div className="flex items-end sm:col-span-2">
                                  {teamData.members.length > ev.minMembers && (
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveMember(ev, idx)}
                                      className="inline-flex w-full items-center justify-center gap-1 rounded-xl border border-rose-400/30 bg-rose-500/10 py-3 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                      Remove
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {teamData.members.length < ev.maxMembers && (
                          <button
                            type="button"
                            onClick={() => handleAddMember(ev)}
                            className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/35 bg-cyan-400/10 px-4 py-2 text-xs font-bold text-[#40F0FF] hover:bg-cyan-400/20"
                          >
                            <Plus className="h-4 w-4" />
                            Add Participant
                          </button>
                        )}

                        {evErr.membersCount && (
                          <p className="mt-2 text-xs text-rose-300">{evErr.membersCount}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STEP 6: FINAL PAYMENT CALCULATION */}
            {step === 5 && (
              <div className="mx-auto max-w-3xl space-y-6 py-2">
                <div>
                  <h3 className="font-display text-xl font-bold text-white sm:text-2xl">
                    Fee Calculation Summary
                  </h3>
                  <p className="mt-1 text-xs text-slate-300 sm:text-sm">
                    Itemized breakdown across your {eventSummaries.length} selected event(s).
                  </p>
                </div>

                <div className="divide-y divide-white/10 border-y border-white/10">
                  {eventSummaries.map((item) => (
                    <motion.div
                      key={item.event.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex flex-wrap items-center justify-between gap-3 py-4 text-sm"
                    >
                      <div>
                        <div className="font-display font-bold text-white">{item.event.name}</div>
                        <div className="text-xs text-slate-400">
                          {item.members.length} participant(s) ·{' '}
                          {item.event.pricingModel === 'per_team'
                            ? `₹${item.event.registrationFee} per team`
                            : `₹${item.event.registrationFee} × ${item.members.length}`}
                        </div>
                      </div>
                      <div className="font-display text-lg font-black text-[#40F0FF]">
                        ₹{item.subtotal}
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-emerald-400/35 bg-emerald-500/10 p-6">
                  <div>
                    <div className="font-mono text-xs uppercase tracking-wider text-emerald-200">
                      Final Total Amount Payable
                    </div>
                    <div className="text-xs text-slate-300">
                      Combined fee for {eventSummaries.length} event(s)
                    </div>
                  </div>
                  <div className="font-display text-4xl font-black text-emerald-300">
                    ₹{grandTotalAmount}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 7: UPI & QR CODE PAYMENT */}
            {step === 6 && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-display text-xl font-bold text-white sm:text-2xl">
                    Scan &amp; Pay via UPI
                  </h3>
                  <p className="mt-1 text-xs text-slate-300 sm:text-sm">
                    Scan the UPI QR code or pay via the UPI ID below, then enter your Transaction Reference ID.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-12">
                  {/* Left: Responsive QR Code + UPI ID */}
                  <div className="flex min-w-0 flex-col items-center justify-center rounded-2xl border border-cyan-400/30 bg-[#050b1d]/80 p-4 text-center sm:p-6 md:col-span-6 lg:col-span-5">
                    <div className="aspect-square w-full max-w-[184px] rounded-2xl bg-white p-2 shadow-[0_0_24px_rgba(4,210,253,0.16)] ring-1 ring-cyan-400/30 sm:max-w-[208px] sm:p-2.5 lg:max-w-[224px]">
                      <img
                        src={ASSET_MANIFEST.paymentQr}
                        alt="DEXUS 2K26 Official UPI QR Code"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = ASSET_MANIFEST.paymentQrFallback;
                        }}
                        className="h-full w-full select-none rounded-xl object-contain"
                        loading="lazy"
                      />
                    </div>

                    <p className="mt-3 text-[11px] font-medium text-slate-300 sm:text-xs">
                      Scan to pay with any UPI app
                    </p>

                    <div className="mt-3 flex w-full max-w-full min-w-0 items-center justify-between gap-2 rounded-xl border border-cyan-400/25 bg-[#0B1534] px-3 py-2.5 text-left sm:px-3.5">
                      <div className="min-w-0 flex-1">
                        <span className="block font-mono text-[10px] uppercase tracking-wider text-slate-400">
                          UPI ID
                        </span>
                        <span className="mt-0.5 block break-all font-mono text-[11px] font-bold leading-snug text-[#9AD8F5] sm:text-xs">
                          {paymentSettings.upiId}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyUpi}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-cyan-400/15 px-2.5 py-1.5 text-[11px] font-semibold text-[#40F0FF] transition hover:bg-cyan-400/25"
                        title="Copy UPI ID"
                        aria-label="Copy UPI ID"
                      >
                        {copiedUpi ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Right: Payable Amount + Instructions + Transaction ID Input */}
                  <div className="flex min-w-0 flex-col justify-between space-y-5 md:col-span-6 lg:col-span-7">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Final Payable Amount
                      </span>
                      <span className="font-display text-2xl font-black text-[#40F0FF] sm:text-3xl">
                        ₹{grandTotalAmount}
                      </span>
                    </div>

                    <p className="text-xs leading-relaxed text-slate-300">
                      {paymentSettings.instructions}
                    </p>

                    <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-3.5 text-xs text-amber-100">
                      <div className="flex items-start gap-2">
                        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                        <span>
                          Payment status remains <strong>Pending</strong> until verified by an administrator.
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className="dexus-label" htmlFor="tx-id-input">
                        UPI Transaction / UTR Reference ID *
                      </label>
                      <input
                        id="tx-id-input"
                        type="text"
                        value={transactionId}
                        onChange={(e) => {
                          setTransactionId(e.target.value);
                          setErrors((prev) => ({ ...prev, transactionId: undefined }));
                        }}
                        placeholder="e.g., 432890123456 or UPI-REF-12345"
                        className="dexus-input font-mono"
                      />
                      {errors.transactionId && (
                        <p className="mt-1.5 text-xs text-rose-300">{errors.transactionId}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 8: REVIEW & SUBMIT */}
            {step === 7 && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-display text-xl font-bold text-white sm:text-2xl">
                    Review &amp; Confirm Registration
                  </h3>
                  <p className="mt-1 text-xs text-slate-300 sm:text-sm">
                    Verify your details before final submission.
                  </p>
                </div>

                <div className="grid gap-6 border-y border-white/10 py-5 sm:grid-cols-2">
                  <div className="text-xs sm:text-sm">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="font-mono text-[11px] uppercase tracking-wider text-[#40F0FF]">
                        Account &amp; Institution
                      </span>
                      <button
                        type="button"
                        onClick={() => goToStep(1)}
                        className="text-xs font-semibold text-[#D946EF] hover:underline"
                      >
                        Edit
                      </button>
                    </div>
                    <p className="text-slate-300">Account: <strong className="text-white">{user?.displayName}</strong> ({user?.email})</p>
                    <p className="mt-1 text-slate-300">College: <strong className="text-white">{collegeName}</strong>{collegeLocation ? ` (${collegeLocation})` : ''}</p>
                    <p className="mt-1 text-slate-300">Department: <strong className="text-white">{departmentName}</strong></p>
                  </div>

                  <div className="text-xs sm:text-sm">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="font-mono text-[11px] uppercase tracking-wider text-[#40F0FF]">
                        Combined Payment
                      </span>
                      <button
                        type="button"
                        onClick={() => goToStep(6)}
                        className="text-xs font-semibold text-[#D946EF] hover:underline"
                      >
                        Edit
                      </button>
                    </div>
                    <p className="text-slate-300">Events Selected: <strong className="text-white">{eventSummaries.length}</strong></p>
                    <p className="mt-1 text-slate-300">Final Total Payable: <strong className="text-emerald-300">₹{grandTotalAmount}</strong></p>
                    <p className="mt-1 text-slate-300">Transaction ID: <span className="font-mono text-white">{transactionId}</span></p>
                  </div>
                </div>

                <div className="space-y-3">
                  {eventSummaries.map((item) => (
                    <div
                      key={item.event.id}
                      className="rounded-2xl border border-white/10 bg-[#050b1d]/70 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
                        <span className="font-display font-bold text-white">{item.event.name}</span>
                        <span className="font-mono text-sm font-bold text-emerald-300">
                          ₹{item.subtotal}
                        </span>
                      </div>
                      <div className="mt-2 grid gap-2 sm:grid-cols-2">
                        {item.members.map((m, i) => (
                          <div key={i} className="text-xs text-slate-200">
                            <span className="font-semibold text-white">{i + 1}. {m.name}</span>
                            <span className="ml-2 font-mono text-slate-400">{m.phone}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <label className="flex cursor-pointer items-start gap-3 text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={acceptedRules}
                    onChange={(e) => {
                      setAcceptedRules(e.target.checked);
                      setErrors((prev) => ({ ...prev, acceptedRules: undefined }));
                    }}
                    className="mt-0.5 h-4 w-4 rounded border-cyan-400/40 bg-[#050b1d] text-[#04D2FD]"
                  />
                  <span>
                    I confirm that all participant details and the UPI Transaction ID are accurate, and I agree to follow the official DEXUS 2K26 symposium rules.
                  </span>
                </label>
                {errors.acceptedRules && (
                  <p className="text-xs font-medium text-rose-300">{errors.acceptedRules}</p>
                )}

                {submitState.error && (
                  <div className="flex items-center gap-2 rounded-xl border border-rose-400/40 bg-rose-500/10 p-3.5 text-xs text-rose-200">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{submitState.error}</span>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation Footer */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6">
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleBack}
            disabled={step === 0 || submitState.loading}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10 disabled:pointer-events-none disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </motion.button>

          {step < STEPS.length - 1 ? (
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleNext}
              disabled={step === 0 && !user}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#04D2FD] via-[#7C3AED] to-[#D946EF] px-7 py-2.5 text-sm font-bold text-white shadow-glow-cyan transition hover:brightness-110 disabled:opacity-50"
            >
              Continue
              <ArrowRight className="h-4 w-4" />
            </motion.button>
          ) : (
            <motion.button
              type="submit"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              disabled={submitState.loading}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-400 via-[#04D2FD] to-[#7C3AED] px-8 py-3 text-sm font-black text-[#030714] shadow-glow-cyan transition hover:brightness-110 disabled:opacity-60"
            >
              {submitState.loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {submitState.statusText || 'Submitting...'}
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Confirm Registration
                </>
              )}
            </motion.button>
          )}
        </div>
      </form>
    </div>
  );
}
