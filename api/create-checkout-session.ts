import type { VercelRequest, VercelResponse } from '@vercel/node';
import { FieldValue } from 'firebase-admin/firestore';
import { getStripe, verifyFirebaseIdToken, PLAN_CONFIG, getAppUrl, setCorsHeaders, getAdminFirestore, TRIAL_DAYS } from './_helpers.js';

const ACTIVE_STATUSES = new Set(['PREMIUM', 'PREMIUM_TRIAL', 'CANCELING']);

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setCorsHeaders(req, res, 'POST, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).send('Method not allowed');

  try {
    const user = await verifyFirebaseIdToken(req.headers.authorization as string | undefined);
    if (!user) return res.status(401).json({ error: 'Authentication required' });

    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const planId = String(body.planId || 'monthly') as keyof typeof PLAN_CONFIG;
    const plan = PLAN_CONFIG[planId];
    if (!plan) return res.status(400).json({ error: 'Unknown plan' });

    const stripe = getStripe();
    const userRef = getAdminFirestore().collection('users').doc(user.uid);
    const userData = ((await userRef.get()).data() || {}) as any;

    // Never sell twice to someone who is already covered.
    const stillActive =
      ACTIVE_STATUSES.has(userData.premiumStatus) &&
      (userData.isLifetime || !userData.premiumEndDate || userData.premiumEndDate.toDate?.() > new Date());
    if (stillActive) {
      return res.status(409).json({ error: 'Your PANKAKA mode is already active. Manage it from your dashboard.' });
    }

    // Reuse the Stripe customer so every payment stays attached to the same account.
    let customerId: string | undefined = userData.stripeCustomerId || undefined;
    if (!customerId) {
      const customer = await stripe.customers.create({ email: user.email, metadata: { userId: user.uid } });
      customerId = customer.id;
      await userRef.set({ stripeCustomerId: customerId, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
    }

    const appUrl = getAppUrl();
    const priceData: any = {
      currency: 'usd',
      product_data: {
        name: plan.name,
        description:
          planId === 'lifetime'
            ? 'One-time payment. PANKAKA mode forever, on the web and in the mobile app.'
            : `PANKAKA mode, billed every ${plan.interval}. Works on the web and in the mobile app.`,
      },
      unit_amount: plan.amount,
    };
    if (plan.interval) priceData.recurring = { interval: plan.interval };

    const sessionParams: any = {
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [{ price_data: priceData, quantity: 1 }],
      mode: planId === 'lifetime' ? 'payment' : 'subscription',
      success_url: `${appUrl}/dashboard?success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/pricing?canceled=true`,
      client_reference_id: user.uid,
      metadata: { userId: user.uid, planId },
      allow_promotion_codes: true,
    };

    if (plan.interval) {
      // One free trial per account: only offered when no subscription was ever started.
      const eligibleForTrial = !userData.stripeSubscriptionId && !userData.premiumStartDate;
      sessionParams.subscription_data = {
        metadata: { userId: user.uid, planId },
        ...(eligibleForTrial ? { trial_period_days: TRIAL_DAYS } : {}),
      };
    } else {
      sessionParams.invoice_creation = { enabled: true };
    }

    const session = await stripe.checkout.sessions.create(sessionParams);
    res.json({ url: session.url, id: session.id });
  } catch (err: any) {
    console.error('create-checkout-session failed', err?.message || err);
    res.status(500).json({ error: 'Could not start checkout. Please try again.' });
  }
}
