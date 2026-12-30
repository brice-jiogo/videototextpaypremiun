import type { VercelRequest, VercelResponse } from '@vercel/node';
import { FieldValue } from 'firebase-admin/firestore';
import { getStripe, verifyFirebaseIdToken, setCorsHeaders, getAdminFirestore, premiumStatusFromSubscription, subscriptionPeriodEnd } from './_helpers.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setCorsHeaders(req, res, 'POST, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).send('Method not allowed');

  try {
    const user = await verifyFirebaseIdToken(req.headers.authorization as string | undefined);
    if (!user) return res.status(401).json({ error: 'Authentication required' });

    const userRef = getAdminFirestore().collection('users').doc(user.uid);
    const userData = ((await userRef.get()).data() || {}) as any;

    if (userData.isLifetime || userData.subscriptionType === 'lifetime') {
      return res.status(400).json({ error: 'Lifetime access is a one-time purchase and has no recurring payment to stop.' });
    }
    if (!userData.stripeSubscriptionId) {
      return res.status(400).json({ error: 'No active subscription found for this account.' });
    }

    const stripe = getStripe();
    const subscription: any = await stripe.subscriptions.update(userData.stripeSubscriptionId, { cancel_at_period_end: true });
    const periodEnd = subscriptionPeriodEnd(subscription);

    await userRef.set(
      {
        premiumStatus: premiumStatusFromSubscription(subscription),
        subscriptionCancelAtPeriodEnd: true,
        subscriptionCanceledAt: FieldValue.serverTimestamp(),
        nextRenewalDate: null,
        premiumEndDate: periodEnd,
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );

    res.json({ success: true, cancelAt: periodEnd?.toISOString() ?? null });
  } catch (err: any) {
    console.error('cancel-subscription failed', err?.message || err);
    res.status(500).json({ error: 'Could not stop auto-renewal. Please try again.' });
  }
}
