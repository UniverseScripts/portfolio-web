"use client";

import { useEffect, useRef, useState } from "react";

/*
 * The certificate viewer, generalised for /learning/ (branch `subject/43030` only).
 * `CertificateViewer` is left exactly as on `main` so merges from `main` stay clean; this
 * copy takes a src and labels instead of a certificate record. Same rules: the scan is the
 * evidence, so it is never cropped (thumbnail or expanded), focus is trapped in the dialog
 * and returned to the trigger, and a missing image looks missing (rule 7).
 */
interface ScanViewerProps {
  src: string;
  alt: string;
  /** Names the expand button and the dialog. */
  title: string;
  width: number;
  height: number;
}

export function ScanViewer({ src, alt, title, width, height }: ScanViewerProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [imageError, setImageError] = useState(false);

  const dialogRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isExpanded) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const trigger = triggerRef.current;

    const focusables = () =>
      Array.from(
        dialogRef.current?.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      );

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsExpanded(false);
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusables();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    focusables()[0]?.focus();

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
      (trigger ?? previouslyFocused)?.focus();
    };
  }, [isExpanded]);

  const image = (isModal: boolean) =>
    imageError ? (
      <div className="flex aspect-[1.414/1] w-full flex-col items-center justify-center gap-2 px-6 text-center">
        <span className="font-cond text-[15px] font-medium text-ink-2">Image unavailable</span>
        <p className="m-0 font-cond text-[14px] text-ink-2">This image could not be loaded. Expected at {src}.</p>
      </div>
    ) : (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={isModal ? "eager" : "lazy"}
        className={`block h-auto w-full object-contain ${isModal ? "max-h-[80vh]" : ""}`}
        onError={() => setImageError(true)}
      />
    );

  return (
    <>
      <button
        type="button"
        ref={triggerRef}
        onClick={() => setIsExpanded(true)}
        className="block w-full cursor-zoom-in rounded-inner border border-rule bg-sheet p-2 text-left transition-shadow hover:shadow-md hover:ring-1 hover:ring-rule-strong"
        aria-label={`Expand ${title}`}
        aria-haspopup="dialog"
      >
        {/* One frame for every thumbnail so the grid rows line up; object-contain, so nothing is cropped. */}
        <span className="flex aspect-[4/3] items-center justify-center overflow-hidden [&>img]:max-h-full [&>img]:w-auto">
          {image(false)}
        </span>
      </button>

      {isExpanded && (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={`${title} — full size`}
          className="animate-fadeIn fixed inset-0 z-50 flex items-center justify-center bg-ink/80 p-4"
          onClick={() => setIsExpanded(false)}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsExpanded(false);
            }}
            className="absolute right-5 top-5 z-50 rounded-[3px] bg-sheet px-3 py-1.5 font-cond text-[15px] text-ink hover:bg-paper focus-visible:outline-sheet"
          >
            Close
          </button>
          <div
            className="animate-scaleIn relative max-h-[88vh] w-full max-w-5xl overflow-y-auto rounded-card bg-sheet p-3"
            onClick={(e) => e.stopPropagation()}
          >
            {image(true)}
          </div>
        </div>
      )}
    </>
  );
}
