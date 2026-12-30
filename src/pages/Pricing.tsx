import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import { formatDate } from '../lib/utils';
import { COMPARISON, PLANS, type PlanId } from '../lib/plans';
import PlanCards from '../components/PlanCards';
import { showToast } from '../components/Toast';

const isPlanId = (value: string | null): value is PlanId => PLANS.some((plan) => plan.id === value);

export default function Pricing() {
  const { user, userData, isPremium, daysRemaining, isLoading } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const autoStarted = useRef(false);

  const premiumStatus = userData?.premiumStatus || 'FREE';
  const trialEligible = !userData?.stripeSubscriptionId && !userData?.premiumStartDate;

  const startCheckout = async (planId: PlanId) => {
    if (!user) {
      navigate(`/login?plan=${planId}`);
      return;
    }
    if (isPremium) {
      showToast('PANKAKA mode is already active. Manage it from your dashboard.', 'info');
      navigate('/dashboard');
      return;
    }

    setLoadingPlan(planId);
    try {
      const token = await user.getIdToken(true);
      const res = await apiFetch('/api/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ planId }),
      });
      const url = res.json?.url;
      if (!res.ok || !url) throw new Error(res.json?.error || 'Could not start checkout. Please try again.');
      // Same-tab redirect: no popup blocker, and the buyer comes straight back to the dashboard.
      window.location.assign(url);
    } catch (err: any) {
      console.error(err);
      showToast(err.message || 'Could not start checkout. Please try again.', 'error');
      setLoadingPlan(null);
    }
  };

  // Resume the purchase a visitor started before signing in.
  useEffect(() => {
    const requested = searchParams.get('plan');
    if (autoStarted.current || isLoading || !user || !isPlanId(requested)) return;
    autoStarted.current = true;
    setSearchParams({}, { replace: true });
    void startCheckout(requested);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoading, user, searchParams]);

  useEffect(() => {
    if (searchParams.get('canceled')) {
      showToast('Checkout canceled. Your plan is waiting whenever you are ready.', 'info');
    }
  }, [searchParams]);

  return (
    <div className="relative flex-1 overflow-hidden bg-[#09090B] py-20 md:py-28">
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 h-[480px] w-[900px] -translate-x-1/2 rounded-full bg-amber-500/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-6">
        <div className="mx-auto mb-16 max-w-3xl text-center">
          <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="text-4xl font-extrabold tracking-tight text-white md:text-5xl">
            Choose your <span className="text-amber-400">PANKAKA</span> plan
          </motion.h1>
          <p className="mt-4 text-lg text-zinc-400">
            More hours, longer files, zero ads. Buy once on the web and it unlocks on your phone as soon as you sign in with the same email.
          </p>

          {isPremium && (
            <div className="mt-8 inline-flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-6 py-3">
              <Zap className="h-5 w-5 text-emerald-400" aria-hidden="true" />
              <div className="text-left">
                <p className="font-semibold text-emerald-400">
                  {premiumStatus === 'CANCELING' ? 'PANKAKA active until the end of the period' : 'PANKAKA mode is active'}
                </p>
                <p className="text-sm text-emerald-300/80">
                  {userData?.isLifetime ? 'Lifetime access' : `${daysRemaining} days remaining · ${formatDate(userData?.nextRenewalDate || userData?.premiumEndDate)}`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="flex items-center gap-1 rounded-lg bg-emerald-500/20 px-3 py-1.5 text-sm font-semibold text-emerald-300 hover:bg-emerald-500/30"
              >
                Dashboard <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
          {premiumStatus === 'PAST_DUE' && (
            <p className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              Your last payment failed. Update your card from the dashboard to restore PANKAKA mode.
            </p>
          )}
        </div>

        <PlanCards onSelect={startCheckout} loadingPlan={loadingPlan} currentPlan={isPremium ? userData?.subscriptionType : null} trialEligible={trialEligible} />

        <div className="mx-auto mt-24 max-w-3xl overflow-hidden rounded-2xl border border-white/10">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Free mode compared with PANKAKA mode</caption>
            <thead className="bg-white/5 text-xs uppercase tracking-wider text-zinc-400">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">What you get</th>
                <th scope="col" className="px-4 py-3 font-semibold">Free</th>
                <th scope="col" className="px-4 py-3 font-semibold text-amber-400">PANKAKA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {COMPARISON.map((row) => (
                <tr key={row.label}>
                  <th scope="row" className="px-4 py-3 font-medium text-zinc-200">{row.label}</th>
                  <td className="px-4 py-3 text-zinc-400">{row.free}</td>
                  <td className="px-4 py-3 font-semibold text-white">{row.pankaka}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
