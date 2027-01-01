import type { ReactNode } from "react";

/** A stone in the footer that opens the plate with the same id. The browser does it, so it also works without JavaScript. */
export function Opener({ plate, children }: { plate: string; children: ReactNode }) {
  return (
    <button type="button" popoverTarget={plate}>
      {children}
    </button>
  );
}

/** A marble plate with something to read. It closes with its button, with Escape, and with a click beside it. */
export function Plate({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <div className="plate" id={id} popover="auto" role="dialog" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>{title}</h2>
      <button type="button" className="close" popoverTarget={id} popoverTargetAction="hide" aria-label="Close">
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="m5 5 10 10M15 5 5 15" />
        </svg>
      </button>
      <div className="reading">{children}</div>
    </div>
  );
}
