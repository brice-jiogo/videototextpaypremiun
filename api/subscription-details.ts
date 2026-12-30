import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getStripe, verifyFirebaseIdToken, setCorsHeaders, getAdminFirestore, subscriptionPeriodEnd, subscriptionPeriodStart } from './_helpers.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setCorsHeaders(req, res, 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET') return res.status(405).send('Method not allowed');

  try {
    const user = await verifyFirebaseIdToken(req.headers.authorization as string | undefined);
    if (!user) return res.status(401).json({ error: 'Authentication required' });

    const userData = ((await getAdminFirestore().collection('users').doc(user.uid).get()).data() || {}) as any;

    if (userData.isLifetime || userData.subscriptionType === 'lifetime') {
      return res.json({
        subscription: { status: 'active', plan: { name: 'PANKAKA Lifetime', amount: userData.lastPaymentAmount ?? 12999, currency: userData.lastPaymentCurrency || 'usd' }, autoRenewal: false, isLifetime: true },
      });
    }
    if (!userData.stripeSubscriptionId) return res.json({ subscription: null });

    const sub: any = await getStripe().subscriptions.retrieve(userData.stripeSubscriptionId);
    const item = sub.items?.data?.[0];
    const periodEnd = subscriptionPeriodEnd(sub);
    const daysUntilNextBilling = periodEnd ? Math.max(0, Math.ceil((periodEnd.getTime() - Date.now()) / 86_400_000)) : null;

    res.json({
      subscription: {
        id: sub.id,
        status: sub.status,
        plan: { interval: item?.plan?.interval, name: item?.plan?.nickname, amount: item?.price?.unit_amount, currency: item?.price?.currency },
        currentPeriodStart: subscriptionPeriodStart(sub),
        currentPeriodEnd: periodEnd,
        nextBillingDate: periodEnd,
        daysUntilNextBilling,
        cancelAtPeriodEnd: sub.cancel_at_period_end,
        trialEnd: sub.trial_end ? new Date(sub.trial_end * 1000) : null,
        autoRenewal: !sub.cancel_at_period_end,
      },
    });
  } catch (err: any) {
    console.error('subscription-details failed', err?.message || err);
    res.status(500).json({ error: 'Could not load subscription details.' });
  }
}
