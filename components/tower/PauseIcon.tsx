/** Two bars or a triangle. tower.css shows the one for what the button does now. */
export function PauseIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path className="bars" d="M5.5 4h3.2v12H5.5zM11.3 4h3.2v12h-3.2z" />
      <path className="play" d="M6.5 3.6 16 10l-9.5 6.4z" />
    </svg>
  );
}
