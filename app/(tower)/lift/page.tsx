import { existsSync } from "node:fs";
import { join } from "node:path";
import { Tower } from "@/components/tower/Tower";
import { PICTURES } from "@/content/tower-pictures";

// This runs while the site is being built. A missing picture would leave a hole in the page that only a visitor notices.
const missing = Object.values(PICTURES).filter(({ src }) => !existsSync(join(process.cwd(), "public", src)));
if (missing.length) throw new Error(`Pictures of the tower are missing, "npm run paint" makes them: ${missing.map((p) => p.src).join(", ")}`);

export default function LiftPage() {
  return <Tower />;
}
