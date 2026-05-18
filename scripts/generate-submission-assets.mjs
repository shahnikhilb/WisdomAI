import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const submissionDir = path.join(root, "submission");
const assetsDir = path.join(submissionDir, "assets");
const deckHtml = path.join(submissionDir, "wisdomai-hackathon-deck.html");
const deckPdf = path.join(submissionDir, "wisdomai-hackathon-deck.pdf");
const coverPng = path.join(assetsDir, "wisdomai-cover.png");
const coverLarge = path.join(assetsDir, "wisdomai-cover-1920x1080.png");
const coverHtml = path.join(assetsDir, "wisdomai-cover-source.html");
const chrome = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const run = promisify(execFile);

await fs.mkdir(assetsDir, { recursive: true });

await fs.rm(deckPdf, { force: true });
await fs.rm(coverPng, { force: true });
await fs.rm(coverLarge, { force: true });

const source = await fs.readFile(deckHtml, "utf8");
const coverSource = source.replace("</style>", ".slide:not(:first-of-type){display:none}.deck{width:1280px}</style>");
await fs.writeFile(coverHtml, coverSource);

await run(chrome, [
  "--headless=new",
  "--disable-gpu",
  "--no-first-run",
  "--print-to-pdf-no-header",
  `--print-to-pdf=${deckPdf}`,
  `file:///${deckHtml.replaceAll("\\", "/")}`
]);

await run(chrome, [
  "--headless=new",
  "--disable-gpu",
  "--no-first-run",
  "--window-size=1280,720",
  "--force-device-scale-factor=1.5",
  `--screenshot=${coverLarge}`,
  `file:///${coverHtml.replaceAll("\\", "/")}`
]);

await fs.copyFile(coverLarge, coverPng);
await fs.rm(coverHtml, { force: true });

console.log(`Created ${deckPdf}`);
console.log(`Created ${coverPng}`);
console.log(`Created ${coverLarge}`);
