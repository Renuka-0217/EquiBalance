import { Link } from 'react-router-dom';
import { Compass, ArrowLeft } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full rounded-3xl bg-[#F5EFE6]/85 border border-[#E8E0D4] p-8 text-center">
        <div className="w-12 h-12 rounded-2xl bg-[#FBF1DC] border border-[#EAD4A5] flex items-center justify-center mx-auto mb-4">
          <Compass className="w-6 h-6 text-[#D49A3A]" />
        </div>

        <h1 className="font-editorial text-3xl text-[#2B2826] mb-2">Page not found</h1>
        <p className="text-sm text-[#6E675F] leading-relaxed mb-6">
          That route does not exist in <strong>EquiBalance : Automated Balance Computation and Expense Allocation System</strong>.
        </p>

        <Link
          to="/spaces"
          className="inline-flex items-center gap-2 rounded-2xl bg-[#4A7C59] hover:bg-[#3D684A] text-[#FDFBF7] font-semibold text-sm px-5 py-3 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Shared Spaces</span>
        </Link>
      </div>
    </div>
  );
}
