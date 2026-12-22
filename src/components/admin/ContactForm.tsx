"use client";

import { useState } from "react";
import { FormSection, SaveBar, TextArea, TextField, useLeaveWarning, type Notice } from "@/components/admin/ui";
import { updateProfileSettingsAction } from "@/lib/actions/settings";

const FIELDS = ["name", "title", "availability", "email", "phone", "location", "linkedin", "github"] as const;
type ContactData = Record<(typeof FIELDS)[number], string>;

export function ContactForm({ profile }: { profile: Partial<Record<string, unknown>> }) {
  const [data, setData] = useState(
    () => Object.fromEntries(FIELDS.map((key) => [key, String(profile[key] ?? "")])) as ContactData
  );
  const [saved, setSaved] = useState(data);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  const dirty = FIELDS.some((key) => data[key] !== saved[key]);
  useLeaveWarning(dirty);

  const bind = (key: keyof ContactData) => ({
    value: data[key],
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setData({ ...data, [key]: event.target.value });
      setNotice(null);
    },
  });

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const res = await updateProfileSettingsAction(data);
      if (res.success) setSaved(data);
      setNotice(
        res.success ? { type: "success", text: "Saved" } : { type: "error", text: "Not saved. Try again in a moment." }
      );
    } catch {
      setNotice({ type: "error", text: "Not saved. Could not reach the server." });
    }
    setSaving(false);
  };

  return (
    <form onSubmit={handleSubmit}>
      <h1 className="mb-10">Contact</h1>

      <FormSection title="You">
        <div className="grid items-end gap-6 sm:grid-cols-2">
          <TextField label="Name" required {...bind("name")} />
          <TextField label="Job title" hint="Shown at the top of the home page" required {...bind("title")} />
        </div>
        <TextArea label="Availability" hint="The large sentence in the footer" rows={2} {...bind("availability")} />
      </FormSection>

      <FormSection title="Ways to reach you" note="Leave a field empty to hide it.">
        <div className="grid gap-6 sm:grid-cols-2">
          <TextField label="Email" type="email" required {...bind("email")} />
          <TextField label="WhatsApp" type="tel" placeholder="+62 812 3456 7890" {...bind("phone")} />
          <TextField label="LinkedIn" type="url" placeholder="https://linkedin.com/in/…" {...bind("linkedin")} />
          <TextField label="GitHub" type="url" placeholder="https://github.com/…" {...bind("github")} />
          <TextField label="Location" {...bind("location")} />
        </div>
      </FormSection>

      <SaveBar dirty={dirty} saving={saving} notice={notice} />
    </form>
  );
}
