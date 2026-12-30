import type { VercelRequest, VercelResponse } from '@vercel/node';
import Stripe from 'stripe';
import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import {
  buildPremiumStateFromCheckoutSession,
  getAdminFirestore,
  getStripe,
  premiumStatusFromSubscription,
  setCorsHeaders,
  subscriptionPeriodEnd,
  writePremiumState,
} from '../_helpers.js';

// Do not access req.body here: in @vercel/node req.body is a lazy getter, so leaving it untouched preserves the raw stream for Stripe signature verification.
async function readRawBody(req: VercelRequest): Promise<Buffer> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  return Buffer.concat(chunks);
}

const toTimestamp = (seconds?: number | null) => (seconds ? Timestamp.fromDate(new Date(seconds * 1000)) : null);

/** Finds the Firestore user for a Stripe customer, falling back to metadata uid or email. */
async function findUserRef(customerId: string, metadataUserId?: string | null, email?: string | null) {
  const users = getAdminFirestore().collection('users');
  if (metadataUserId) {
    const direct = await users.doc(metadataUserId).get();
    if (direct.exists) return direct.ref;
  }
  if (customerId) {
    const byCustomer = await users.where('stripeCustomerId', '==', customerId).limit(1).get();
    if (!byCustomer.empty) return byCustomer.docs[0].ref;
  }
  if (email) {
    const byEmail = await users.where('email', '==', email).limit(1).get();
    if (!byEmail.empty) return byEmail.docs[0].ref;
  }
  return null;
}

async function syncFromSubscription(subscription: Stripe.Subscription, extra: Record<string, unknown> = {}) {
  const ref = await findUserRef(String(subscription.customer), subscription.metadata?.userId);
  if (!ref) return;
  const premiumStatus = premiumStatusFromSubscription(subscription);
  const periodEnd = subscriptionPeriodEnd(subscription);
  const cancelling = premiumStatus === 'CANCELING';
  await ref.set(
    {
      premiumStatus,
      premiumEndDate: periodEnd,
      nextRenewalDate: cancelling || premiumStatus === 'FREE' ? null : periodEnd,
      subscriptionCancelAtPeriodEnd: Boolean(subscription.cancel_at_period_end),
      subscriptionCanceledAt: toTimestamp((subscription as any).canceled_at),
      stripeSubscriptionId: subscription.id,
      updatedAt: FieldValue.serverTimestamp(),
      ...extra,
    },
    { merge: true },
  );
}

function invoiceSubscriptionId(invoice: any): string | null {
  const value = invoice.subscription ?? invoice.parent?.subscription_details?.subscription;
  return value ? String(typeof value === 'string' ? value : value.id) : null;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setCorsHeaders(req, res, 'POST, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).send('Method not allowed');

  const signature = req.headers['stripe-signature'] as string | undefined;
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    console.error('STRIPE_WEBHOOK_SECRET not configured');
    return res.status(500).send('Webhook secret not configured');
  }

  const stripe = getStripe();
  let event: Stripe.Event;
  try {
    if (!signature) throw new Error('Missing stripe signature');
    event = stripe.webhooks.constructEvent(await readRawBody(req), signature, secret);
  } catch (err: any) {
    console.error('Webhook signature verification failed', err?.message || err);
    return res.status(400).send('Invalid webhook signature');
  }

  // Idempotency: atomically claim the event. A duplicate delivery stops here.
  const eventRef = getAdminFirestore().collection('stripeEvents').doc(event.id);
  try {
    await eventRef.create({ type: event.type, receivedAt: FieldValue.serverTimestamp() });
  } catch {
    return res.json({ received: true, duplicate: true });
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        let userId = session.client_reference_id || session.metadata?.userId || null;
        if (!userId) {
          const fallbackRef = await findUserRef(
            String(session.customer || ''),
            null,
            session.customer_details?.email || session.customer_email,
          );
          userId = fallbackRef?.id || null;
        }
        if (!userId) break;
        const state = await buildPremiumStateFromCheckoutSession(session.id);
        await writePremiumState(String(userId), state.updates, { ...state.payment, stripeEventId: event.id });
        break;
      }

      case 'invoice.paid':
      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as any;
        const ref = await findUserRef(
          String(invoice.customer || ''),
          invoice.parent?.subscription_details?.metadata?.userId,
          invoice.customer_email,
        );
        if (!ref) break;
        const payment = {
          lastPaymentDate: toTimestamp(invoice.created),
          lastPaymentAmount: invoice.amount_paid,
          lastPaymentCurrency: invoice.currency,
          lastInvoiceUrl: invoice.hosted_invoice_url || null,
          lastReceiptUrl: invoice.hosted_invoice_url || null,
        };
        const subscriptionId = invoiceSubscriptionId(invoice);
        if (subscriptionId) {
          await syncFromSubscription(await stripe.subscriptions.retrieve(subscriptionId), payment);
        } else {
          await ref.set({ ...payment, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
        }
        // First payments are already recorded by checkout.session.completed; only log renewals here.
        if (invoice.amount_paid > 0 && ['subscription_cycle', 'subscription_update', 'subscription_threshold'].includes(invoice.billing_reason)) {
          await ref.collection('payments').doc(String(invoice.id)).set(
            {
              type: 'invoice',
              amount: invoice.amount_paid,
              currency: invoice.currency,
              status: invoice.status,
              stripeInvoiceId: invoice.id,
              stripeEventId: event.id,
              invoiceUrl: invoice.hosted_invoice_url || null,
              createdAt: FieldValue.serverTimestamp(),
            },
            { merge: true },
          );
        }
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as any;
        const subscriptionId = invoiceSubscriptionId(invoice);
        if (subscriptionId) await syncFromSubscription(await stripe.subscriptions.retrieve(subscriptionId));
        break;
      }

      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        await syncFromSubscription(event.data.object as Stripe.Subscription);
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        const ref = await findUserRef(String(subscription.customer), subscription.metadata?.userId);
        if (!ref) break;
        await ref.set(
          {
            premiumStatus: 'FREE',
            premiumEndDate: null,
            nextRenewalDate: null,
            subscriptionCancelAtPeriodEnd: false,
            subscriptionCanceledAt: FieldValue.serverTimestamp(),
            stripeSubscriptionId: null,
            updatedAt: FieldValue.serverTimestamp(),
          },
          { merge: true },
        );
        break;
      }

      case 'charge.refunded': {
        const charge = event.data.object as Stripe.Charge;
        if (!charge.customer || !charge.refunded) break; // partial refunds keep access
        const ref = await findUserRef(String(charge.customer));
        if (!ref) break;
        await ref.set(
          { premiumStatus: 'FREE', premiumEndDate: null, nextRenewalDate: null, isLifetime: false, updatedAt: FieldValue.serverTimestamp() },
          { merge: true },
        );
        await ref.collection('payments').doc(String(charge.id)).set(
          { type: 'refund', amount: -charge.amount_refunded, currency: charge.currency, status: 'refunded', receiptUrl: charge.receipt_url || null, stripeChargeId: charge.id, stripeEventId: event.id, createdAt: FieldValue.serverTimestamp() },
          { merge: true },
        );
        break;
      }

      default:
        break;
    }

    await eventRef.set({ processedAt: FieldValue.serverTimestamp() }, { merge: true });
    res.json({ received: true });
  } catch (err: any) {
    console.error('Stripe webhook processing failed', event.type, err?.message || err);
    // Release the claim and answer 500 so Stripe retries instead of silently losing the event.
    await eventRef.delete().catch(() => undefined);
    res.status(500).json({ received: false });
  }
}
