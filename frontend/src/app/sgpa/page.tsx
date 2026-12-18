
"use client";

import Link from "next/link";
import { Suspense, useState, useRef } from "react";
import { useSearchParams } from "next/navigation";
import ResultCard from "../../components/ResultCard";
import SubjectInputForm from "../../components/SubjectInputForm";
import type { Subject } from "../../components/SubjectInputForm";

function SGPAContent() {
  const searchParams = useSearchParams();
  const semester = searchParams.get("semester");

  return <SGPAForm key={semester} semester={semester} />;
}

function SGPAForm({ semester }: { semester: string | null }) {
  const isValidSemester =
    semester !== null && /^[1-8]$/.test(semester);

  const [subjects, setSubjects] = useState<Subject[]>([
    {
      id: 1,
      name: "",
      credits: "",
      grade: "",
      isCreditCourse: true,
    },
  ]);

  const nextId = useRef(2);

  // Add a new subject
  function addSubject() {
    const newSubject: Subject = {
      id: nextId.current++,
      name: "",
      credits: "",
      grade: "",
      isCreditCourse: true,
    };

    setSubjects((previous) => [...previous, newSubject]);
  }

  // Update subject details
  function updateSubject(updatedSubject: Subject) {
    setSubjects((previous) =>
      previous.map((subject) =>
        subject.id === updatedSubject.id
          ? updatedSubject
          : subject
      )
    );
  }

  // Remove a subject
  function removeSubject(id: number) {
    setSubjects((previous) =>
      previous.length > 1
        ? previous.filter((subject) => subject.id !== id)
        : previous
    );
  }

  // Calculate total credits
  const totalCredits = subjects.reduce((total, subject) => {
    const credits = Number(subject.credits);

    return subject.isCreditCourse &&
      Number.isFinite(credits) &&
      credits > 0
      ? total + credits
      : total;
  }, 0);

  return (
    <main className="min-h-screen bg-slate-100 p-4 sm:p-6">
      <div className="mx-auto max-w-5xl">

        {/* Dashboard Navigation */}
        <Link
          href="/"
          className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-900 hover:underline"
        >
          ← Back to Dashboard
        </Link>

        {/* Header */}
        <header className="rounded-2xl bg-gradient-to-r from-blue-950 to-blue-700 p-6 text-white shadow-md sm:p-8">

          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <svg
              width="40"
              height="40"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m2 10 10-5 10 5-10 5-10-5Z" />
              <path d="M6 12v5c3 3 9 3 12 0v-5" />
              <path d="M22 10v6" />
            </svg>

            <span className="rounded-full bg-white/15 px-4 py-2 text-xs font-medium">
              KTU 2019 Scheme
            </span>
          </div>

          <h1 className="text-3xl font-bold sm:text-4xl">
            SGPA Calculator
          </h1>

          <p className="mt-3 text-blue-100">
            Calculate and track your semester performance.
          </p>
        </header>

        {isValidSemester ? (
          <div className="mt-6 space-y-6">

            {/* Semester Details */}
            <section className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

              <div className="rounded-xl bg-blue-100 p-4 text-xl font-bold text-blue-900">
                S{semester}
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  Selected Semester
                </p>

                <h2 className="text-xl font-bold text-blue-900">
                  Semester {semester}
                </h2>
              </div>
            </section>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="text-sm font-medium text-slate-500">
                  Total Subjects
                </h2>

                <p className="mt-2 text-3xl font-bold text-blue-900">
                  {subjects.length}
                </p>

                <p className="mt-2 text-xs text-slate-500">
                  Subject rows added
                </p>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="text-sm font-medium text-slate-500">
                  Total Credits
                </h2>

                <p className="mt-2 text-3xl font-bold text-blue-900">
                  {totalCredits}
                </p>

                <p className="mt-2 text-xs text-slate-500">
                  Credits entered
                </p>
              </section>

            </div>

            {/* Subject Details */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <h2 className="text-xl font-bold text-slate-800">
                Subject Details
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Enter your subject grades and credits.
              </p>

              {/* Dynamic Subject Input Forms */}
              <div className="mt-5 space-y-4">

                {subjects.map((subject, index) => (
                  <SubjectInputForm
                    key={subject.id}
                    subject={subject}
                    index={index}
                    onChange={updateSubject}
                    onRemove={() => removeSubject(subject.id)}
                    canRemove={subjects.length > 1}
                  />
                ))}

                {/* Add Subject Button */}
                <button
                  type="button"
                  onClick={addSubject}
                  className="w-full rounded-xl border-2 border-dashed border-blue-300 bg-blue-50 px-4 py-3 font-semibold text-blue-900 transition hover:bg-blue-100"
                >
                  + Add Subject
                </button>

              </div>
            </section>

            {/* SGPA Result */}
            <ResultCard
              type="SGPA"
              value={null}
              semester={semester}
            />

          </div>
        ) : (
          <section
            role="alert"
            className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6"
          >
            <h2 className="font-bold text-red-700">
              Invalid Semester
            </h2>

            <p className="mt-2 text-sm text-red-600">
              Please return to the dashboard and select a valid
              semester between 1 and 8.
            </p>
          </section>
        )}

        {/* Footer */}
        <footer className="mt-8 pb-4 text-center text-xs text-slate-500">
          KTU CGPA Calculator | B.Tech 2019 Scheme
        </footer>

      </div>
    </main>
  );
}

export default function SGPAPage() {
  return (
    <Suspense
      fallback={
        <p className="p-6 text-center">
          Loading semester details...
        </p>
      }
    >
      <SGPAContent />
    </Suspense>
  );
}

