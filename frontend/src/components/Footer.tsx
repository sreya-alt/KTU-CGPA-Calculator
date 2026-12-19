
import { GraduationCap } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white px-6 py-8">
      <div className="mx-auto max-w-7xl text-center">

        <div className="flex items-center justify-center gap-2 text-blue-900">
          <GraduationCap size={24} />

          <span className="font-bold">
            KTU Scholar
          </span>
        </div>

        <p className="mt-3 text-sm text-slate-500">
          Helping students understand their academic performance.
        </p>

        <p className="mt-4 text-xs text-slate-400">
          KTU CGPA Calculator | Student Project
        </p>

      </div>
    </footer>
  );
}
