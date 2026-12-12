import { useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, Utensils, Calendar } from 'lucide-react';
import RegistrationForm from '../../components/RegistrationForm/RegistrationForm';
import { DEPARTMENT_INFO, SYMPOSIUM_INFO } from '../../data/symposiumData';
import { fadeUp } from '../../animations/variants';

export default function Register() {
  const [searchParams] = useSearchParams();
  const preselectedEventId = searchParams.get('event');

  return (
    <div className="dexus-container relative z-10 pb-20 pt-28 lg:pt-32">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-cyan-400/40 hover:text-white lg:text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Symposium Home
        </Link>

        <div className="flex flex-wrap items-center gap-2.5 text-xs lg:text-sm">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-4 py-1.5 text-[#40F0FF]">
            <Calendar className="h-4 w-4" />
            {SYMPOSIUM_INFO.dateDisplay}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-4 py-1.5 text-emerald-300">
            <Utensils className="h-4 w-4" />
            ₹200 · Lunch Provided
          </span>
        </div>
      </div>

      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        className="mb-10 text-center"
      >
        <h1 className="font-display text-3xl font-black text-white sm:text-4xl lg:text-5xl">
          DEXUS 2K26 REGISTRATION
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-300 lg:text-base">
          Individual participant portal for{' '}
          <span className="text-[#9AD8F5]">
            {DEPARTMENT_INFO.eligibleStreams.join(', ')}
          </span>{' '}
          students.
        </p>
      </motion.div>

      <div className="dexus-glass dexus-animated-border rounded-3xl p-4 sm:p-6 lg:p-8">
        <RegistrationForm preselectedEventId={preselectedEventId} />
      </div>

      <div className="dexus-glass mt-8 rounded-2xl p-6 text-xs text-slate-300 lg:text-sm">
        <p className="font-semibold text-white">Quick Checklist Before Attending:</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {[
            'Carry College ID Card & HOD Bonafide Certificate.',
            `Report before ${SYMPOSIUM_INFO.onSpotCutoff} on ${SYMPOSIUM_INFO.dateDisplay}.`,
            'Keep your UPI Transaction ID & pass ID DX26-XXXXXX handy.',
          ].map((tip) => (
            <div key={tip} className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#04D2FD]" />
              <span>{tip}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
