"use client";

import { useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { To } from "@/components/tower/To";
import type { CertificationSchema } from "@/content/types";

interface CertificateViewerProps {
  cert: CertificationSchema;
  size: { width: number; height: number };
}

export function CertificateViewer({ cert, size }: CertificateViewerProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLAnchorElement>(null);
  const [scan, setScan] = useState<"closed" | "loading" | "ready" | "unavailable">("closed");
  const [zoom, setZoom] = useState(false);
  const [previewFailed, setPreviewFailed] = useState(false);
  const original = `/static/certificates/${cert.id}.png`;
  const preview = `/static/certificates/preview/${cert.id}.avif`;
  const alt = `Scan of ${cert.title} issued by ${cert.authority}`;

  // A cached failure or a blocked image can precede React's error listener.
  function checkPreview(image: HTMLImageElement | null) {
    if (image?.complete && !image.naturalWidth) setPreviewFailed(true);
  }

  // The ordinary link still opens the original without scripts or in a new tab.
  function expand(event: MouseEvent<HTMLAnchorElement>) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !dialog.current?.showModal) return;
    event.preventDefault();
    dialog.current.showModal();
    setScan("loading");
  }

  function keepFocus(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== "Tab") return;
    const items = event.currentTarget.querySelectorAll<HTMLElement>("button, [tabindex='0']");
    const first = items[0];
    const last = items[items.length - 1];
    if (document.activeElement === (event.shiftKey ? first : last)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  }

  return (
    <figure className="scan leaf">
      <To
        ref={trigger}
        className="scan-frame"
        href={original}
        onClick={expand}
        aria-label={`Expand scan of ${cert.title}`}
        aria-haspopup="dialog"
      >
        {previewFailed ? (
          <span className="unavailable">Image unavailable</span>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element -- a pre-sized view of the uncropped scan
          <img ref={checkPreview} src={preview} {...size} alt={alt} onError={() => setPreviewFailed(true)} />
        )}
        <span className="expand">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <circle cx="10" cy="10" r="7" />
            <path d="m15 15 6 6M7 10h6m-3-3v6" />
          </svg>
          Expand scan
        </span>
      </To>
      <dialog
        ref={dialog}
        className="scan-dialog"
        aria-label={`Full scan of ${cert.title}`}
        aria-modal="true"
        onKeyDown={keepFocus}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        onClose={() => {
          setScan("closed");
          setZoom(false);
          trigger.current?.focus({ preventScroll: true });
        }}
      >
        <div className="scan-tools">
          <button type="button" onClick={() => dialog.current?.close()}>Close</button>
          {scan === "ready" && (
            <button type="button" onClick={() => setZoom(!zoom)}>{zoom ? "Fit to window" : "Zoom in"}</button>
          )}
        </div>
        {scan === "unavailable" && (
          <p className="unavailable" role="status">Image unavailable</p>
        )}
        {(scan === "loading" || scan === "ready") && (
          <div
            className="scan-view"
            data-zoom={zoom || undefined}
            tabIndex={zoom ? 0 : undefined}
            role="region"
            aria-label="Certificate scan"
            onClick={(event) => {
              if (event.target === event.currentTarget) dialog.current?.close();
            }}
          >
            {scan === "loading" && <span role="status">Loading scan…</span>}
            {/* eslint-disable-next-line @next/next/no-img-element -- fetch the original only after activation */}
            <img
              src={original}
              alt={alt}
              hidden={scan === "loading"}
              onLoad={() => setScan("ready")}
              onError={() => setScan("unavailable")}
            />
          </div>
        )}
      </dialog>
    </figure>
  );
}
