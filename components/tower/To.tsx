import type { ComponentProps } from "react";

/** A link. Every page of this site begins with its own drawing, so the browser loads it, and nothing is left of the last one. */
export function To({ href, children, ...rest }: { href: string } & Omit<ComponentProps<"a">, "href">) {
  return (
    <a href={href} rel={href.startsWith("http") ? "me noopener" : undefined} {...rest}>
      {children}
    </a>
  );
}
