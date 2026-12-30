import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getStripe, verifyFirebaseIdToken, setCorsHeaders, getAdminFirestore, getAppUrl } from './_helpers.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setCorsHeaders(req, res, 'POST, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).send('Method not allowed');

  try {
    const user = await verifyFirebaseIdToken(req.headers.authorization as string | undefined);
    if (!user) return res.status(401).json({ error: 'Authentication required' });

    const userData = ((await getAdminFirestore().collection('users').doc(user.uid).get()).data() || {}) as any;
    const lastInvoiceUrl: string | null = userData.lastInvoiceUrl || userData.lastReceiptUrl || null;
    const customerId: string | undefined = userData.stripeCustomerId || undefined;

    if (!customerId) {
      if (lastInvoiceUrl) return res.json({ url: lastInvoiceUrl, fallback: true, message: 'Opening your last invoice.' });
      return res.status(400).json({ error: 'No payment found for this account yet.' });
    }

    try {
      const portal = await getStripe().billingPortal.sessions.create({ customer: customerId, return_url: `${getAppUrl()}/dashboard` });
      return res.json({ url: portal.url });
    } catch (portalError: any) {
      console.warn('Billing portal unavailable:', portalError?.message || portalError);
      if (lastInvoiceUrl) return res.json({ url: lastInvoiceUrl, fallback: true, message: 'Opening your last invoice.' });
      return res.status(500).json({ error: 'Billing portal is not available right now.' });
    }
  } catch (err: any) {
    console.error('create-portal-session failed', err?.message || err);
    res.status(500).json({ error: 'Could not open billing. Please try again.' });
  }
}
