
"use client";

import Link from "next/link";
import { useRef, useState } from "react";

type SemesterEntry = {
  id: number;
  semester: number;
  sgpa: string;
  credits: string;
};

type SemesterResult = {
  semester: number;
  sgpa: number;
  credits: number;
  cgpa: number;
};

const semesterOptions = [1, 2, 3, 4, 5, 6, 7, 8];

export default function CGPAPage() {
  const nextId = useRef(2);

  const [semesters, setSemesters] = useState<SemesterEntry[]>([
    { id: 1, semester: 1, sgpa: "", credits: "" },
  ]);

  const [cgpa, setCgpa] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [totalCredits, setTotalCredits] = useState(0);

  const [semesterResults, setSemesterResults] = useState<
    SemesterResult[]
  >([]);

  // Clear outdated results
  const resetResult = () => {
    setCgpa(null);
    setError("");
    setTotalCredits(0);
    setSemesterResults([]);
  };

  // Add a new semester
  const addSemester = () => {
    const nextSemester = semesterOptions.find(
      (semester) =>
        !semesters.some((entry) => entry.semester === semester)
    );

    if (nextSemester === undefined) {
      return;
    }

    resetResult();

    const id = nextId.current++;

    setSemesters((currentSemesters) => [
      ...currentSemesters,
      {
        id,
        semester: nextSemester,
        sgpa: "",
        credits: "",
      },
    ]);
  };

  // Remove a semester
  const removeSemester = (id: number) => {
    if (semesters.length === 1) {
      return;
    }

    resetResult();

    setSemesters((currentSemesters) =>
      currentSemesters.filter((entry) => entry.id !== id)
    );
  };

  // Update semester details
  const updateSemester = <
    Field extends "semester" | "sgpa" | "credits"
  >(
    id: number,
    field: Field,
    value: SemesterEntry[Field]
  ) => {
    resetResult();

    setSemesters((currentSemesters) =>
      currentSemesters.map((entry) =>
        entry.id === id
          ? { ...entry, [field]: value }
          : entry
      )
    );
  };

  // Calculate cumulative CGPA
  const calculateCGPA = () => {
    resetResult();

    let accumulatedCredits = 0;
    let totalWeightedPoints = 0;

    const results: SemesterResult[] = [];

    const sortedSemesters = [...semesters].sort(
      (a, b) => a.semester - b.semester
    );

    for (const entry of sortedSemesters) {
      const sgpa = Number(entry.sgpa);
      const credits = Number(entry.credits);

      // Validate SGPA
      if (
        entry.sgpa.trim() === "" ||
        !Number.isFinite(sgpa) ||
        sgpa < 0 ||
        sgpa > 10
      ) {
        setError(
          `Enter a valid SGPA between 0 and 10 for Semester ${entry.semester}.`
        );
        return;
      }

      // Validate credits
      if (
        entry.credits.trim() === "" ||
        !Number.isSafeInteger(credits) ||
        credits <= 0
      ) {
        setError(
          `Enter valid total credits for Semester ${entry.semester}.`
        );
        return;
      }

      accumulatedCredits += credits;
      totalWeightedPoints += sgpa * credits;

      // Calculate CGPA after each entered semester
      const cumulativeCGPA =
        totalWeightedPoints / accumulatedCredits;

      results.push({
        semester: entry.semester,
        sgpa,
        credits,
        cgpa: Number(cumulativeCGPA.toFixed(2)),
      });
    }

    if (accumulatedCredits === 0) {
      setError("Please enter at least one valid semester.");
      return;
    }

    setTotalCredits(accumulatedCredits);
    setSemesterResults(results);

    setCgpa(
      Number(
        (totalWeightedPoints / accumulatedCredits).toFixed(2)
      )
    );
  };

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

          <span className="rounded-full bg-white/15 px-4 py-2 text-xs font-medium">
            KTU 2019 Scheme
          </span>

          <h1 className="mt-5 text-3xl font-bold sm:text-4xl">
            CGPA Calculator
          </h1>

          <p className="mt-3 text-blue-100">
            Calculate your cumulative academic performance
            using your semester SGPA and total credits.
          </p>
        </header>

        {/* Semester Summary */}
        <section className="mt-6 grid gap-4 sm:grid-cols-2">

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Semesters Added
            </p>

            <p className="mt-2 text-3xl font-bold text-blue-900">
              {semesters.length} / 8
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Total Credits Entered
            </p>

            <p className="mt-2 text-3xl font-bold text-blue-900">
              {semesters.reduce((total, entry) => {
                const credits = Number(entry.credits);

                return total +
                  (Number.isSafeInteger(credits) && credits > 0
                    ? credits
                    : 0);
              }, 0)}
            </p>
          </div>
        </section>

        {/* Semester Input Form */}
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            calculateCGPA();
          }}
        >
          <section
            className="mt-6 space-y-5"
            aria-label="Semester details"
          >
            {semesters.map((entry) => (
              <section
                key={entry.id}
                aria-labelledby={`semester-title-${entry.id}`}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
              >

                {/* Semester Header */}
                <div className="mb-5 flex flex-wrap items-center gap-3">

                  <div className="rounded-xl bg-blue-100 px-4 py-3 text-lg font-bold text-blue-900">
                    S{entry.semester}
                  </div>

                  <h2
                    id={`semester-title-${entry.id}`}
                    className="text-lg font-semibold text-slate-800"
                  >
                    Semester {entry.semester} Details
                  </h2>
                </div>

                <div className="grid min-w-0 gap-4 sm:grid-cols-2 lg:grid-cols-3">

                  {/* Semester Selection */}
                  <div className="min-w-0">
                    <label
                      htmlFor={`semester-number-${entry.id}`}
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      Semester
                    </label>

                    <select
                      id={`semester-number-${entry.id}`}
                      value={entry.semester}
                      onChange={(event) =>
                        updateSemester(
                          entry.id,
                          "semester",
                          Number(event.target.value)
                        )
                      }
                      className="w-full rounded-xl border border-slate-300 bg-white p-3 text-slate-800 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
                    >
                      {semesterOptions
                        .filter(
                          (semester) =>
                            semester === entry.semester ||
                            !semesters.some(
                              (otherEntry) =>
                                otherEntry.semester === semester
                            )
                        )
                        .map((semester) => (
                          <option
                            key={semester}
                            value={semester}
                          >
                            Semester {semester}
                          </option>
                        ))}
                    </select>
                  </div>

                  {/* SGPA Input */}
                  <div className="min-w-0">
                    <label
                      htmlFor={`semester-sgpa-${entry.id}`}
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      SGPA
                    </label>

                    <input
                      id={`semester-sgpa-${entry.id}`}
                      type="number"
                      min="0"
                      max="10"
                      step="0.01"
                      inputMode="decimal"
                      value={entry.sgpa}
                      onChange={(event) =>
                        updateSemester(
                          entry.id,
                          "sgpa",
                          event.target.value
                        )
                      }
                      placeholder="e.g. 8.25"
                      className="w-full rounded-xl border border-slate-300 p-3 text-slate-800 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  {/* Credits Input */}
                  <div className="min-w-0">
                    <label
                      htmlFor={`semester-credits-${entry.id}`}
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      Total Credits
                    </label>

                    <input
                      id={`semester-credits-${entry.id}`}
                      type="number"
                      min="1"
                      step="1"
                      inputMode="numeric"
                      value={entry.credits}
                      onChange={(event) =>
                        updateSemester(
                          entry.id,
                          "credits",
                          event.target.value
                        )
                      }
                      placeholder="e.g. 22"
                      className="w-full rounded-xl border border-slate-300 p-3 text-slate-800 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>

                {/* Remove Semester */}
                <button
                  type="button"
                  onClick={() => removeSemester(entry.id)}
                  disabled={semesters.length === 1}
                  aria-label={`Remove semester ${entry.semester}`}
                  className="mt-5 rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Remove Semester
                </button>
              </section>
            ))}
          </section>

          {/* Add Semester Button */}
          <button
            type="button"
            onClick={addSemester}
            disabled={
              semesters.length === semesterOptions.length
            }
            className="mt-6 w-full rounded-xl border-2 border-dashed border-blue-300 bg-blue-50 px-5 py-4 font-semibold text-blue-900 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {semesters.length === 8
              ? "All 8 Semesters Added"
              : "+ Add Semester"}
          </button>

          {/* Validation Error */}
          {error && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {/* Calculate Button */}
          <button
            type="submit"
            className="mt-5 w-full rounded-xl bg-blue-900 px-6 py-4 font-semibold text-white shadow-sm transition hover:bg-blue-800 active:scale-[0.99]"
          >
            Calculate CGPA
          </button>
        </form>

        {/* CGPA Result */}
        {cgpa !== null && (
          <section
            aria-live="polite"
            className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
          >

            <h2 className="text-xl font-bold text-blue-900">
              CGPA Result
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Cumulative performance based on the semesters
              you entered.
            </p>

            {/* Main Result Card */}
            <div className="mt-5 rounded-2xl bg-gradient-to-r from-blue-950 to-blue-700 p-8 text-center text-white">

              <p className="text-sm font-medium text-blue-100">
                Your Cumulative CGPA
              </p>

              <p className="mt-3 text-6xl font-bold">
                {cgpa.toFixed(2)}
              </p>

              <p className="mt-2 text-sm text-blue-100">
                Out of 10.00
              </p>
            </div>

            {/* Result Summary */}
            <div className="mt-5 grid grid-cols-2 gap-4">

              <div className="rounded-xl bg-slate-50 p-4 text-center">
                <p className="text-sm text-slate-500">
                  Semesters Calculated
                </p>

                <p className="mt-2 text-2xl font-bold text-blue-900">
                  {semesterResults.length}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4 text-center">
                <p className="text-sm text-slate-500">
                  Total Credits
                </p>

                <p className="mt-2 text-2xl font-bold text-blue-900">
                  {totalCredits}
                </p>
              </div>
            </div>

            {/* Semester-wise CGPA Results */}
            <h3 className="mt-8 text-lg font-bold text-slate-800">
              Semester-wise CGPA
            </h3>

            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

              {semesterResults.map((result) => (
                <div
                  key={result.semester}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-center"
                >
                  <p className="text-sm font-semibold text-slate-600">
                    Semester {result.semester}
                  </p>

                  <p className="mt-3 text-xs text-slate-500">
                    Cumulative CGPA
                  </p>

                  <p className="mt-1 text-3xl font-bold text-blue-900">
                    {result.cgpa.toFixed(2)}
                  </p>

                  <div className="mt-4 border-t border-slate-200 pt-3 text-sm text-slate-600">
                    <p>SGPA: {result.sgpa.toFixed(2)}</p>
                    <p>Credits: {result.credits}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Success Message */}
            <div
              role="status"
              className="mt-6 rounded-xl border border-green-200 bg-green-50 p-4 text-center text-sm font-medium text-green-700"
            >
              CGPA calculated successfully!
            </div>

            <p className="mt-4 text-xs text-slate-500">
              Results are based on the entered semester SGPAs
              and credits. Rounded SGPAs may produce small
              differences from official subject-based results.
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
