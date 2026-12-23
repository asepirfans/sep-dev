import type { Metadata } from "next";
import Link from "next/link";
import { HeroDots } from "@/components/site/HeroDots";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="site relative flex min-h-svh flex-1 flex-col justify-end overflow-hidden bg-ink text-white">
      <HeroDots broken />
      <div className="wrap pointer-events-none relative pt-[34svh] pb-10 sm:pb-14">
        <h1 className="intro-rise text-[clamp(3.25rem,10.2vw,11rem)] leading-[0.86] tracking-[-0.06em]">Page not found</h1>
        <div className="mt-8 flex flex-col items-start gap-6 sm:flex-row sm:items-end sm:justify-between">
          <p className="text-lg sm:text-xl">The link may be old, or the address mistyped.</p>
          <Link href="/" className="btn btn-solid pointer-events-auto">
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
