import { Link } from 'react-router-dom';
import { Waves, ArrowRight, CheckCircle2 } from 'lucide-react';
import PublicNavbar from '../components/PublicNavbar';

export default function AboutPage() {
  return (
    <div className="min-h-screen goa-page-bg text-[#285B66] flex flex-col">
      <PublicNavbar />

      <main className="max-w-5xl w-full mx-auto px-4 sm:px-8 py-12 flex-1">
        <div className="rounded-[32px] bg-[#FFFCF5]/95 border border-[#285B66]/12 p-7 sm:p-12 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B8DCCB]/50 text-[#285B66] font-label text-xs font-bold px-3.5 py-1">
              <Waves className="w-3.5 h-3.5" />
              <span>About EquiBalance</span>
            </span>
            <h1 className="font-heading text-3xl sm:text-4xl font-bold leading-tight">
              Built like a travel journal. Engineered like a reliable ledger.
            </h1>
            <p className="text-sm sm:text-base text-[#285B66]/80 leading-relaxed">
              EquiBalance takes the awkwardness out of group money math—whether you are
              splitting a Goa beach trip, a weekend getaway, or shared apartment bills.
            </p>
            <div className="space-y-2 pt-2 text-sm font-medium text-[#285B66]">
              <p className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#3B8A6E]" />
                <span>Exact INR calculations with rounding reconciliation</span>
              </p>
              <p className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#3B8A6E]" />
                <span>Minimum-transfer Smart Settlement suggestions</span>
              </p>
              <p className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#3B8A6E]" />
                <span>Ready for Java 21 + Spring Boot + MySQL backend</span>
              </p>
            </div>
            <Link
              to="/register"
              className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-[#285B66] hover:bg-[#1e464f] text-[#FFFCF5] font-label text-sm font-bold px-6 py-3 transition"
            >
              <span>Start a Trip Group</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="md:col-span-5">
            <img
              src="https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=900&q=80"
              alt="Sunny Goa coast"
              className="w-full h-64 object-cover rounded-3xl border-4 border-[#F4E8D3] shadow-md"
            />
          </div>
        </div>
      </main>
    </div>
  );
}
