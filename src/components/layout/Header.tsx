"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";

const NAV_LINKS = [
  { name: "Home", href: "/" },
  { name: "Projects", href: "/projects" },
  { name: "About", href: "/about" },
  { name: "Contact", href: "/contact" },
];

interface HeaderProps {
  name: string;
  role: string;
  resumeUrl?: string | null;
}

export function Header({ name, role, resumeUrl }: HeaderProps) {
  // null on the home page. usePathname can report "/index" there on Vercel.
  const segment = useSelectedLayoutSegment();

  // The negative margin lets each page's black top run up behind the bar
  return (
    <header className="sticky top-0 z-40 -mb-16 border-b border-white/15 bg-ink text-white">
      <div className="wrap flex h-16 items-center justify-between gap-4">
        {/* Phones have no room for this; "Home" covers it there */}
        <Link href="/" className="hidden font-semibold whitespace-nowrap sm:block">
          {/* The home page already shows the name as its headline */}
          {segment === null ? role : name}
        </Link>

        <nav aria-label="Main" className="flex w-full items-center justify-between sm:w-auto sm:gap-8">
          {NAV_LINKS.map((link) => {
            const isActive = link.href === `/${segment ?? ""}`;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={`py-3 underline-offset-[6px] hover:underline ${
                  isActive ? "underline decoration-2" : ""
                }`}
              >
                {link.name}
              </Link>
            );
          })}
          {resumeUrl && (
            <a
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="py-3 underline-offset-[6px] hover:underline"
            >
              CV
            </a>
          )}
        </nav>
      </div>
    </header>
  );
}
