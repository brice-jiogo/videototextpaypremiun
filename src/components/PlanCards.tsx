import { motion } from 'motion/react';
import { Check, Loader2, Lock, RefreshCw, Smartphone, Sparkles } from 'lucide-react';
import { PANKAKA_BENEFITS, PLANS, TRIAL_DAYS, type PlanId } from '../lib/plans';

interface PlanCardsProps {
  onSelect: (plan: PlanId) => void;
  loadingPlan?: string | null;
  /** Plan the signed-in user already owns (its button becomes disabled). */
  currentPlan?: string | null;
  /** False once the account has already used its free trial. */
  trialEligible?: boolean;
}

export default function PlanCards({ onSelect, loadingPlan = null, currentPlan = null, trialEligible = true }: PlanCardsProps) {
  return (
    <div>
      <div className="grid gap-6 md:grid-cols-3 max-w-6xl mx-auto items-stretch">
        {PLANS.map((plan, index) => {
          const isCurrent = currentPlan === plan.id;
          const isLoading = loadingPlan === plan.id;
          const isSubscription = plan.id !== 'lifetime';
          const cta = isCurrent
            ? 'Your current plan'
            : isSubscription && trialEligible
              ? `Start ${TRIAL_DAYS}-day free trial`
              : isSubscription
                ? 'Get PANKAKA mode'
                : 'Get lifetime access';

          return (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ delay: index * 0.08, duration: 0.5 }}
              whileHover={{ y: -6 }}
              className={`relative flex flex-col rounded-3xl p-8 ${
                plan.highlighted
                  ? 'md:-my-4 border border-amber-400/60 bg-gradient-to-b from-amber-500/15 via-[#14110a] to-[#0C0C0E] shadow-2xl shadow-amber-500/20'
                  : 'border border-white/10 bg-[#0C0C0E]'
              }`}
            >
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 flex items-center gap-1 rounded-full bg-amber-400 px-4 py-1 text-xs font-extrabold uppercase tracking-wide text-black">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  {plan.badge}
                </div>
              )}

              <h3 className="text-lg font-semibold text-zinc-300">{plan.name}</h3>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-5xl font-extrabold tracking-tight text-white">{plan.price}</span>
                <span className="text-zinc-500">{plan.cadence}</span>
              </div>
              <p className="mt-2 min-h-5 text-sm font-semibold text-amber-400">{plan.perMonth ?? '\u00A0'}</p>
              {plan.saving && (
                <p className="mt-1 inline-block self-start rounded-full bg-emerald-500/15 px-3 py-0.5 text-xs font-bold text-emerald-400">
                  {plan.saving}
                </p>
              )}
              <p className="mt-3 text-sm text-zinc-400">{plan.note}</p>

              <ul className="my-6 flex-1 space-y-3">
                {PANKAKA_BENEFITS.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-3 text-sm text-zinc-300">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => onSelect(plan.id)}
                disabled={isLoading || isCurrent}
                className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-sm font-bold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 disabled:cursor-not-allowed disabled:opacity-60 ${
                  plan.highlighted
                    ? 'bg-amber-400 text-black shadow-lg shadow-amber-500/30 hover:bg-amber-300'
                    : 'border border-white/10 bg-zinc-800 text-white hover:bg-zinc-700'
                }`}
              >
                {isLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                {isLoading ? 'Opening secure checkout…' : cta}
              </button>
              {isSubscription && trialEligible && !isCurrent && (
                <p className="mt-3 text-center text-xs text-zinc-500">Then {plan.price}{plan.cadence}. Cancel anytime before the trial ends.</p>
              )}
            </motion.div>
          );
        })}
      </div>

      <ul className="mx-auto mt-12 flex max-w-4xl flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-zinc-400">
        <li className="flex items-center gap-2"><Lock className="h-4 w-4 text-amber-400" aria-hidden="true" />Secure payment by Stripe</li>
        <li className="flex items-center gap-2"><RefreshCw className="h-4 w-4 text-amber-400" aria-hidden="true" />Cancel anytime from your dashboard</li>
        <li className="flex items-center gap-2"><Smartphone className="h-4 w-4 text-amber-400" aria-hidden="true" />Unlocked instantly on your phone</li>
      </ul>
    </div>
  );
}
