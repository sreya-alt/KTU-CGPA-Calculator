
"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import {
  History,
  ArrowLeft,
  RefreshCw,
  BookOpen,
  GraduationCap,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Trash2,
  CheckCircle,
} from "lucide-react";

import {
  getAllSemesters,
  getSemesterById,
  deleteSemester,
} from "../../utils/api";

import type {
  SavedSemester,
  SavedSemesterDetails,
} from "../../utils/api";

// Configurable development-only test record.
// Deletion is disabled by default.
const TEST_RECORD_ID = Number(
  process.env.NEXT_PUBLIC_DELETE_TEST_RECORD_ID || "0"
);

// Format saved date
function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// Handle API errors
function getErrorMessage(error: unknown) {
  if (error instanceof TypeError) {
    return "Unable to connect to the backend server. Please check your connection.";
  }

  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

// ==========================================
// Semester Result Card
// ==========================================

function SemesterCard({
  result,
  onDeleted,
  onDeletingChange,
}: {
  result: SavedSemester;
  onDeleted: (id: number) => void;
  onDeletingChange: (value: boolean) => void;
}) {
  const [expanded, setExpanded] = useState(false);

  const [details, setDetails] =
    useState<SavedSemesterDetails | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Delete result states
  const [showConfirmation, setShowConfirmation] =
    useState(false);

  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const deleteInProgress = useRef(false);

  // Development-only deletion restriction
  const canDelete =
    process.env.NODE_ENV === "development" &&
    Number.isInteger(TEST_RECORD_ID) &&
    TEST_RECORD_ID > 0 &&
    result.id === TEST_RECORD_ID;

  // Retrieve subject details
  async function handleViewDetails() {
    if (isLoading || isDeleting) return;

    if (expanded) {
      setExpanded(false);
      return;
    }

    setExpanded(true);
    setErrorMessage("");

    if (details !== null) return;

    setIsLoading(true);

    try {
      const data = await getSemesterById(result.id);
      setDetails(data);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }

  // Delete semester result
  async function handleDelete() {
    if (
      !canDelete ||
      deleteInProgress.current ||
      !showConfirmation ||
      isLoading
    ) {
      return;
    }

    deleteInProgress.current = true;
    setIsDeleting(true);
    onDeletingChange(true);
    setDeleteError("");

    try {
      await deleteSemester(result.id);
      onDeleted(result.id);
    } catch (error) {
      setDeleteError(getErrorMessage(error));
    } finally {
      deleteInProgress.current = false;
      setIsDeleting(false);
      onDeletingChange(false);
    }
  }

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

      {/* Semester Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">

        <div className="flex items-center gap-4">

          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-blue-100 text-xl font-bold text-blue-900">
            S{result.semester}
          </div>

          <div>
            <h2 className="text-lg font-bold text-blue-950">
              Semester {result.semester}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              KTU {result.scheme} Scheme
            </p>

            {canDelete && (
              <span className="mt-2 inline-block rounded-md bg-amber-100 px-2 py-1 text-xs font-medium text-amber-800">
                Development Test Record
              </span>
            )}
          </div>
        </div>

        <div className="text-right">
          <p className="text-xs font-medium text-slate-500">
            SGPA
          </p>

          <p className="text-3xl font-bold text-blue-900">
            {Number(result.sgpa).toFixed(2)}
          </p>
        </div>
      </div>

      {/* Semester Information */}
      <div className="grid grid-cols-1 gap-3 px-5 pb-5 sm:grid-cols-2 sm:px-6">

        <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
          <BookOpen
            size={20}
            className="text-blue-700"
            aria-hidden="true"
          />

          <div>
            <p className="text-xs text-slate-500">
              Total Credits
            </p>

            <p className="font-semibold text-slate-800">
              {Number(result.total_credits)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
          <CalendarDays
            size={20}
            className="text-blue-700"
            aria-hidden="true"
          />

          <div>
            <p className="text-xs text-slate-500">
              Saved Date
            </p>

            <p className="font-semibold text-slate-800">
              {formatDate(result.created_at)}
            </p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-3 border-t border-slate-100 px-5 py-4 sm:px-6">

        {/* View Subject Details */}
        <button
          type="button"
          onClick={() => void handleViewDetails()}
          disabled={isLoading || isDeleting}
          aria-expanded={expanded}
          aria-controls={
            expanded
              ? `semester-details-${result.id}`
              : undefined
          }
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-900 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading
            ? "Loading details..."
            : expanded
              ? "Hide Subject Details"
              : "View Subject Details"}

          {expanded ? (
            <ChevronUp size={18} aria-hidden="true" />
          ) : (
            <ChevronDown size={18} aria-hidden="true" />
          )}
        </button>

        {/* Delete Result Button */}
        {canDelete && !showConfirmation && (
          <button
            type="button"
            disabled={isLoading || isDeleting}
            onClick={() => {
              setDeleteError("");
              setShowConfirmation(true);
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Trash2 size={18} aria-hidden="true" />
            Delete Result
          </button>
        )}

        {/* Delete Confirmation */}
        {canDelete && showConfirmation && (
          <section
            aria-labelledby={`delete-title-${result.id}`}
            aria-busy={isDeleting}
            className="rounded-xl border border-red-200 bg-red-50 p-5"
          >

            <div className="flex items-center gap-2">
              <AlertCircle
                size={22}
                className="text-red-700"
                aria-hidden="true"
              />

              <h3
                id={`delete-title-${result.id}`}
                className="font-bold text-red-800"
              >
                Delete Semester Result?
              </h3>
            </div>

            <p className="mt-3 text-sm text-red-700">
              Are you sure you want to permanently delete
              Semester {result.semester}?
            </p>

            <p className="mt-2 text-sm text-red-700">
              Record ID: {result.id}
            </p>

            <p className="mt-2 text-sm font-medium text-red-800">
              This action cannot be undone.
            </p>

            <div className="mt-5 flex flex-wrap justify-end gap-3">

              {/* Cancel Button */}
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => {
                  setShowConfirmation(false);
                  setDeleteError("");
                }}
                className="rounded-lg border border-slate-300 bg-white px-5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-60"
              >
                Cancel
              </button>

              {/* Confirm Delete Button */}
              <button
                type="button"
                disabled={isDeleting || isLoading}
                onClick={() => void handleDelete()}
                className="inline-flex items-center gap-2 rounded-lg bg-red-700 px-5 py-2 text-sm font-semibold text-white transition hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isDeleting ? (
                  <RefreshCw
                    size={16}
                    className="animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <Trash2
                    size={16}
                    aria-hidden="true"
                  />
                )}

                {isDeleting
                  ? "Deleting..."
                  : "Confirm Delete"}
              </button>

            </div>

            {isDeleting && (
              <p
                role="status"
                className="mt-3 text-sm text-red-700"
              >
                Deleting semester result...
              </p>
            )}

            {deleteError && (
              <div
                role="alert"
                className="mt-4 rounded-lg border border-red-300 bg-white p-3 text-sm text-red-700"
              >
                {deleteError}
              </div>
            )}

          </section>
        )}
      </div>

      {/* Expanded Subject Details */}
      {expanded && (
        <div
          id={`semester-details-${result.id}`}
          className="border-t border-slate-200 bg-slate-50 p-5 sm:p-6"
        >

          <h3 className="mb-4 font-bold text-slate-800">
            Subject Details
          </h3>

          {isLoading && (
            <p
              role="status"
              className="text-sm text-blue-800"
            >
              Loading saved subjects...
            </p>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {errorMessage}
            </div>
          )}

          {details && details.subjects.length === 0 && (
            <p className="text-sm text-slate-500">
              No subject details are available.
            </p>
          )}

          {details && details.subjects.length > 0 && (
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">

              <table className="w-full text-left text-sm">

                <thead className="bg-blue-900 text-white">
                  <tr>
                    <th scope="col" className="px-4 py-3">
                      Subject
                    </th>

                    <th scope="col" className="px-4 py-3">
                      Credits
                    </th>

                    <th scope="col" className="px-4 py-3">
                      Grade
                    </th>

                    <th scope="col" className="px-4 py-3">
                      Grade Point
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {details.subjects.map((subject) => (
                    <tr
                      key={subject.id}
                      className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50"
                    >
                      <td className="px-4 py-3 font-medium text-slate-800">
                        {subject.name}

                        {subject.course_code && (
                          <p className="mt-1 text-xs text-slate-500">
                            {subject.course_code}
                          </p>
                        )}

                        {!subject.is_credit_course && (
                          <p className="mt-1 text-xs text-slate-500">
                            Non-credit course
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-3 text-slate-600">
                        {Number(subject.credits)}
                      </td>

                      <td className="px-4 py-3">
                        {subject.is_credit_course ? (
                          <span className="rounded-md bg-blue-100 px-2 py-1 font-semibold text-blue-900">
                            {subject.grade}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>

                      <td className="px-4 py-3 text-slate-600">
                        {subject.is_credit_course
                          ? Number(subject.grade_point)
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          )}

          <p className="mt-4 text-xs text-slate-500">
            Record ID: {result.id}
          </p>
        </div>
      )}
    </article>
  );
}

// ==========================================
// Semester History Page
// ==========================================

export default function HistoryPage() {
  const [semesters, setSemesters] =
    useState<SavedSemester[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const [successMessage, setSuccessMessage] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  // Retrieve saved semester results
  useEffect(() => {
    let active = true;

    async function loadSemesters() {
      try {
        const data = await getAllSemesters();

        if (active) {
          setSemesters(data);
        }
      } catch (error) {
        if (active) {
          setErrorMessage(getErrorMessage(error));
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void loadSemesters();

    return () => {
      active = false;
    };
  }, [refreshKey]);

  // Update history after successful deletion
  function handleDeleted(id: number) {
    setSemesters((previous) =>
      previous.filter((result) => result.id !== id)
    );

    setSuccessMessage(
      "Semester result deleted successfully."
    );
  }

  // Refresh saved results
  function handleRefresh() {
    if (isDeleting) return;

    setIsLoading(true);
    setErrorMessage("");
    setSuccessMessage("");
    setRefreshKey((previous) => previous + 1);
  }

  // Calculate highest saved SGPA
  const highestSGPA =
    semesters.length > 0
      ? Math.max(
          ...semesters.map((result) =>
            Number(result.sgpa)
          )
        )
      : 0;

  return (
    <main className="min-h-screen bg-slate-100 p-4 sm:p-6">
      <div className="mx-auto max-w-5xl">

        {/* Dashboard Navigation */}
        <Link
          href="/"
          className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-900 hover:underline"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Dashboard
        </Link>

        {/* Page Header */}
        <header className="rounded-2xl bg-gradient-to-r from-blue-950 to-blue-700 p-6 text-white shadow-md sm:p-8">

          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <History size={40} aria-hidden="true" />

            <span className="rounded-full bg-white/15 px-4 py-2 text-xs font-medium">
              KTU 2019 Scheme
            </span>
          </div>

          <h1 className="text-3xl font-bold sm:text-4xl">
            Semester History
          </h1>

          <p className="mt-3 text-blue-100">
            View saved semester results and subject details.
          </p>
        </header>

        {/* Shared Database Notice */}
        <div className="mt-5 flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
          <AlertCircle
            size={20}
            className="shrink-0"
            aria-hidden="true"
          />

          <p>
            This version displays results from the shared
            project database. Deletion through the interface
            is disabled by default and is available only for
            a configured development test record.
          </p>
        </div>

        {/* Summary Cards */}
        {!isLoading && !errorMessage && (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

              <div className="flex items-center gap-2 text-slate-500">
                <BookOpen size={18} aria-hidden="true" />

                <h2 className="text-sm font-medium">
                  Saved Results
                </h2>
              </div>

              <p className="mt-3 text-3xl font-bold text-blue-900">
                {semesters.length}
              </p>

              <p className="mt-2 text-xs text-slate-500">
                Total semester records
              </p>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

              <div className="flex items-center gap-2 text-slate-500">
                <GraduationCap
                  size={18}
                  aria-hidden="true"
                />

                <h2 className="text-sm font-medium">
                  Highest SGPA
                </h2>
              </div>

              <p className="mt-3 text-3xl font-bold text-green-700">
                {semesters.length > 0
                  ? highestSGPA.toFixed(2)
                  : "—"}
              </p>

              <p className="mt-2 text-xs text-slate-500">
                Highest among saved results
              </p>
            </section>
          </div>
        )}

        {/* Saved Results Header */}
        <div className="mb-4 mt-8 flex flex-wrap items-center justify-between gap-3">

          <h2 className="text-xl font-bold text-slate-800">
            Saved Semester Results
          </h2>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isLoading || isDeleting}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-blue-900 shadow-sm transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              aria-hidden="true"
              className={isLoading ? "animate-spin" : ""}
            />

            Refresh
          </button>
        </div>

        {/* Delete Success Message */}
        {successMessage && (
          <div
            role="status"
            className="mb-5 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-semibold text-green-700"
          >
            <CheckCircle
              size={22}
              aria-hidden="true"
            />

            {successMessage}
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div
            role="status"
            className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm"
          >
            <RefreshCw
              size={32}
              className="animate-spin text-blue-900"
              aria-hidden="true"
            />

            <p className="mt-4 font-medium text-slate-600">
              Loading semester history...
            </p>
          </div>
        )}

        {/* Error State */}
        {!isLoading && errorMessage && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-6"
          >
            <h3 className="font-bold text-red-700">
              Unable to load semester history
            </h3>

            <p className="mt-2 text-sm text-red-600">
              {errorMessage}
            </p>

            <button
              type="button"
              onClick={handleRefresh}
              className="mt-4 rounded-lg bg-red-700 px-5 py-2 text-sm font-semibold text-white hover:bg-red-800"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!isLoading &&
          !errorMessage &&
          semesters.length === 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">

              <History
                size={48}
                className="mx-auto text-slate-300"
                aria-hidden="true"
              />

              <h3 className="mt-4 text-xl font-bold text-slate-800">
                No Saved Results
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Calculate and save an SGPA result to view it here.
              </p>

              <Link
                href="/"
                className="mt-5 inline-flex rounded-xl bg-blue-900 px-6 py-3 font-semibold text-white hover:bg-blue-800"
              >
                Go to Dashboard
              </Link>
            </section>
          )}

        {/* Semester Result Cards */}
        {!isLoading &&
          !errorMessage &&
          semesters.length > 0 && (
            <div className="space-y-5">
              {semesters.map((result) => (
                <SemesterCard
                  key={result.id}
                  result={result}
                  onDeleted={handleDeleted}
                  onDeletingChange={setIsDeleting}
                />
              ))}
            </div>
          )}

        {/* Footer */}
        <footer className="mt-8 pb-4 text-center text-xs text-slate-500">
          KTU CGPA Calculator | B.Tech 2019 Scheme
        </footer>

      </div>
    </main>
  );
}
