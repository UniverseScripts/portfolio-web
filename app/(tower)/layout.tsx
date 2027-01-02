import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import "./tower.css";

const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"], display: "swap" });

export const metadata: Metadata = { title: "The lift", robots: { index: false } };

/**
 * Runs before the first paint. With `tall` the opening gets its way for scrolling. Visitors who asked their system for
 * less motion get still pictures; so does everybody whose computer was too slow on this visit, or whose drawing code
 * never arrives. If it is only late, it can still take over. After Pause the page keeps its length, because the browser
 * counts in pixels when it brings somebody back to their place after a reload. A failed drawing
 * left a shorter opening on this history entry. Keep that height until scroll restoration finishes.
 */
const BEFORE = `(function(h,m){try{m=sessionStorage.getItem("motion")}catch(e){}
if(m?m!=="still":!matchMedia("(prefers-reduced-motion: reduce)").matches){
if(history.state?.shortOpening)h.classList.add("still","late");else h.classList.add("tall");
m==="off"&&h.classList.add("paused");
setTimeout(function(){if(!h.classList.contains("drawn")){h.classList.add("still","late");scrollY||h.classList.remove("tall")}},6000)}
else{h.classList.add("still");if(!scrollY&&!location.hash){
h.classList.add("before-scroll");addEventListener("scroll",function(){h.classList.remove("before-scroll")},{once:true})}}})(document.documentElement)`;

export default function TowerLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={archivo.variable} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: BEFORE }} />
        {children}
      </body>
    </html>
  );
}
