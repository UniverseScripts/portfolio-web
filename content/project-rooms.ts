import type { Exhibit, Level } from "@/tower/gallery";
import { HOME } from "./addresses";
import { floors } from "./tower";
import { WORD } from "@/tower/word";

/** Only the room itself changes. The planet and the return address stay with the floor. */
export const pictures = {
  roomie: "The broken halves of a token slide together on a brass rack. Their edges fit, completing a single star.",
  vora: "A hoist lowers the top drum of a marble column. The masons’ marks on the two stones meet.",
  "agentrisk-daas": "Dark shapes escape from Pandora’s jar. The lid falls back and one star still shines on the clay.",
  "local-rag-api": "A golden cord joins a marked entry in a catalogue to the matching scroll on a library shelf.",
  weatherise: "A bronze vane turns as gusts sweep past a model of the Tower of the Winds in Athens.",
  ignis: "A fire burns in a bronze bowl beneath the arch of Hestia’s hearth.",
  lantern: "An oil lamp lights up an order slip. The lines are checked one at a time.",
  diola: "A seed drops from a pomegranate into a brass cup. The other cup stays covered.",
} satisfies Record<Exhibit, string>;

export const floorName = (n: Level) => n === 0 ? "Roof" : WORD[n - 1].name;
export const backToLift = (n: Level) => `${HOME}#${n === 0 ? "top" : floors[n - 1].id}`;
