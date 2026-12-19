
import Link from "next/link";
import {
  Calculator,
  ChartNoAxesCombined,
  ArrowRight,
} from "lucide-react";

type CalculatorCardProps = {
  title: string;
  description: string;
  href: string;
  type: "sgpa" | "cgpa";
};

export default function CalculatorCard({
  title,
  description,
  href,
  type,
}: CalculatorCardProps) {
  const Icon =
    type === "sgpa" ? Calculator : ChartNoAxesCombined;

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-xl">

      <div className="mb-5 w-fit rounded-xl bg-blue-100 p-4 text-blue-900">
        <Icon size={30} />
      </div>

      <h2 className="text-2xl font-bold text-slate-900">
        {title}
      </h2>

      <p className="mb-6 mt-3 flex-1 leading-relaxed text-slate-600">
        {description}
      </p>

      <Link
        href={href}
        className="flex items-center justify-between rounded-xl bg-blue-900 px-5 py-3 font-medium text-white transition-colors hover:bg-blue-800"
      >
        Get Started

        <ArrowRight
          size={20}
          className="transition-transform group-hover:translate-x-1"
        />
      </Link>

    </article>
  );
}
