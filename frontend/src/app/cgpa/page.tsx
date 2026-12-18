
import Link from "next/link";

export default function CGPAPage() {
  return (
    <main className="min-h-screen bg-slate-100 p-6">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <header className="rounded-xl bg-blue-900 p-8 text-white">
          <h1 className="text-3xl font-bold">
            CGPA Calculator
          </h1>
          <p className="mt-2 text-blue-100">
            Calculate your cumulative grade point average.
          </p>
        </header>

        {/* Semester Results */}
        <section className="mt-6 rounded-xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-800">
            Semester Results
          </h2>
          <p className="mt-2 text-slate-600">
            Semester SGPA and credits will be entered here.
          </p>
        </section>

        {/* Back Navigation */}
        <Link
          href="/"
          className="mt-6 inline-block rounded-lg bg-blue-900 px-5 py-3 text-white hover:bg-blue-800"
        >
          Back to Dashboard
        </Link>

      </div>
    </main>
  );
}
