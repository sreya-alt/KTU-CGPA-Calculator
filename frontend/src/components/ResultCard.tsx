
interface ResultCardProps {
  type: "SGPA" | "CGPA";
  value: number | null;
  semester?: string;
}

export default function ResultCard({
  type,
  value,
  semester,
}: ResultCardProps) {
  const hasResult =
    value !== null &&
    Number.isFinite(value) &&
    value >= 0 &&
    value <= 10;

  return (
    <section className="rounded-2xl border border-blue-100 bg-white p-6 text-center shadow-sm">

      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-blue-900">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="32"
          height="32"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M4 19h16M7 15v-4M12 15V5M17 15V8" />
        </svg>
      </div>

      <h2 className="text-xl font-bold text-slate-800">
        Your {type} Result
      </h2>

      {semester && (
        <p className="mt-1 text-sm text-slate-500">
          Semester {semester}
        </p>
      )}

      <div className="mt-5">
        <span className="text-5xl font-bold text-blue-900">
          {hasResult ? value.toFixed(2) : "--"}
        </span>

        <span className="ml-2 text-lg text-slate-500">
          / 10
        </span>
      </div>

      <div
        className="mt-6 h-3 overflow-hidden rounded-full bg-slate-200"
        aria-hidden="true"
      >
        <div
          className="h-full rounded-full bg-blue-600 transition-all duration-500"
          style={{
            width: hasResult ? `${value * 10}%` : "0%",
          }}
        />
      </div>

      <p className="mt-4 text-sm text-slate-500">
        {hasResult
          ? `${type} calculated successfully.`
          : value === null
            ? "Your result will appear here after calculation."
            : "Invalid result received."}
      </p>

    </section>
  );
}
