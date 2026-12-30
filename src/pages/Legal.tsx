import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { TRIAL_DAYS } from '../lib/plans';

export function Terms() {
  return (
    <div className="flex-1 bg-[#09090B] px-6 py-16 text-zinc-300">
      <div className="mx-auto max-w-3xl space-y-8">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-amber-400 hover:text-amber-300">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to home
        </Link>
        <div>
          <h1 className="text-3xl font-extrabold text-white md:text-4xl">Terms of Service</h1>
          <p className="mt-2 text-sm text-zinc-500">Last updated: {new Date().getFullYear()}</p>
        </div>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="text-lg font-bold text-white">1. Shared Account &amp; PANKAKA Mode</h2>
          <p>
            Your Video to Text account works across both this website and the Video to Text mobile application when you sign in with the same email address or Google account. Activating PANKAKA mode unlocks higher daily transcription limits (up to 10 hours per day), longer files (up to 3 hours per file), and an ad-free experience on your account.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="text-lg font-bold text-white">2. Plans, Free Trial &amp; Billing</h2>
          <p>
            We offer recurring subscriptions (Monthly and Yearly) as well as a one-time Lifetime access purchase. Eligible new subscribers receive a one-time {TRIAL_DAYS}-day free trial on Monthly or Yearly plans. A valid payment method is required at checkout via Stripe; unless you cancel before the trial ends, your selected subscription begins and is billed automatically at the end of the trial and at each subsequent billing period.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="text-lg font-bold text-white">3. Cancellation &amp; Refund Policy</h2>
          <p>
            You may stop automatic renewal at any time in one click from your Dashboard or the Stripe Customer Portal. When you cancel a recurring subscription, no future renewals are charged and your PANKAKA access remains active until the end of your current paid billing period (or trial period).
          </p>
          <p>
            Because digital access is delivered immediately upon activation, all payments (Monthly, Yearly, and Lifetime purchases) are final and non-refundable once charged, and no partial-period credits are issued, except where a refund is strictly required by applicable mandatory consumer protection law. To avoid being charged after a free trial, cancel at least before your trial end date shown in your Dashboard.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="text-lg font-bold text-white">4. Acceptable Use</h2>
          <p>
            Accounts are personal and may not be resold, shared publicly, or used for automated abuse. We reserve the right to suspend accounts involved in payment fraud, unauthorized redistribution, or unlawful content processing.
          </p>
        </section>
      </div>
    </div>
  );
}

export function Privacy() {
  return (
    <div className="flex-1 bg-[#09090B] px-6 py-16 text-zinc-300">
      <div className="mx-auto max-w-3xl space-y-8">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-amber-400 hover:text-amber-300">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to home
        </Link>
        <div>
          <h1 className="text-3xl font-extrabold text-white md:text-4xl">Privacy Policy</h1>
          <p className="mt-2 text-sm text-zinc-500">Last updated: {new Date().getFullYear()}</p>
        </div>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="text-lg font-bold text-white">1. Data We Collect</h2>
          <p>
            When you create an account or sign in (on the website or in the Video to Text mobile app), we store your authentication identifier (UID), email address, and account plan status in Google Firebase (Authentication and Cloud Firestore) so your PANKAKA access stays synchronized across your devices.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="text-lg font-bold text-white">2. Payment Processing</h2>
          <p>
            All payments are processed directly by Stripe (PCI-DSS Level 1 certified). We never receive or store your full credit card number or CVV on our servers; we only store Stripe customer, subscription, and invoice references needed to manage your access and billing history.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed">
          <h2 className="text-lg font-bold text-white">3. How We Use Your Data</h2>
          <p>
            We use your account and billing metadata strictly to authenticate you, synchronize your PANKAKA access with the mobile app, provide invoices/receipts, and prevent payment fraud. We do not sell your personal information to third parties.
          </p>
        </section>
      </div>
    </div>
  );
}
