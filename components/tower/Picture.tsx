import { PICTURES, type PictureName } from "@/content/tower-pictures";

/** The tower stands side by side with its words. In every other window the rooms have pictures of their own. */
export const WIDE = "(min-width: 1000px) and (min-height: 561px) and (min-aspect-ratio: 11/10)";
const NOT_WIDE = `not all and ${WIDE}`;
/** As wide as the tower: 1600 units, of which 844 fill the height of the window. */
const SIZE = "min(100vw, 189.6vh)";

const set = (...names: PictureName[]) => names.map((n) => `${PICTURES[n].src} ${PICTURES[n].width}w`).join(", ");

interface Props {
  wide: readonly [PictureName, PictureName];
  phone: PictureName;
  /** media query for the picture that isn't the wide one */
  when?: string;
  phoneSize?: string;
  alt: string;
  className?: string;
  now?: boolean;
}
export function Picture({ wide, phone, when = NOT_WIDE, phoneSize = "100vw", alt, className, now = false }: Props) {
  const { src, width, height } = PICTURES[wide[0]];
  return (
    <picture>
      <source media={when} srcSet={set(phone)} sizes={phoneSize} width={PICTURES[phone].width} height={PICTURES[phone].height} />
      <img
        src={src}
        srcSet={set(...wide)}
        sizes={SIZE}
        width={width}
        height={height}
        alt={alt}
        className={className}
        loading={now ? "eager" : "lazy"}
        fetchPriority={now ? "high" : undefined}
        decoding="async"
      />
    </picture>
  );
}
