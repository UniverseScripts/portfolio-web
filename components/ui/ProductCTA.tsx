import { To } from "@/components/tower/To";

interface ProductCTAProps {
  title: string;
  description: string;
  /** gumroad.com/l/<id> or stub #gumroad-<id> */
  url: string;
}

export function ProductCTA({ title, description, url }: ProductCTAProps) {
  const isStub = url.startsWith("#gumroad-");

  return (
    <aside aria-label={`Related product: ${title}`} className="slab related">
      <p>Related product</p>
      <h2>{title}</h2>
      <p>{description}</p>
      {/*
        A stub is not a link: an unavailable product must not be focusable or announced
        as a purchase.
      */}
      {isStub ? (
        <span>Coming soon</span>
      ) : (
        <To href={url} target="_blank" rel="noopener noreferrer">
          Get {title}
        </To>
      )}
    </aside>
  );
}
