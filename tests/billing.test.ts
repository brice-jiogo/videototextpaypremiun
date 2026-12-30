import test from 'node:test';
import assert from 'node:assert/strict';
import { premiumStatusFromSubscription, subscriptionPeriodEnd } from '../api/_helpers.ts';

test('maps Stripe subscription states to account status', () => {
  assert.equal(premiumStatusFromSubscription({ status: 'trialing' }), 'PREMIUM_TRIAL');
  assert.equal(premiumStatusFromSubscription({ status: 'active' }), 'PREMIUM');
  assert.equal(premiumStatusFromSubscription({ status: 'active', cancel_at_period_end: true }), 'CANCELING');
  assert.equal(premiumStatusFromSubscription({ status: 'trialing', cancel_at_period_end: true }), 'CANCELING');
  assert.equal(premiumStatusFromSubscription({ status: 'past_due' }), 'PAST_DUE');
  assert.equal(premiumStatusFromSubscription({ status: 'canceled' }), 'FREE');
  assert.equal(premiumStatusFromSubscription(null), 'FREE');
});

test('reads the period end from both legacy and current Stripe API shapes', () => {
  assert.equal(subscriptionPeriodEnd({ current_period_end: 1_800_000_000 })?.getTime(), 1_800_000_000_000);
  assert.equal(subscriptionPeriodEnd({ items: { data: [{ current_period_end: 1_800_000_000 }] } })?.getTime(), 1_800_000_000_000);
  assert.equal(subscriptionPeriodEnd({}), null);
});
