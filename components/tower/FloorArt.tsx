import type { CSSProperties } from "react";
import { PICTURES } from "@/content/tower-pictures";
import type { Exhibit, Level } from "@/tower/gallery";
import { boxOf, cutOf } from "@/tower/places";
import { Picture } from "./Picture";

type Props = {
  n: Exclude<Level, 0> | 8;
  picture: string;
  /** Inner pages load their one moving room. In the lift the engine drives all eight. */
  room?: string;
  exhibit?: Exhibit;
};

/** Hold the same camera on either side of a door, including the closer cut on phones. */
export function FloorArt({ n, picture, room, exhibit }: Props) {
  const rest = exhibit ? PICTURES[`pose-${exhibit}`] : PICTURES[`rest-${n}`];
  const box = boxOf(n);
  const cut = cutOf(n);
  const place = {
    "--cut-x": ((box.x - cut.x) * cut.z).toFixed(2),
    "--cut-y": ((box.y - cut.y) * cut.z).toFixed(2),
    "--cut-w": (box.w * cut.z).toFixed(2),
    "--cut-h": (box.h * cut.z).toFixed(2),
    "--furniture": exhibit && `url(${PICTURES[`exhibit-${exhibit}`].src})`,
  } as CSSProperties;
  return (
    <>
      {/* Keep the description in the accessibility tree while the picture waits below the fold. */}
      <div className="mural" role="img" aria-label={picture}>
        <Picture
          className="picture"
          wide={[`floor-${n}`, `floor-${n}-large`]}
          phone={`phone-${n}`}
          phoneSize="min(100vw, max(390px, 58.7vh))"
          alt=""
          now={!!room}
        />
      </div>
      <div className={exhibit ? "room furnished" : "room"} style={place}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="rest" src={rest.src} width={rest.width} height={rest.height} alt="" loading="lazy" />
        <canvas
          className="moving"
          data-t="moving"
          data-floor={room ? undefined : n}
          data-room={room}
          data-wide={room ? box.w : undefined}
          aria-hidden="true"
        />
        {!room && <span className="dark" />}
      </div>
    </>
  );
}
