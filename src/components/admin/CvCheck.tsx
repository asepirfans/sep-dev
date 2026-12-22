"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/** Shows a to-do line when the CV button on the site leads nowhere. */
export function CvCheck({ resumeUrl }: { resumeUrl?: string | null }) {
  const [broken, setBroken] = useState(!resumeUrl);

  useEffect(() => {
    // Files on other hosts were uploaded here or pasted by hand; only the local path can be probed reliably
    if (!resumeUrl?.startsWith("/")) return;
    let current = true;
    fetch(resumeUrl, { method: "HEAD" })
      .then((res) => current && setBroken(!res.ok))
      .catch(() => {});
    return () => {
      current = false;
    };
  }, [resumeUrl]);

  if (!broken) return null;
  return (
    <li className="border-t border-line">
      <Link href="/admin/about#cv" className="todo group">
        <span className="font-semibold group-hover:underline">CV</span>
        <span>The CV button does not open a file</span>
      </Link>
    </li>
  );
}
