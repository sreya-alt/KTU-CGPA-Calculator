
import Link from "next/link";

export default function SGPAPage() {
  return (
    <main className="min-h-screen bg-slate-100 p-6">
      <div className="mx-auto max-w-5xl">

        <header className="rounded-xl bg-blue-900 p-8 text-white">
          <h1 className="text-3xl font-bold">
            SGPA Calculator
          </h1>
          <p className="mt-2 text-blue-100">
            Calculate your semester grade point average.
          </p>
        </header>

        <section className="mt-6 rounded-xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-800">
            Semester Details
          </h2>
          <p className="mt-2 text-slate-600">
            Subject grades and credits will be entered here.
          </p>
        </section>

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
