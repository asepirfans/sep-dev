"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAdminAction } from "@/lib/actions/auth";

const NAV_LINKS = [
  { name: "Overview", href: "/admin" },
  { name: "Projects", href: "/admin/projects" },
  { name: "About", href: "/admin/about" },
  { name: "Contact", href: "/admin/settings" },
];

export function AdminHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 bg-ink text-white">
      <div className="admin-wrap flex flex-wrap items-center justify-between gap-x-10">
        <p className="py-4 font-bold">Admin</p>
        <nav
          aria-label="Admin"
          className="order-last flex w-full justify-between border-t border-white/15 sm:order-none sm:mr-auto sm:w-auto sm:gap-7 sm:border-0"
        >
          {NAV_LINKS.map((link) => {
            const isActive =
              pathname === link.href || (link.href !== "/admin" && pathname.startsWith(`${link.href}/`));
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={`py-3 underline-offset-[6px] hover:underline sm:py-4 ${
                  isActive ? "underline decoration-2" : "text-white/75 hover:text-white"
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </nav>
        <div className="flex gap-6">
          <a href="/" target="_blank" className="py-4 underline-offset-[6px] hover:underline">
            View site
          </a>
          <form action={logoutAdminAction}>
            <button type="submit" className="cursor-pointer py-4 underline-offset-[6px] hover:underline">
              Log out
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
