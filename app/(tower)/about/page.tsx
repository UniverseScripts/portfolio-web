import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { Ending } from "@/components/tower/Ending";
import { Page } from "@/components/tower/Page";
import { School } from "@/components/tower/School";
import { Story } from "@/components/tower/Story";
import { Who } from "@/components/tower/Who";
import { CV, HOME, PROJECTS } from "@/content/addresses";
import { EMAIL, GITHUB, GUMROAD, LINKEDIN, X } from "@/content/contact";
import { allProjects } from "@/content/projects";
import { PICTURES } from "@/content/tower-pictures";
import { MAZE, MAZE_EXIT } from "@/tower/rooms/maze-facts";
import "../inside.css";
import "../thread.css";
import "./about.css";

export const metadata: Metadata = {
  title: "About",
  description:
    "Yoshio Nomura, alias Asterios: an undergraduate AI student at UTS, co-founder of Pyrium, working from Ho Chi Minh City. His story, internship, contests and certificates.",
};

/** A quarter of a circle of thread: from the right, and then down. Thread 8.4 thick, 19 from its middle to the peg's. */
const TURN = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 23.2 23.2"><g fill="none"><path stroke="#6d4104" stroke-width="8.4" d="M23.2 4.2a19 19 0 0 0-19 19"/><path stroke="#ffc22e" stroke-width="6.4" d="M23.2 4.2a19 19 0 0 0-19 19"/><path stroke="#fff3c4" stroke-width="2" d="M23.2 2.8A20 20 0 0 0 3.3 23.2"/></g></svg>`,
)}")`;
const LOOK = {
  "--size": 2 * MAZE.r,
  "--exit": MAZE_EXIT.x.toFixed(2),
  "--turn": TURN,
  "--sky": `url(${PICTURES["about-sky"].src})`,
  "--plaster": `url(${PICTURES.plaster.src})`,
  "--marble": `url(${PICTURES.marble.src})`,
} as CSSProperties;

export default function AboutPage() {
  return (
    <Page at="about" className="about" style={LOOK}>
      <Who />
      <Story />
      <i className="ledge" aria-hidden="true" />
      <School />
      <Ending
        title="Write to me."
        lift={{ text: "Email me", href: `mailto:${EMAIL}` }}
        ways={[
          { text: "Back to the lift", href: HOME },
          { text: `All ${allProjects.length} projects`, href: PROJECTS },
          { text: "LinkedIn", href: LINKEDIN },
          { text: "GitHub", href: GITHUB },
          { text: "X", href: X },
          { text: "Gumroad", href: GUMROAD },
          { text: "CV (PDF)", href: CV },
        ]}
      />
    </Page>
  );
}
