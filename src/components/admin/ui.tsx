"use client";

import { useEffect, useId } from "react";

interface FieldProps {
  label: string;
  hint?: React.ReactNode;
  error?: string;
  className?: string;
}

/** Label, hint, control and error, tied together for screen readers. */
function useField({ hint, error }: Pick<FieldProps, "hint" | "error">) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return { id, control: { id, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy } };
}

function FieldFrame({ id, label, hint, error, className, children }: FieldProps & { id: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="block font-semibold">
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-soft">
          {hint}
        </p>
      )}
      <div className="mt-1.5">{children}</div>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm font-semibold text-alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function TextField({
  label, hint, error, className, ...input
}: FieldProps & Omit<React.ComponentProps<"input">, "className">) {
  const { id, control } = useField({ hint, error });
  return (
    <FieldFrame id={id} label={label} hint={hint} error={error} className={className}>
      <input type="text" {...input} {...control} className="field" />
    </FieldFrame>
  );
}

export function TextArea({
  label, hint, error, className, ...input
}: FieldProps & Omit<React.ComponentProps<"textarea">, "className">) {
  const { id, control } = useField({ hint, error });
  return (
    <FieldFrame id={id} label={label} hint={hint} error={error} className={className}>
      <textarea rows={4} {...input} {...control} className="field field-area" />
    </FieldFrame>
  );
}

export function SelectField({
  label, hint, error, className, children, ...input
}: FieldProps & Omit<React.ComponentProps<"select">, "className">) {
  const { id, control } = useField({ hint, error });
  return (
    <FieldFrame id={id} label={label} hint={hint} error={error} className={className}>
      <select {...input} {...control} className="field">
        {children}
      </select>
    </FieldFrame>
  );
}

export function Switch({
  label, checked, onChange, disabled, name,
}: {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
  /** What the switch belongs to, for screen readers: "On site, Project name". */
  name?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={name ? `${label}, ${name}` : undefined}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="switch"
    >
      <span aria-hidden="true" className="switch-track" />
      {label}
    </button>
  );
}

/** Heading on the left, fields on the right. */
export function FormSection({
  id, title, note, children,
}: {
  id?: string;
  title: string;
  note?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="grid scroll-mt-32 gap-x-12 gap-y-6 border-t border-line py-10 lg:grid-cols-[15rem_1fr]">
      <div>
        <h2>{title}</h2>
        {note && <p className="mt-2 text-sm text-soft">{note}</p>}
      </div>
      <div className="min-w-0 space-y-6">{children}</div>
    </section>
  );
}

export type Notice = { type: "success" | "error"; text: string } | null;

/** Stays at the bottom of the screen, so saving is always one tap away. */
export function SaveBar({
  dirty, saving, notice, label = "Save", children,
}: {
  dirty: boolean;
  saving: boolean;
  notice: Notice;
  label?: string;
  children?: React.ReactNode;
}) {
  const text = dirty && notice?.type !== "error" ? "Unsaved changes" : notice?.text;
  return (
    <div className="sticky bottom-4 z-30 flex min-h-16 flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-2xl bg-ink py-2.5 pr-2.5 pl-5 text-white">
      <p role="status" className={notice?.type === "error" ? "font-semibold" : ""}>
        {text ?? "No changes yet"}
      </p>
      <div className="ml-auto flex items-center gap-5">
        {children}
        <button type="submit" disabled={saving} className="abtn abtn-invert">
          {saving ? "Saving…" : label}
        </button>
      </div>
    </div>
  );
}

/** Asks before leaving while there are unsaved changes. */
export function useLeaveWarning(dirty: boolean): void {
  useEffect(() => {
    if (!dirty) return;

    const onUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    // In-app links never fire beforeunload
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest("a");
      if (!link || link.target === "_blank" || link.getAttribute("href")?.startsWith("#")) return;
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (!window.confirm("Leave without saving your changes?")) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", onUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [dirty]);
}
