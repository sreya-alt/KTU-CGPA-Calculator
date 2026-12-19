
"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import ResultCard from "../../components/ResultCard";
import { calculateCGPA } from "../../utils/api";
import {
  validateSemesters,
  type SemesterEntry,
} from "../../utils/cgpaValidation";

const semesterOptions = [1, 2, 3, 4, 5, 6, 7, 8];
interface SemesterResult {
  semester: number;
  sgpa: number;
  credits: number;
  cgpa: number;
}

export default function CGPAPage() {
  const nextId = useRef(2);
  const requestInProgress = useRef(false);

  const [semesters, setSemesters] = useState<SemesterEntry[]>([
    { id: 1, semester: 1, sgpa: "", credits: "" },
  ]);

  const [isLateralEntry, setIsLateralEntry] = useState(false);
  const [cgpa, setCgpa] = useState<number | null>(null);
  const [semesterResults, setSemesterResults] =
  useState<SemesterResult[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const availableSemesters = semesterOptions.filter(
    (semester) => !isLateralEntry || semester >= 3
  );

  const validation = validateSemesters(
    semesters,
    isLateralEntry
  );

  const totalCredits = semesters.reduce((total, entry) => {
    const credits = Number(entry.credits);

    return total + (
      Number.isInteger(credits) && credits > 0
        ? credits
        : 0
    );
  }, 0);

  const resetResult = () => {
  setCgpa(null);
  setSemesterResults([]);
  setErrorMessage("");
};
  const changeAdmissionType = (lateral: boolean) => {
    if (requestInProgress.current) return;

    setIsLateralEntry(lateral);
    setSubmitted(false);
    resetResult();

    if (lateral) {
      const eligible = semesters.filter(
        (entry) => entry.semester >= 3
      );

      if (eligible.length > 0) {
        setSemesters(eligible);
      } else {
        const id = nextId.current++;

        setSemesters([
          { id, semester: 3, sgpa: "", credits: "" },
        ]);
      }
    }
  };

  const addSemester = () => {
    if (requestInProgress.current) return;

    const nextSemester = availableSemesters.find(
      (semester) =>
        !semesters.some(
          (entry) => entry.semester === semester
        )
    );

    if (nextSemester === undefined) return;

    const id = nextId.current++;

    setSemesters((current) => [
      ...current,
      { id, semester: nextSemester, sgpa: "", credits: "" },
    ]);

    resetResult();
  };

  const removeSemester = (id: number) => {
    if (
      requestInProgress.current ||
      semesters.length === 1
    ) return;

    setSemesters((current) =>
      current.filter((entry) => entry.id !== id)
    );

    resetResult();
  };

  const updateSemester = <
    Field extends "semester" | "sgpa" | "credits"
  >(
    id: number,
    field: Field,
    value: SemesterEntry[Field]
  ) => {
    if (requestInProgress.current) return;

    setSemesters((current) =>
      current.map((entry) =>
        entry.id === id
          ? { ...entry, [field]: value }
          : entry
      )
    );

    resetResult();
  };

  const handleCalculate = async () => {
  if (requestInProgress.current) return;

  setSubmitted(true);
  resetResult();

  if (!validation.isValid) return;

  requestInProgress.current = true;
  setIsLoading(true);

  try {
    const payload = semesters
      .map((entry) => ({
        semester: entry.semester,
        sgpa: Number(entry.sgpa),
        credits: Number(entry.credits),
      }))
      .sort((a, b) => a.semester - b.semester);

    // Calculate overall CGPA using backend API
    const result = await calculateCGPA(
      payload,
      isLateralEntry
    );

    // Calculate semester-wise cumulative results
    let cumulativeCredits = 0;
    let cumulativePoints = 0;

    const results: SemesterResult[] = payload.map(
      (entry) => {
        cumulativeCredits += entry.credits;
        cumulativePoints += entry.sgpa * entry.credits;

        return {
          semester: entry.semester,
          sgpa: entry.sgpa,
          credits: entry.credits,
          cgpa: Number(
            (cumulativePoints / cumulativeCredits).toFixed(2)
          ),
        };
      }
    );

    setCgpa(result);
    setSemesterResults(results);
  } catch (error) {
    setErrorMessage(
      error instanceof TypeError
        ? "Unable to connect to the server. Please try again."
        : error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
    );
  } finally {
    requestInProgress.current = false;
    setIsLoading(false);
  }
};
  const inputClass = (hasError: boolean) =>
    `w-full min-w-0 rounded-lg border p-3 text-slate-800
    outline-none transition focus:ring-2 ${
      hasError
        ? "border-red-500 focus:ring-red-100"
        : "border-slate-300 focus:border-blue-500 focus:ring-blue-100"
    }`;

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-6 sm:p-8">
      <div className="mx-auto max-w-5xl space-y-6">

        {/* Header */}

        <header className="rounded-2xl bg-gradient-to-r from-blue-950 to-blue-700 p-6 text-white shadow-lg sm:p-8">
          <Link
            href="/"
            className="mb-5 inline-block text-sm text-blue-100 hover:text-white"
          >
            &larr; Back to Dashboard
          </Link>

          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-white/15 p-3">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M2 10l10-5 10 5-10 5z" />
                <path d="M6 12v5c3 3 9 3 12 0v-5" />
                <path d="M22 10v7" />
              </svg>
            </div>

            <div>
              <h1 className="text-2xl font-bold sm:text-3xl">
                CGPA Calculator
              </h1>

              <p className="mt-2 text-sm text-blue-100 sm:text-base">
                Calculate your cumulative academic performance.
              </p>
            </div>
          </div>
        </header>

        <form
          noValidate
          aria-busy={isLoading}
          onSubmit={(event) => {
            event.preventDefault();
            void handleCalculate();
          }}
          className="space-y-6"
        >
          <fieldset
            disabled={isLoading}
            className="min-w-0 space-y-6"
          >

            {/* Admission type */}

            <section className="rounded-2xl bg-white p-6 shadow-sm">
              <fieldset>
                <legend className="mb-4 text-lg font-bold text-slate-800">
                  Admission Type
                </legend>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-4 text-slate-800">
                    <input
                      type="radio"
                      name="admissionType"
                      checked={!isLateralEntry}
                      onChange={() => changeAdmissionType(false)}
                      className="accent-blue-700"
                    />
                    Regular Entry
                  </label>

                  <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-4 text-slate-800">
                    <input
                      type="radio"
                      name="admissionType"
                      checked={isLateralEntry}
                      onChange={() => changeAdmissionType(true)}
                      className="accent-blue-700"
                    />
                    Lateral Entry
                  </label>
                </div>
              </fieldset>

              {isLateralEntry && (
                <p className="mt-3 rounded-lg bg-blue-50 p-3 text-sm text-blue-800">
                  Only semesters 3 to 8 are included.
                  Switching to lateral entry removes any
                  entered semester 1 and 2 details.
                </p>
              )}
            </section>

            {/* Summary cards */}

            <div className="grid gap-4 sm:grid-cols-2">
              <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Semesters Added
                </p>
                <p className="mt-2 text-3xl font-bold text-blue-900">
                  {semesters.length}
                </p>
              </section>

              <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Total Credits
                </p>
                <p className="mt-2 text-3xl font-bold text-blue-900">
                  {totalCredits}
                </p>
              </section>
            </div>

            {/* Semester input */}

            <section
              className="space-y-4"
              aria-label="Semester details"
            >
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  Semester Details
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Enter the SGPA and total credits of each completed semester.
                </p>
              </div>

              {semesters.map((entry) => {
                const errors = submitted
                  ? validation.semesterErrors[entry.id]
                  : undefined;

                return (
                  <section
                    key={entry.id}
                    className="rounded-2xl bg-white p-5 shadow-sm sm:p-6"
                  >
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                      <h3 className="font-bold text-blue-900">
                        Semester {entry.semester}
                      </h3>

                      <button
                        type="button"
                        onClick={() => removeSemester(entry.id)}
                        disabled={semesters.length === 1}
                        aria-label={`Remove semester ${entry.semester}`}
                        className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Remove
                      </button>
                    </div>

                    <div className="grid min-w-0 gap-4 sm:grid-cols-2 lg:grid-cols-3">

                      {/* Semester number */}

                      <div className="min-w-0">
                        <label
                          htmlFor={`semester-${entry.id}`}
                          className="mb-2 block text-sm font-medium text-slate-700"
                        >
                          Semester
                        </label>

                        <select
                          id={`semester-${entry.id}`}
                          value={entry.semester}
                          onChange={(event) =>
                            updateSemester(
                              entry.id,
                              "semester",
                              Number(event.target.value)
                            )
                          }
                          aria-invalid={!!errors?.semester}
                          aria-describedby={
                            errors?.semester
                              ? `semester-error-${entry.id}`
                              : undefined
                          }
                          className={inputClass(!!errors?.semester)}
                        >
                          {availableSemesters
                            .filter(
                              (semester) =>
                                semester === entry.semester ||
                                !semesters.some(
                                  (other) => other.semester === semester
                                )
                            )
                            .map((semester) => (
                              <option key={semester} value={semester}>
                                Semester {semester}
                              </option>
                            ))}
                        </select>

                        {errors?.semester && (
                          <p
                            id={`semester-error-${entry.id}`}
                            className="mt-1 text-sm text-red-600"
                          >
                            {errors.semester}
                          </p>
                        )}
                      </div>

                      {/* SGPA */}

                      <div className="min-w-0">
                        <label
                          htmlFor={`sgpa-${entry.id}`}
                          className="mb-2 block text-sm font-medium text-slate-700"
                        >
                          SGPA
                        </label>

                        <input
                          id={`sgpa-${entry.id}`}
                          type="number"
                          min="0"
                          max="10"
                          step="0.01"
                          inputMode="decimal"
                          placeholder="e.g. 8.50"
                          value={entry.sgpa}
                          onChange={(event) =>
                            updateSemester(
                              entry.id,
                              "sgpa",
                              event.target.value
                            )
                          }
                          aria-invalid={!!errors?.sgpa}
                          aria-describedby={
                            errors?.sgpa
                              ? `sgpa-error-${entry.id}`
                              : undefined
                          }
                          className={inputClass(!!errors?.sgpa)}
                        />

                        {errors?.sgpa && (
                          <p
                            id={`sgpa-error-${entry.id}`}
                            className="mt-1 text-sm text-red-600"
                          >
                            {errors.sgpa}
                          </p>
                        )}
                      </div>

                      {/* Credits */}

                      <div className="min-w-0">
                        <label
                          htmlFor={`credits-${entry.id}`}
                          className="mb-2 block text-sm font-medium text-slate-700"
                        >
                          Total Credits
                        </label>

                        <input
                          id={`credits-${entry.id}`}
                          type="number"
                          min="1"
                          step="1"
                          inputMode="numeric"
                          placeholder="e.g. 22"
                          value={entry.credits}
                          onChange={(event) =>
                            updateSemester(
                              entry.id,
                              "credits",
                              event.target.value
                            )
                          }
                          aria-invalid={!!errors?.credits}
                          aria-describedby={
                            errors?.credits
                              ? `credits-error-${entry.id}`
                              : undefined
                          }
                          className={inputClass(!!errors?.credits)}
                        />

                        {errors?.credits && (
                          <p
                            id={`credits-error-${entry.id}`}
                            className="mt-1 text-sm text-red-600"
                          >
                            {errors.credits}
                          </p>
                        )}
                      </div>
                    </div>
                  </section>
                );
              })}
            </section>

            {/* Add semester */}

            <button
              type="button"
              onClick={addSemester}
              disabled={
                semesters.length === availableSemesters.length
              }
              className="w-full rounded-xl border-2 border-dashed border-blue-300 bg-blue-50 p-4 font-semibold text-blue-800 hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              + Add Semester
            </button>

            {/* Validation errors */}

            {submitted && !validation.isValid && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                {validation.formError ||
                  "Please correct the highlighted fields."}
              </div>
            )}

            {/* Calculate button */}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-blue-900 px-6 py-4 font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading && (
                <span
                  aria-hidden="true"
                  className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"
                />
              )}

              {isLoading ? "Calculating..." : "Calculate CGPA"}
            </button>

          </fieldset>
        </form>

        {isLoading && (
          <p role="status" className="text-center text-sm text-slate-600">
            Calculating your CGPA...
          </p>
        )}

        {/* API error */}

        {errorMessage && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {errorMessage}
          </div>
        )}

        {/* CGPA result */}

        <div aria-live="polite">
          <ResultCard type="CGPA" value={cgpa} />
        </div>

        <footer className="py-4 text-center text-sm text-slate-500">
          KTU CGPA Calculator | 2019 Scheme
        </footer>

      </div>
      {cgpa !== null && semesterResults.length > 0 && (
  <section className="space-y-5 rounded-2xl bg-white p-6 shadow-sm">

    <div>
      <h2 className="text-xl font-bold text-slate-800">
        Semester-wise CGPA Results
      </h2>

      <p className="mt-1 text-sm text-slate-500">
        View your cumulative academic performance
        after each entered semester.
      </p>
    </div>

    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {semesterResults.map((entry) => (
        <div
          key={entry.semester}
          className="rounded-xl border border-blue-100 bg-blue-50 p-5"
        >
          <p className="font-semibold text-blue-900">
            Semester {entry.semester}
          </p>

          <p className="mt-3 text-sm text-slate-500">
            Cumulative CGPA
          </p>

          <p className="mt-1 text-3xl font-bold text-blue-900">
            {entry.cgpa.toFixed(2)}
          </p>

          <div className="mt-4 flex justify-between border-t border-blue-200 pt-3 text-sm text-slate-600">
            <span>SGPA: {entry.sgpa.toFixed(2)}</span>
            <span>Credits: {entry.credits}</span>
          </div>
        </div>
      ))}
    </div>

    <div className="rounded-xl bg-slate-100 p-4 text-sm text-slate-600">
      <p>
        Total semesters calculated: {semesterResults.length}
      </p>

      <p className="mt-1">
        Total credits: {totalCredits}
      </p>
    </div>

    <p className="text-xs text-slate-500">
      CGPA is calculated using credit-weighted semester
      SGPAs. Results based on rounded SGPAs may differ
      slightly from official university results.
    </p>

  </section>
)}
    </main>
  );
}
