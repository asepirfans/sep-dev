"use client";

import { useEffect } from "react";

export default function AdminError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="max-w-[50ch]">
      <h1>Could not load your data</h1>
      <p className="mt-4 mb-6">The database did not answer. Nothing was changed or lost.</p>
      <button type="button" onClick={() => retry()} className="abtn abtn-solid">
        Try again
      </button>
    </div>
  );
}
