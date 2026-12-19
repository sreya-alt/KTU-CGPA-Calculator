
"use client";

import Link from "next/link";
import { Suspense, useState, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import ResultCard from "../../components/ResultCard";
import SubjectInputForm from "../../components/SubjectInputForm";
import type { Subject } from "../../components/SubjectInputForm";
import { validateSubjects } from "../../utils/validation";
import { calculateSGPA, saveSemester } from "../../utils/api";

function SGPAContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const semester = searchParams.get("semester");

  const isValidSemester =
    semester !== null && /^[1-8]$/.test(semester);

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="mx-auto max-w-5xl px-4 pt-6 sm:px-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <label
            htmlFor="semester-select"
            className="text-lg font-bold text-blue-900"
          >
            Select Semester
          </label>

          <select
            id="semester-select"
            value={isValidSemester ? semester : ""}
            onChange={(event) => {
              const selected = event.target.value;

              router.push(
                selected
                  ? `/sgpa?semester=${selected}`
                  : "/sgpa"
              );
            }}
            className="mt-3 w-full rounded-xl border border-slate-300 bg-white p-3 text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
          >
            <option value="">Choose your semester</option>

            {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
              <option key={sem} value={sem}>
                Semester {sem}
              </option>
            ))}
          </select>
        </section>
      </div>

      {isValidSemester ? (
        <SGPAForm key={semester} semester={semester} />
      ) : (
        <div className="mx-auto max-w-5xl p-6">
          <p className="rounded-xl bg-blue-50 p-5 text-center text-blue-900">
            Please select your semester to calculate SGPA.
          </p>
        </div>
      )}
    </div>
  );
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

  const [submitted, setSubmitted] = useState(false);
  const [sgpa, setSgpa] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Database saving states
  const [isSaving, setIsSaving] = useState(false);
  const [savedId, setSavedId] = useState<number | null>(null);
  const [saveError, setSaveError] = useState("");

  const nextId = useRef(2);
  const requestInProgress = useRef(false);

  const isBusy = isLoading || isSaving;

  // Validate current subject details
  const validation = validateSubjects(subjects);

  // Clear outdated calculation and saving results
  function resetResult() {
    setSgpa(null);
    setErrorMessage("");
    setSavedId(null);
    setSaveError("");
  }

  // Add a new subject
  function addSubject() {
    if (requestInProgress.current) return;

    const newSubject: Subject = {
      id: nextId.current++,
      name: "",
      credits: "",
      grade: "",
      isCreditCourse: true,
    };

    setSubjects((previous) => [...previous, newSubject]);
    resetResult();
  }

  // Update subject details
  function updateSubject(updatedSubject: Subject) {
    if (requestInProgress.current) return;

    setSubjects((previous) =>
      previous.map((subject) =>
        subject.id === updatedSubject.id
          ? updatedSubject
          : subject
      )
    );

    resetResult();
  }

  // Remove a subject
  function removeSubject(id: number) {
    if (requestInProgress.current) return;

    setSubjects((previous) =>
      previous.length > 1
        ? previous.filter((subject) => subject.id !== id)
        : previous
    );

    resetResult();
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

  // Calculate SGPA using backend API
  async function handleCalculate() {
    if (requestInProgress.current) return;

    setSubmitted(true);
    setSgpa(null);
    setErrorMessage("");
    setSaveError("");

    if (!isValidSemester || !validation.isValid) {
      return;
    }

    requestInProgress.current = true;
    setIsLoading(true);

    try {
      const result = await calculateSGPA(subjects);

      setSgpa(result);
    } catch (error) {
      if (error instanceof TypeError) {
        setErrorMessage(
          "Unable to connect to the backend server. Please check your connection and try again."
        );
      } else {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Unable to calculate SGPA. Please try again."
        );
      }
    } finally {
      requestInProgress.current = false;
      setIsLoading(false);
    }
  }

  // Save semester result to the database
  async function handleSave() {
    if (
      requestInProgress.current ||
      !isValidSemester ||
      !validation.isValid ||
      sgpa === null ||
      savedId !== null
    ) {
      return;
    }

    requestInProgress.current = true;
    setIsSaving(true);
    setSaveError("");

    try {
      const result = await saveSemester(
        Number(semester),
        subjects,
        "2019"
      );

      setSavedId(result.id);
    } catch (error) {
      if (error instanceof TypeError) {
        setSaveError(
          "Unable to connect to the backend server. Please try again."
        );
      } else {
        setSaveError(
          error instanceof Error
            ? error.message
            : "Unable to save the result. Please try again."
        );
      }
    } finally {
      requestInProgress.current = false;
      setIsSaving(false);
    }
  }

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

              <form
                noValidate
                aria-busy={isBusy}
                onSubmit={(event) => {
                  event.preventDefault();
                  void handleCalculate();
                }}
                className="mt-5 space-y-4"
              >

                <fieldset
                  disabled={isBusy}
                  className="min-w-0 space-y-4"
                >

                  {/* Dynamic Subject Input Forms */}
                  {subjects.map((subject, index) => (
                    <SubjectInputForm
                      key={subject.id}
                      subject={subject}
                      index={index}
                      onChange={updateSubject}
                      onRemove={() => removeSubject(subject.id)}
                      canRemove={subjects.length > 1}
                      errors={
                        submitted
                          ? validation.subjectErrors[subject.id]
                          : undefined
                      }
                    />
                  ))}

                  {/* Add Subject Button */}
                  <button
                    type="button"
                    onClick={addSubject}
                    className="w-full rounded-xl border-2 border-dashed border-blue-300 bg-blue-50 px-4 py-3 font-semibold text-blue-900 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    + Add Subject
                  </button>

                  {/* Validation Error Summary */}
                  {submitted && !validation.isValid && (
                    <div
                      role="alert"
                      className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                    >
                      {validation.formError ||
                        "Please correct the highlighted fields before calculating SGPA."}
                    </div>
                  )}

                  {/* Calculate SGPA Button */}
                  <button
                    type="submit"
                    disabled={isBusy}
                    className="flex w-full items-center justify-center gap-3 rounded-xl bg-blue-900 px-6 py-4 font-semibold text-white shadow-sm transition hover:bg-blue-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isLoading && (
                      <span
                        aria-hidden="true"
                        className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white"
                      />
                    )}

                    {isLoading
                      ? "Calculating..."
                      : "Calculate SGPA"}
                  </button>

                </fieldset>

                {/* Loading Status */}
                {isLoading && (
                  <div
                    role="status"
                    className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800"
                  >
                    Calculating your SGPA. Please wait...
                  </div>
                )}

                {/* API Error Message */}
                {errorMessage && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                  >
                    {errorMessage}
                  </div>
                )}

                {/* Calculation Success Message */}
                {sgpa !== null && !isLoading && (
                  <div
                    role="status"
                    className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"
                  >
                    SGPA calculated successfully!
                  </div>
                )}

              </form>
            </section>

            {/* SGPA Result */}
            <ResultCard
              type="SGPA"
              value={sgpa}
              semester={semester}
            />

            {/* Save Semester Result */}
            {sgpa !== null && !isLoading && (
              <section
                aria-busy={isSaving}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <h2 className="text-xl font-bold text-slate-800">
                  Save Semester Result
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Save your semester performance for future reference.
                </p>

                {/* Save Result Button */}
                <button
                  type="button"
                  onClick={() => void handleSave()}
                  disabled={isBusy || savedId !== null}
                  className={`mt-5 flex w-full items-center justify-center gap-3 rounded-xl px-6 py-4 font-semibold text-white shadow-sm transition disabled:cursor-not-allowed ${
                    savedId !== null
                      ? "bg-green-700"
                      : "bg-blue-900 hover:bg-blue-800 disabled:opacity-60"
                  }`}
                >
                  {isSaving && (
                    <span
                      aria-hidden="true"
                      className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white"
                    />
                  )}

                  {isSaving
                    ? "Saving..."
                    : savedId !== null
                      ? "✓ Result Saved"
                      : "Save Result"}
                </button>

                {/* Saving Status */}
                {isSaving && (
                  <div
                    role="status"
                    className="mt-4 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800"
                  >
                    Saving your semester result. Please wait...
                  </div>
                )}

                {/* Save Success Message */}
                {savedId !== null && (
                  <div
                    role="status"
                    className="mt-4 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"
                  >
                    <p className="font-semibold">
                      Semester result saved successfully!
                    </p>

                    <p className="mt-1">
                      Your result has been stored in the database.
                    </p>

                    <p className="mt-2 text-xs">
                      Record ID: {savedId}
                    </p>
                  </div>
                )}

                {/* Save Error Message */}
                {saveError && (
                  <div
                    role="alert"
                    className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                  >
                    {saveError}
                  </div>
                )}
              </section>
            )}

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
