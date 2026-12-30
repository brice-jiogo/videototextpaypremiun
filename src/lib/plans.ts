export type PlanId = 'monthly' | 'yearly' | 'lifetime';

export interface PlanInfo {
  id: PlanId;
  name: string;
  price: string;
  cadence: string;
  /** Equivalent monthly price shown to anchor the value of the annual plan. */
  perMonth?: string;
  badge?: string;
  saving?: string;
  note: string;
  highlighted?: boolean;
}

export const TRIAL_DAYS = 7;

export const PLANS: PlanInfo[] = [
  { id: 'monthly', name: 'Monthly', price: '$9.99', cadence: '/month', note: 'Flexible. Stop anytime.' },
  {
    id: 'yearly',
    name: 'Yearly',
    price: '$69.99',
    cadence: '/year',
    perMonth: 'Just $5.83 / month',
    badge: 'Best value',
    saving: 'Save 42% vs monthly',
    note: 'Our most chosen plan.',
    highlighted: true,
  },
  { id: 'lifetime', name: 'Lifetime', price: '$129.99', cadence: ' once', perMonth: 'Pay once, never again', note: 'One payment. PANKAKA forever.' },
];

/** What PANKAKA mode really changes in the app (mirrors the limits enforced by the mobile app). */
export const COMPARISON: { label: string; free: string; pankaka: string }[] = [
  { label: 'Transcription per day', free: '90 minutes', pankaka: '10 hours' },
  { label: 'Longest single file', free: '30 minutes', pankaka: '3 hours' },
  { label: 'Advertising', free: 'Ads between tasks', pankaka: 'No ads at all' },
  { label: 'Works on web and mobile', free: 'Yes', pankaka: 'Yes, one account' },
];

export const PANKAKA_BENEFITS = [
  'Up to 10 hours of transcription every day',
  'Files up to 3 hours long',
  'No ads, ever',
  'Unlocked on the web and in the mobile app',
];
