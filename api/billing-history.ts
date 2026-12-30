import type { VercelRequest, VercelResponse } from '@vercel/node';
import { verifyFirebaseIdToken, setCorsHeaders, getAdminFirestore } from './_helpers.js';

const iso = (value: any): string | null => {
  if (!value) return null;
  if (typeof value.toDate === 'function') return value.toDate().toISOString();
  return String(value);
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setCorsHeaders(req, res, 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET') return res.status(405).send('Method not allowed');

  try {
    const user = await verifyFirebaseIdToken(req.headers.authorization as string | undefined);
    if (!user) return res.status(401).json({ error: 'Authentication required' });

    const snapshot = await getAdminFirestore()
      .collection('users')
      .doc(user.uid)
      .collection('payments')
      .orderBy('createdAt', 'desc')
      .limit(25)
      .get();

    const payments = snapshot.docs.map((doc) => {
      const data = doc.data();
      return { id: doc.id, ...data, createdAt: iso(data.createdAt), date: iso(data.date || data.createdAt) };
    });
    res.json({ payments });
  } catch (err: any) {
    console.error('billing-history failed', err?.message || err);
    res.status(500).json({ error: 'Could not load billing history.' });
  }
}
