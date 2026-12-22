"use client";

import { useState } from "react";
import { SelectField, TextField } from "@/components/admin/ui";
import type { Technology } from "@/db/schema";
import { createTechnologyAction } from "@/lib/actions/technologies";

const GROUPS = [
  "Automation & Hardware",
  "Software & AI",
  "Databases & Cloud",
  "Industrial IoT & Protocols",
  "Web & Frontend",
  "Languages & Frameworks",
];

export const technologyGroup = (technology: Technology) => technology.category || "Other";

/** Adds a skill right away. Sits inside larger forms, so it is not a form of its own. */
export function AddTechnology({ onAdded }: { onAdded: (technology: Technology) => void }) {
  const [name, setName] = useState("");
  const [group, setGroup] = useState(GROUPS[0]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const add = async () => {
    if (!name.trim() || busy) return;
    setBusy(true);
    setError(undefined);
    try {
      const res = await createTechnologyAction({ name, category: group });
      if (res.success && res.technology) {
        onAdded(res.technology);
        setName("");
      } else {
        setError("Not added. Try again in a moment.");
      }
    } catch {
      setError("Not added. Could not reach the server.");
    }
    setBusy(false);
  };

  return (
    <div className="grid items-end gap-4 sm:grid-cols-[1fr_1fr_auto]">
      <TextField
        label="Add a skill"
        value={name}
        error={error}
        onChange={(event) => setName(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== "Enter") return;
          // Enter would save the whole page
          event.preventDefault();
          add();
        }}
      />
      <SelectField label="Group" value={group} onChange={(event) => setGroup(event.target.value)}>
        {GROUPS.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </SelectField>
      <button type="button" disabled={busy || !name.trim()} onClick={add} className="abtn justify-self-start">
        {busy ? "Adding…" : "Add"}
      </button>
    </div>
  );
}
