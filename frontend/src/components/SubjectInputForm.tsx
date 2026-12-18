
"use client";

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
}

export default function SubjectInputForm({
  subject,
  index,
  onChange,
  onRemove,
  canRemove,
}: SubjectInputFormProps) {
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
      <label className="block text-sm font-medium text-slate-700">
        Subject Name

        <input
          type="text"
          placeholder="e.g. Engineering Mathematics"
          value={subject.name}
          onChange={(e) =>
            onChange({
              ...subject,
              name: e.target.value,
            })
          }
          className="mt-2 w-full rounded-lg border border-slate-300 bg-white p-3 text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
      </label>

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

        <label className="block text-sm font-medium text-slate-700">
          Credits

          <input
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
            className="mt-2 w-full rounded-lg border border-slate-300 bg-white p-3 text-slate-800 outline-none focus:border-blue-500 disabled:bg-slate-200"
          />
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Grade

          <select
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
            className="mt-2 w-full rounded-lg border border-slate-300 bg-white p-3 text-slate-800 outline-none focus:border-blue-500 disabled:bg-slate-200"
          >
            <option value="">Select grade</option>

            {GRADES.map((grade) => (
              <option key={grade} value={grade}>
                {grade}
              </option>
            ))}
          </select>
        </label>

      </div>

      {!subject.isCreditCourse && (
        <p className="mt-3 rounded-lg bg-blue-50 p-3 text-sm text-blue-800">
          This subject will not affect your SGPA.
        </p>
      )}

    </div>
  );
}
