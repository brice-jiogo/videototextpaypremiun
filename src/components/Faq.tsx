import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { TRIAL_DAYS } from '../lib/plans';

const QUESTIONS = [
  {
    q: 'How does PANKAKA mode reach my phone?',
    a: 'It is attached to your account. Sign in to the mobile app with the same email (or the same Google account) you used here and PANKAKA mode turns on automatically, usually within seconds.',
  },
  {
    q: `How does the ${TRIAL_DAYS}-day free trial work?`,
    a: `Monthly and Yearly plans start with ${TRIAL_DAYS} free days. A card is required at checkout so the plan continues smoothly, and you are only charged when the trial ends. Cancel before that and you pay nothing. The trial is offered once per account.`,
  },
  {
    q: 'Can I cancel anytime?',
    a: 'Yes. Open your dashboard and stop auto-renewal in one click. You keep PANKAKA mode until the end of the period you already paid for.',
  },
  {
    q: 'What does Lifetime include?',
    a: 'One payment, no renewal. PANKAKA mode stays active on your account for as long as the service exists, on web and mobile.',
  },
  {
    q: 'I created my account in the mobile app. Do I need a new one?',
    a: 'No. Accounts are shared. Sign in here with the same email and password, or with Google, and you will find your account.',
  },
  {
    q: 'Is my payment secure?',
    a: 'Payments are handled by Stripe. We never see or store your card number.',
  },
];

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#09090B]">
      {QUESTIONS.map((item, index) => {
        const isOpen = open === index;
        return (
          <div key={item.q}>
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`faq-panel-${index}`}
                onClick={() => setOpen(isOpen ? null : index)}
                className="flex w-full items-center justify-between gap-4 px-6 py-5 text-start text-base font-semibold text-white focus:outline-none focus-visible:bg-white/5"
              >
                <span>{item.q}</span>
                <ChevronDown className={`h-5 w-5 shrink-0 text-amber-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={`faq-panel-${index}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden"
                >
                  <p className="px-6 pb-5 text-sm leading-relaxed text-zinc-400">{item.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
