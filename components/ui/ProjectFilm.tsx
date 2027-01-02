import type { ProjectFilm as ProjectFilmData } from "@/content/types";
import { To } from "@/components/tower/To";

/**
 * Keep the project's colours inside the still. A public film gets one link below it.
 * The visible label also gives the link its accessible name and identifies the simulated data.
 */
export function ProjectFilm({ film, title }: { film: ProjectFilmData; title: string }) {
  return (
    <section className="poster" aria-label={film.url ? `${title}: film` : `${title}: brand`}>
      <figure>
        {/* eslint-disable-next-line @next/next/no-img-element -- static export, pre-sized WebP */}
        <img src={film.poster} alt={film.posterAlt} width={1280} height={720} loading="lazy" decoding="async" />
        {film.url && (
          <figcaption>
            <To href={film.url} target="_blank" rel="noopener noreferrer">
              {film.label}
              <span aria-hidden="true"> ↗</span>
            </To>
          </figcaption>
        )}
      </figure>
    </section>
  );
}
