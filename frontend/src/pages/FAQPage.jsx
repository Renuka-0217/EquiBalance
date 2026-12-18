import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import PublicNavbar from '../components/PublicNavbar';

const FAQS = [
  {
    q: 'How does Smart Settlement calculate who owes whom?',
    a: 'It computes each member’s exact net balance (total paid minus total share), matches debtors to creditors, and suggests the minimum practical number of transfers.',
  },
  {
    q: 'What happens when ₹2,000 is split equally among 3 members?',
    a: 'Shares are calculated in exact paise (₹666.67, ₹666.67, ₹666.66) so the total always reconciles to exactly ₹2,000.00.',
  },
  {
    q: 'Can I split bills unevenly with custom amounts?',
    a: 'Yes! Switch to Custom Split inside Add Expense and enter individual rupee shares. EquiBalance validates that custom shares equal the total expense before saving.',
  },
  {
    q: 'How do duplicate settlement protections work?',
    a: 'Once a transfer is marked as Completed, its status locks so it cannot be accidentally recorded twice, and group balances recalculate immediately.',
  },
];

export default function FAQPage() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="min-h-screen goa-page-bg text-[#285B66] flex flex-col">
      <PublicNavbar />

      <main className="max-w-3xl w-full mx-auto px-4 sm:px-8 py-12 flex-1">
        <div className="text-center mb-8">
          <h1 className="font-heading text-3xl sm:text-4xl font-bold">
            Frequently Asked Questions
          </h1>
          <p className="mt-2 text-sm text-[#285B66]/75">
            Quick answers on splitting, rounding, and Smart Settlement.
          </p>
        </div>

        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className="rounded-2xl bg-[#FFFCF5]/95 border border-[#285B66]/12 overflow-hidden shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left font-heading font-bold text-base text-[#285B66] cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 pt-1 text-sm text-[#285B66]/80 leading-relaxed border-t border-[#F4E8D3]">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
