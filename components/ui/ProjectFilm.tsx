import type { ProjectFilm as ProjectFilmData } from "@/content/types";

/**
 * A project's own brand still, and — only when the film is public — one labelled link out.
 *
 * Never an embed and never a play button (truth file §11.28): the films narrate demo and
 * simulated figures, and rule 3 keeps those off the page. The poster is not a control; the
 * only control is the text link, whose label (type-checked to say "simulated data") is its
 * accessible name (2.5.3). The poster keeps the project's own colours inside the image, so
 * no brand colour ever becomes a site token (rule 11).
 */
export function ProjectFilm({ film, title }: { film: ProjectFilmData; title: string }) {
  return (
    <section aria-label={film.url ? `${title}: film` : `${title}: brand`}>
      <figure className="m-0">
        <div className="card overflow-hidden p-0">
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, pre-sized WebP */}
          <img
            src={film.poster}
            alt={film.posterAlt}
            width={1280}
            height={720}
            loading="lazy"
            decoding="async"
            className="block h-auto w-full"
          />
        </div>
        {film.url && (
          <figcaption className="mt-3 text-[15px]">
            <a href={film.url} target="_blank" rel="noopener noreferrer">
              {film.label}
              <span aria-hidden="true"> ↗</span>
            </a>
          </figcaption>
        )}
      </figure>
    </section>
  );
}
