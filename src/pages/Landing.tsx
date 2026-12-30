import { Link, Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Clock, FileAudio, Infinity as InfinityIcon, Languages, Smartphone, Sparkles, UserPlus, Zap, BadgeCheck, MonitorSmartphone } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { COMPARISON, TRIAL_DAYS, type PlanId } from '../lib/plans';
import PlanCards from '../components/PlanCards';
import Faq from '../components/Faq';
import HeroDemo from '../components/HeroDemo';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.55, ease: 'easeOut' as const } }),
};

const highlights = [
  { icon: Clock, value: '10 h', label: 'of transcription per day', detail: 'instead of 90 minutes in free mode' },
  { icon: FileAudio, value: '3 h', label: 'per single file', detail: 'instead of 30 minutes' },
  { icon: Sparkles, value: '0', label: 'ads, ever', detail: 'a clean, distraction-free app' },
  { icon: Languages, value: '30+', label: 'app languages', detail: 'built for a global audience' },
];

const steps = [
  { icon: UserPlus, title: 'Create your account', text: 'Use the same email or Google account as in the mobile app. It takes 20 seconds.' },
  { icon: Zap, title: 'Pick your plan', text: `Start with a ${TRIAL_DAYS}-day free trial. Pay securely with Stripe and cancel anytime.` },
  { icon: Smartphone, title: 'Open the app', text: 'PANKAKA mode switches on by itself on your phone. Nothing to restore, no code to enter.' },
];

export default function Landing() {
  const { user, isPremium, isLoading } = useAuth();
  const navigate = useNavigate();

  if (!isLoading && user && isPremium) return <Navigate to="/dashboard" replace />;

  const choosePlan = (plan: PlanId) => navigate(user ? `/pricing?plan=${plan}` : `/login?plan=${plan}`);

  return (
    <div className="flex flex-1 flex-col bg-[#09090B]">
      {/* Hero */}
      <section className="relative overflow-hidden px-6 pb-20 pt-16 md:pb-28 md:pt-24">
        <div aria-hidden="true" className="aurora pointer-events-none absolute inset-x-0 -top-40 mx-auto h-[620px] max-w-5xl rounded-full bg-gradient-to-r from-amber-500/25 via-orange-500/10 to-fuchsia-500/15 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">
          <div className="text-center lg:text-start">
            <motion.p initial="hidden" animate="visible" variants={fadeUp} className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
              <BadgeCheck className="h-4 w-4" aria-hidden="true" /> {TRIAL_DAYS}-day free trial · Cancel anytime
            </motion.p>
            <motion.h1 initial="hidden" animate="visible" custom={1} variants={fadeUp} className="text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Turn hours of video into text, <span className="bg-gradient-to-r from-amber-300 to-orange-500 bg-clip-text text-transparent">without limits.</span>
            </motion.h1>
            <motion.p initial="hidden" animate="visible" custom={2} variants={fadeUp} className="mx-auto mt-6 max-w-xl text-lg text-zinc-400 lg:mx-0">
              Unlock PANKAKA mode: 10 hours of transcription a day, files up to 3 hours and no ads. Buy it here once, and it works on the web and in your Video to Text mobile app.
            </motion.p>
            <motion.div initial="hidden" animate="visible" custom={3} variants={fadeUp} className="mt-9 flex flex-col items-center gap-4 sm:flex-row lg:justify-start justify-center">
              <a href="#plans" className="group inline-flex items-center gap-2 rounded-xl bg-amber-400 px-8 py-4 text-base font-bold text-black shadow-xl shadow-amber-500/30 transition-all hover:-translate-y-0.5 hover:bg-amber-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-200">
                Start my free trial <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1 rtl:rotate-180" aria-hidden="true" />
              </a>
              {!user && (
                <Link to="/login" className="rounded-xl border border-white/15 px-8 py-4 text-base font-semibold text-white transition-colors hover:bg-white/5">
                  I already have an account
                </Link>
              )}
            </motion.div>
            <motion.p initial="hidden" animate="visible" custom={4} variants={fadeUp} className="mt-5 text-sm text-zinc-500">
              From $5.83 / month on the yearly plan · Secure payment by Stripe
            </motion.p>
          </div>
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2, duration: 0.7 }}>
            <HeroDemo />
          </motion.div>
        </div>
      </section>

      {/* Numbers */}
      <section className="border-y border-white/5 bg-[#0C0C0E] px-6 py-16">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 lg:grid-cols-4">
          {highlights.map((item, i) => (
            <motion.div key={item.label} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i} className="text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-400/10">
                <item.icon className="h-6 w-6 text-amber-400" aria-hidden="true" />
              </div>
              <p className="text-4xl font-extrabold text-white">{item.value}</p>
              <p className="mt-1 text-sm font-semibold text-zinc-200">{item.label}</p>
              <p className="mt-1 text-xs text-zinc-500">{item.detail}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="px-6 py-24">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center text-3xl font-extrabold text-white md:text-4xl">One account. Web and phone in sync.</h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-zinc-400">Your purchase is attached to your account, not to a device.</p>
          <ol className="mt-14 grid gap-6 md:grid-cols-3">
            {steps.map((step, i) => (
              <motion.li key={step.title} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i} className="relative rounded-2xl border border-white/10 bg-[#0C0C0E] p-7">
                <span className="absolute -top-3 start-6 rounded-full bg-amber-400 px-3 py-0.5 text-xs font-extrabold text-black">Step {i + 1}</span>
                <step.icon className="mb-4 h-7 w-7 text-amber-400" aria-hidden="true" />
                <h3 className="text-lg font-bold text-white">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">{step.text}</p>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>

      {/* Comparison */}
      <section className="border-t border-white/5 bg-[#0C0C0E] px-6 py-24">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-center text-3xl font-extrabold text-white md:text-4xl">Free is great. PANKAKA is unlimited-feeling.</h2>
          <div className="mt-12 overflow-hidden rounded-2xl border border-white/10">
            <table className="w-full text-start text-sm">
              <caption className="sr-only">Free mode compared with PANKAKA mode</caption>
              <thead className="bg-white/5 text-xs uppercase tracking-wider text-zinc-400">
                <tr>
                  <th scope="col" className="px-4 py-3 text-start font-semibold">What you get</th>
                  <th scope="col" className="px-4 py-3 text-start font-semibold">Free</th>
                  <th scope="col" className="px-4 py-3 text-start font-semibold text-amber-400">PANKAKA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {COMPARISON.map((row) => (
                  <tr key={row.label}>
                    <th scope="row" className="px-4 py-4 text-start font-medium text-zinc-200">{row.label}</th>
                    <td className="px-4 py-4 text-zinc-400">{row.free}</td>
                    <td className="px-4 py-4 font-semibold text-white">{row.pankaka}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Plans */}
      <section id="plans" className="scroll-mt-20 px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-center text-3xl font-extrabold text-white md:text-4xl">Pick the plan that fits you</h2>
          <p className="mx-auto mb-14 mt-3 max-w-2xl text-center text-zinc-400">
            Every plan includes the full PANKAKA mode. Most people choose Yearly: it costs less than 6 dollars a month.
          </p>
          <PlanCards onSelect={choosePlan} />
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-white/5 bg-[#0C0C0E] px-6 py-24">
        <div className="mx-auto max-w-3xl">
          <h2 className="mb-10 text-center text-3xl font-extrabold text-white md:text-4xl">Questions, answered</h2>
          <Faq />
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative overflow-hidden px-6 py-24 text-center">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto h-72 max-w-3xl rounded-full bg-amber-500/15 blur-3xl" />
        <div className="relative mx-auto max-w-2xl">
          <MonitorSmartphone className="mx-auto mb-5 h-10 w-10 text-amber-400" aria-hidden="true" />
          <h2 className="text-3xl font-extrabold text-white md:text-4xl">Ready to transcribe without limits?</h2>
          <p className="mt-4 text-lg text-zinc-400">Start your {TRIAL_DAYS}-day free trial. Your phone unlocks the moment you sign in.</p>
          <a href="#plans" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-amber-400 px-9 py-4 text-base font-bold text-black shadow-xl shadow-amber-500/30 transition-all hover:-translate-y-0.5 hover:bg-amber-300">
            Choose my plan <InfinityIcon className="h-5 w-5" aria-hidden="true" />
          </a>
        </div>
      </section>

      <footer className="border-t border-white/5 px-6 py-8 pb-24 text-center text-xs text-zinc-500 md:pb-8">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 sm:flex-row">
          <p>© {new Date().getFullYear()} Video to Text · Payments are processed securely by Stripe.</p>
          <div className="flex items-center gap-6">
            <Link to="/terms" className="hover:text-zinc-300 transition-colors">Terms &amp; Refund Policy</Link>
            <Link to="/privacy" className="hover:text-zinc-300 transition-colors">Privacy Policy</Link>
          </div>
        </div>
      </footer>

      {/* Sticky mobile call to action */}
      {!isPremium && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#0C0C0E]/95 p-3 backdrop-blur md:hidden">
          <a href="#plans" className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 py-3.5 text-sm font-bold text-black">
            Start {TRIAL_DAYS}-day free trial <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          </a>
        </div>
      )}
    </div>
  );
}
