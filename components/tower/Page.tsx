import type { CSSProperties, ReactNode } from "react";
import { Bar } from "./Bar";
import { Footer } from "./Footer";
import { Inside } from "./Inside";

interface Props {
  at?: "projects" | "about";
  /** the floor to which this page belongs, counted from 1 */
  floor?: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}
/** A page that one reaches from the lift. */
export function Page({ at, floor, className = "", style, children }: Props) {
  return (
    <div className={`tower page ${className}`} style={style} id="top">
      <a className="skip" href="#main">
        Skip to the content
      </a>
      <Bar at={at} floor={floor} inside />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <Footer />
      <Inside />
    </div>
  );
}
