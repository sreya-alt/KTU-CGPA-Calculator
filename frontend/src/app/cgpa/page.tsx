
"use client";

import Link from "next/link";
import { useRef, useState } from "react";

type SemesterEntry = {
  id: number;
  semester: number;
  sgpa: string;
  credits: string;
};

const semesterOptions = [1, 2, 3, 4, 5, 6, 7, 8];

export default function CGPAPage() {
  const nextId = useRef(2);
  const [semesters, setSemesters] = useState<SemesterEntry[]>([
    { id: 1, semester: 1, sgpa: "", credits: "" },
  ]);

  const addSemester = () => {
    const nextSemester = semesterOptions.find(
      (semester) => !semesters.some((entry) => entry.semester === semester),
    );

    if (nextSemester === undefined) {
      return;
    }

    const id = nextId.current;
    nextId.current += 1;
    setSemesters((currentSemesters) => [
      ...currentSemesters,
      { id, semester: nextSemester, sgpa: "", credits: "" },
    ]);
  };

  const removeSemester = (id: number) => {
    setSemesters((currentSemesters) =>
      currentSemesters.filter((entry) => entry.id !== id),
    );
  };

  const updateSemester = <Field extends "semester" | "sgpa" | "credits">(
    id: number,
    field: Field,
    value: SemesterEntry[Field],
  ) => {
    setSemesters((currentSemesters) =>
      currentSemesters.map((entry) =>
        entry.id === id ? { ...entry, [field]: value } : entry,
      ),
    );
  };

  return (
    <main className="min-h-screen bg-slate-100 p-6">
      <div className="mx-auto max-w-5xl">
        <header className="rounded-xl bg-blue-900 p-8 text-white">
          <h1 className="text-3xl font-bold">CGPA Calculator</h1>
          <p className="mt-2 text-blue-100">
            Enter your SGPA and total credits for each completed semester.
          </p>
        </header>

        <section className="mt-6 space-y-6" aria-label="Semester results">
          {semesters.map((entry) => (
            <section
              key={entry.id}
              aria-labelledby={`semester-title-${entry.id}`}
              className="rounded-xl bg-white p-6 shadow-sm"
            >
              <h2
                id={`semester-title-${entry.id}`}
                className="mb-4 text-lg font-semibold text-slate-800"
              >
                Semester {entry.semester} details
              </h2>

              <div className="grid min-w-0 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="min-w-0">
                  <label
                    htmlFor={`semester-number-${entry.id}`}
                    className="mb-1 block text-sm font-medium text-slate-700"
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
                        Number(event.target.value),
                      )
                    }
                    className="w-full min-w-0 rounded-lg border border-slate-300 p-3 text-slate-800"
                  >
                    {semesterOptions
                      .filter(
                        (semester) =>
                          semester === entry.semester ||
                          !semesters.some(
                            (otherEntry) => otherEntry.semester === semester,
                          ),
                      )
                      .map((semester) => (
                        <option key={semester} value={semester}>
                          Semester {semester}
                        </option>
                      ))}
                  </select>
                </div>

                <div className="min-w-0">
                  <label
                    htmlFor={`semester-sgpa-${entry.id}`}
                    className="mb-1 block text-sm font-medium text-slate-700"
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
                      updateSemester(entry.id, "sgpa", event.target.value)
                    }
                    placeholder="e.g. 8.25"
                    className="w-full min-w-0 rounded-lg border border-slate-300 p-3 text-slate-800"
                  />
                </div>

                <div className="min-w-0">
                  <label
                    htmlFor={`semester-credits-${entry.id}`}
                    className="mb-1 block text-sm font-medium text-slate-700"
                  >
                    Total credits
                  </label>
                  <input
                    id={`semester-credits-${entry.id}`}
                    type="number"
                    min="1"
                    step="1"
                    inputMode="numeric"
                    value={entry.credits}
                    onChange={(event) =>
                      updateSemester(entry.id, "credits", event.target.value)
                    }
                    placeholder="e.g. 22"
                    className="w-full min-w-0 rounded-lg border border-slate-300 p-3 text-slate-800"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => removeSemester(entry.id)}
                disabled={semesters.length === 1}
                aria-label={`Remove semester ${entry.semester}`}
                className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Remove Semester
              </button>
            </section>
          ))}
        </section>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={addSemester}
            disabled={semesters.length === semesterOptions.length}
            className="rounded-lg bg-blue-900 px-5 py-3 text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            + Add Semester
          </button>
          <button
            type="button"
            disabled
            title="CGPA calculation will be enabled when the backend API is ready."
            className="cursor-not-allowed rounded-lg bg-slate-400 px-5 py-3 text-white"
          >
            Calculate CGPA
          </button>
        </div>
        <p className="mt-2 text-sm text-slate-600">
          CGPA calculation will be connected after the backend API is available.
        </p>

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
