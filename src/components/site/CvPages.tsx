"use client";

import { useEffect, useRef, useState } from "react";

const LINE_WIDTH = 1600; // px a page is drawn at, sharp enough to zoom in on a phone

/** Draws every page of a PDF as a sheet of paper that slides out of a printer slot. */
export function CvPages({ url }: { url: string }) {
  const listRef = useRef<HTMLOListElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");

  useEffect(() => {
    const list = listRef.current!;
    let cancelled = false;
    let close = () => {};

    const load = async () => {
      // The legacy build also runs in browsers a few years old
      const pdf = await import("pdfjs-dist/legacy/build/pdf.mjs");
      pdf.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).href;
      const task = pdf.getDocument({ url });
      close = () => void task.destroy();
      if (cancelled) return close();
      const file = await task.promise;

      for (let number = 1; number <= file.numPages; number++) {
        const page = await file.getPage(number);
        const natural = page.getViewport({ scale: 1 });
        const viewport = page.getViewport({ scale: LINE_WIDTH / natural.width });
        const canvas = document.createElement("canvas");
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvas, viewport }).promise;
        const content = await page.getTextContent();
        if (cancelled) return;

        canvas.setAttribute("aria-hidden", "true");
        const text = document.createElement("p");
        text.className = "sr-only";
        text.textContent = content.items.map((item) => ("str" in item ? item.str : "")).join(" ");
        const sheet = document.createElement("div");
        sheet.className = "cv-sheet";
        sheet.style.animationDelay = `${(number - 1) * 220}ms`;
        sheet.append(canvas, text);
        const item = document.createElement("li");
        item.className = "cv-slot";
        item.append(sheet);
        list.append(item);
        setState("ready");
      }
    };
    load().catch((error) => {
      if (cancelled) return;
      console.error("The CV could not be shown:", error);
      setState(list.childElementCount ? "ready" : "failed");
    });
    return () => {
      cancelled = true;
      close();
      list.replaceChildren();
    };
  }, [url]);

  return (
    <>
      {state !== "ready" && (
        <p role="status" className="text-lg text-white/70">
          {state === "loading" ? "Loading the CV…" : "The CV can’t be shown here. Download it instead."}
        </p>
      )}
      <ol ref={listRef} className="cv-pages" />
    </>
  );
}
