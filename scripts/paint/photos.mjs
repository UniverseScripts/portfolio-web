// Pictures that nobody has to paint, because they exist: scans of the certificates, and the portrait. They only become
// smaller here. What a scan shows is never changed.
import fs from "node:fs";

const SCANS = "public/static/certificates/";
export const PHOTOS = {
  portrait: { from: "public/static/portrait-576.webp", cut: { left: 0, top: 6, width: 576, height: 576 }, width: 576, quality: 62 },
};
for (const file of fs.readdirSync(new URL(`../../${SCANS}`, import.meta.url)).filter((f) => f.endsWith(".png"))) {
  const id = file.slice(0, -4);
  PHOTOS[`scan-${id}`] = { from: SCANS + file, width: 1600, quality: 64 };
  PHOTOS[`scan-${id}-small`] = { from: SCANS + file, width: 520, quality: 58 };
}
