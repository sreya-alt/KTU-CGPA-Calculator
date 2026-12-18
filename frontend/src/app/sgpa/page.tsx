
"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

function SGPAContent() {
  const searchParams = useSearchParams();
  const semester = searchParams.get("semester");

  const isValidSemester =
    semester !== null && /^[1-8]$/.test(semester);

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

          {isValidSemester ? (
            <>
              <p className="mt-4 text-lg font-semibold text-blue-900">
                Selected Semester: Semester {semester}
              </p>

              <p className="mt-2 text-slate-600">
                Subject grades and credits will be entered here.
              </p>
            </>
          ) : (
            <p className="mt-4 text-red-600">
              Please return to the dashboard and select a valid semester.
            </p>
          )}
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

export default function SGPAPage() {
  return (
    <Suspense fallback={<p>Loading semester details...</p>}>
      <SGPAContent />
    </Suspense>
  );
}
