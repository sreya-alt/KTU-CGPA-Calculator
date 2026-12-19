
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  GraduationCap,
  Home,
  Calculator,
  ChartNoAxesCombined,
  History,
} from "lucide-react";

const links = [
  { name: "Home", href: "/", icon: Home },
  { name: "SGPA", href: "/sgpa", icon: Calculator },
  { name: "CGPA", href: "/cgpa", icon: ChartNoAxesCombined },
  { name: "History", href: "/history", icon: History },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">

        <Link href="/" className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-900 p-3 text-white">
            <GraduationCap size={26} />
          </div>

          <div>
            <h1 className="text-xl font-bold text-blue-950">
              KTU Scholar
            </h1>

            <p className="text-xs text-slate-500">
              Academic Calculator
            </p>
          </div>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {links.map(({ name, href, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                pathname === href
                  ? "bg-blue-900 text-white"
                  : "text-slate-600 hover:bg-blue-50 hover:text-blue-900"
              }`}
            >
              <Icon size={18} />
              {name}
            </Link>
          ))}
        </div>

      </div>
    </nav>
  );
}
