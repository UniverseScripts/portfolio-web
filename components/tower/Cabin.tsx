/** An eight-pointed star as one shape, from -1 to 1. */
const STAR = Array.from({ length: 16 }, (_, i) => {
  const r = i % 2 ? 0.26 : i % 4 ? 0.62 : 1;
  const a = (i / 16) * 2 * Math.PI;
  return `${(Math.sin(a) * r).toFixed(3)},${(-Math.cos(a) * r).toFixed(3)}`;
}).join(" ");

export function CabinStar() {
  return (
    <svg className="emblem" viewBox="-1 -1 2 2" aria-hidden="true">
      <polygon points={STAR} />
    </svg>
  );
}

/** What the lift looks like: a yellow button with the star on it. */
export function Cabin({ label, next }: { label: string; next?: string }) {
  return (
    <>
      <CabinStar />
      <span className="sign" data-t="sign">
        {label}
      </span>
      {next && <span className="sr" data-t="next">{`: ${next}`}</span>}
    </>
  );
}
