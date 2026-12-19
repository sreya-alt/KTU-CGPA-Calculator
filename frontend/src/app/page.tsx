
"use client";

import { useState } from "react";
import {
  GraduationCap,
  BookOpen,
  Target,
  Layers,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

import CalculatorCard from "../components/CalculatorCard";

export default function Home() {
  const [semester, setSemester] = useState(1);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Hero Section */}

        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-950 via-blue-900 to-indigo-700 p-8 text-white shadow-xl sm:p-12">

          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/5" />
          <div className="absolute -bottom-24 right-20 h-64 w-64 rounded-full bg-white/5" />

          <div className="relative grid items-center gap-8 md:grid-cols-2">

            <div>
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm">
                <Sparkles size={16} />
                Your Academic Companion
              </div>

              <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
                Your Grades.
                <br />
                Your Progress.
              </h1>

              <p className="mt-5 max-w-lg text-lg leading-relaxed text-blue-100">
                Calculate your SGPA and CGPA easily.
                Understand your academic performance
                and plan your next semester with confidence.
              </p>

              <div className="mt-6 flex flex-wrap gap-4 text-sm text-blue-100">
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={18} />
                  Easy to use
                </span>

                <span className="flex items-center gap-2">
                  <CheckCircle2 size={18} />
                  Semester-wise
                </span>
              </div>
            </div>

            <div className="hidden justify-center md:flex">
              <div className="rounded-full border border-white/20 bg-white/10 p-12">
                <GraduationCap
                  size={130}
                  strokeWidth={1.2}
                />
              </div>
            </div>

          </div>
        </section>

        {/* Welcome Section */}

        <section className="mt-10">
          <h2 className="text-3xl font-bold text-slate-900">
            Welcome, Student!
          </h2>

          <p className="mt-2 text-slate-500">
            Select your semester and choose a calculator
            to get started.
          </p>
        </section>

        {/* Semester Selection */}

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-900">
              <Layers size={26} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Select Your Semester
              </h2>

              <p className="text-sm text-slate-500">
                Choose your current academic semester.
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-4 gap-3 sm:grid-cols-8">

            {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
              <button
                key={sem}
                type="button"
                aria-pressed={semester === sem}
                onClick={() => setSemester(sem)}
                className={`rounded-xl border px-3 py-4 font-semibold transition-all duration-200 ${
                  semester === sem
                    ? "border-blue-900 bg-blue-900 text-white shadow-md"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-400 hover:bg-blue-50"
                }`}
              >
                S{sem}
              </button>
            ))}

          </div>

          <div className="mt-5 flex items-center gap-2 text-sm font-medium text-blue-900">
            <CheckCircle2 size={18} />
            Semester {semester} selected
          </div>

        </section>

        {/* Calculator Cards */}

        <section className="mt-8 grid gap-6 md:grid-cols-2">

          <CalculatorCard
            title="SGPA Calculator"
            description="Calculate your Semester Grade Point Average using your subject credits and obtained grades."
            href={`/sgpa?semester=${semester}`}
            type="sgpa"
          />

          <CalculatorCard
            title="CGPA Calculator"
            description="Calculate your Cumulative Grade Point Average across your completed semesters."
            href="/cgpa"
            type="cgpa"
          />

        </section>

        {/* Features Section */}

        <section className="mt-12">

          <h2 className="text-center text-2xl font-bold text-slate-900">
            Designed for KTU Students
          </h2>

          <p className="mt-2 text-center text-slate-500">
            Simple tools for understanding your academic results.
          </p>

          <div className="mt-6 grid gap-5 sm:grid-cols-3">

            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center">
              <BookOpen
                size={32}
                className="mx-auto text-blue-900"
              />

              <h3 className="mt-4 font-bold text-slate-900">
                KTU Grading
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Designed for the KTU academic grading system.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center">
              <Layers
                size={32}
                className="mx-auto text-blue-900"
              />

              <h3 className="mt-4 font-bold text-slate-900">
                All 8 Semesters
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Select from Semester 1 to Semester 8.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center">
              <Target
                size={32}
                className="mx-auto text-blue-900"
              />

              <h3 className="mt-4 font-bold text-slate-900">
                Academic Planning
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Understand your results and plan your academic goals.
              </p>
            </div>

          </div>

        </section>

      </div>
    </main>
  );
}
