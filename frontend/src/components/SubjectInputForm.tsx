
"use client";

import type { SubjectErrors } from "../utils/validation";

export const GRADES = [
  "S", "A+", "A", "B+", "B", "C+", "C",
  "D", "P", "LP", "F", "FE", "I",
] as const;

export interface Subject {
  id: number;
  name: string;
  credits: string;
  grade: string;
  isCreditCourse: boolean;
}

interface SubjectInputFormProps {
  subject: Subject;
  index: number;
  onChange: (subject: Subject) => void;
  onRemove: () => void;
  canRemove: boolean;
  errors?: SubjectErrors;
}

export default function SubjectInputForm({
  subject,
  index,
  onChange,
  onRemove,
  canRemove,
  errors = {},
}: SubjectInputFormProps) {

  const inputClass =
    "mt-2 w-full rounded-lg border bg-white p-3 text-slate-800 outline-none transition disabled:bg-slate-200";

  function getInputClass(error?: string) {
    return `${inputClass} ${
      error
        ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-100"
        : "border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
    }`;
  }

  const nameErrorId = `subject-${subject.id}-name-error`;
  const creditsErrorId = `subject-${subject.id}-credits-error`;
  const gradeErrorId = `subject-${subject.id}-grade-error`;

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5">

      {/* Subject Header */}
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="font-semibold text-blue-900">
          Subject {index + 1}
        </h3>

        <button
          type="button"
          onClick={onRemove}
          disabled={!canRemove}
          className="rounded-lg bg-red-100 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-200 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Remove
        </button>
      </div>

      {/* Subject Name */}
      <div>
        <label
          htmlFor={`subject-${subject.id}-name`}
          className="block text-sm font-medium text-slate-700"
        >
          Subject Name
        </label>

        <input
          id={`subject-${subject.id}-name`}
          type="text"
          placeholder="e.g. Engineering Mathematics"
          value={subject.name}
          onChange={(e) =>
            onChange({
              ...subject,
              name: e.target.value,
            })
          }
          aria-invalid={Boolean(errors.name)}
          aria-describedby={
            errors.name ? nameErrorId : undefined
          }
          className={getInputClass(errors.name)}
        />

        {errors.name && (
          <p
            id={nameErrorId}
            className="mt-1 text-sm text-red-600"
          >
            {errors.name}
          </p>
        )}
      </div>

      {/* Credit-bearing Course */}
      <label className="mt-4 flex items-center gap-2 text-sm text-slate-700">
        <input
          type="checkbox"
          checked={subject.isCreditCourse}
          onChange={(e) =>
            onChange({
              ...subject,
              isCreditCourse: e.target.checked,
            })
          }
          className="h-4 w-4 accent-blue-700"
        />

        Credit-bearing subject
      </label>

      {/* Credits and Grade */}
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">

        {/* Credits */}
        <div>
          <label
            htmlFor={`subject-${subject.id}-credits`}
            className="block text-sm font-medium text-slate-700"
          >
            Credits
          </label>

          <input
            id={`subject-${subject.id}-credits`}
            type="number"
            min="0"
            step="any"
            placeholder="Enter credits"
            disabled={!subject.isCreditCourse}
            value={
              subject.isCreditCourse
                ? subject.credits
                : "0"
            }
            onChange={(e) =>
              onChange({
                ...subject,
                credits: e.target.value,
              })
            }
            aria-invalid={
              subject.isCreditCourse && Boolean(errors.credits)
            }
            aria-describedby={
              subject.isCreditCourse && errors.credits
                ? creditsErrorId
                : undefined
            }
            className={getInputClass(
              subject.isCreditCourse
                ? errors.credits
                : undefined
            )}
          />

          {subject.isCreditCourse && errors.credits && (
            <p
              id={creditsErrorId}
              className="mt-1 text-sm text-red-600"
            >
              {errors.credits}
            </p>
          )}
        </div>

        {/* Grade */}
        <div>
          <label
            htmlFor={`subject-${subject.id}-grade`}
            className="block text-sm font-medium text-slate-700"
          >
            Grade
          </label>

          <select
            id={`subject-${subject.id}-grade`}
            value={
              subject.isCreditCourse
                ? subject.grade
                : ""
            }
            disabled={!subject.isCreditCourse}
            onChange={(e) =>
              onChange({
                ...subject,
                grade: e.target.value,
              })
            }
            aria-invalid={
              subject.isCreditCourse && Boolean(errors.grade)
            }
            aria-describedby={
              subject.isCreditCourse && errors.grade
                ? gradeErrorId
                : undefined
            }
            className={getInputClass(
              subject.isCreditCourse
                ? errors.grade
                : undefined
            )}
          >
            <option value="">Select grade</option>

            {GRADES.map((grade) => (
              <option key={grade} value={grade}>
                {grade}
              </option>
            ))}
          </select>

          {subject.isCreditCourse && errors.grade && (
            <p
              id={gradeErrorId}
              className="mt-1 text-sm text-red-600"
            >
              {errors.grade}
            </p>
          )}
        </div>
      </div>

      {/* Non-credit Subject Information */}
      {!subject.isCreditCourse && (
        <p className="mt-3 rounded-lg bg-blue-50 p-3 text-sm text-blue-800">
          This subject will not affect your SGPA.
        </p>
      )}

    </div>
  );
}
