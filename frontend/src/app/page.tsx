"use client";

import { useState } from "react";
import Link from "next/link";

export default function Home() {
  const [semester, setSemester] = useState("Semester 1");

  return (
    <main className="min-h-screen bg-slate-100 p-6">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <header className="rounded-xl bg-blue-900 p-8 text-white">
          <h1 className="text-3xl font-bold">
            KTU CGPA Calculator
          </h1>
          <p className="mt-2 text-blue-100">
            Calculate your SGPA and CGPA easily
          </p>
        </header>

        {/* Welcome */}
        <section className="mt-8">
          <h2 className="text-2xl font-semibold text-slate-800">
            Welcome!
          </h2>
          <p className="mt-2 text-slate-600">
            Select your semester to get started.
          </p>
        </section>

        {/* Semester Selection */}
        <section className="mt-6 rounded-xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-800">
            Select Semester
          </h2>

          <select
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
            className="mt-4 w-full rounded-lg border border-slate-300 p-3 text-slate-800"
          >
            {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
              <option key={sem} value={`Semester ${sem}`}>
                Semester {sem}
              </option>
            ))}
          </select>

          <p className="mt-4 text-slate-600">
            Selected: {semester}
          </p>
        </section>

        {/* Calculator Options */}
        <section className="mt-6 grid gap-6 sm:grid-cols-2">

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <h3 className="text-xl font-semibold text-blue-900">
              SGPA Calculator
            </h3>
            <p className="mt-2 text-slate-600">
              Calculate your semester grade point average.
            </p>
          <Link
  href={`/sgpa?semester=${semester.split(" ")[1]}`}
  className="mt-5 inline-block rounded-lg bg-blue-900 px-5 py-3 text-white hover:bg-blue-800"
>
  Calculate SGPA
</Link>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <h3 className="text-xl font-semibold text-blue-900">
              CGPA Calculator
            </h3>
            <p className="mt-2 text-slate-600">
              Calculate your cumulative grade point average.
            </p>
           <Link
  href="/cgpa"
  className="mt-5 inline-block rounded-lg bg-blue-900 px-5 py-3 text-white hover:bg-blue-800"
>
  Calculate CGPA
</Link>
          </div>

        </section>

        <footer className="mt-10 text-center text-sm text-slate-500">
          KTU CGPA Calculator | B.Tech 2019 Scheme
        </footer>

      </div>
    </main>
  );
}