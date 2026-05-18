import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const run = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const outDir = path.join(root, "submission");
const screenshotDir = path.join(outDir, "ppt-screenshots");
const buildDir = path.join(outDir, "pptx-build");
const pptxPath = path.join(outDir, "WisdomAI-Gemini-Hackathon-Presentation.pptx");
const zipPath = path.join(outDir, "WisdomAI-Gemini-Hackathon-Presentation.zip");
const chrome = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const baseUrl = process.env.WISDOMAI_URL || "http://localhost:3001";

const SLIDE_W = 12192000;
const SLIDE_H = 6858000;
const inch = 914400;
const emu = (n) => Math.round(n * inch);

const colors = {
  ink: "10203F",
  paper: "FFF4DE",
  soft: "FBF7EF",
  saffron: "F29A16",
  sage: "3F766C",
  muted: "6D7888",
  white: "FFFFFF",
  clay: "C7553D",
  line: "E7DCCB"
};

const screens = [
  ["dashboard", "/dashboard"],
  ["upload", "/upload"],
  ["library", "/library"],
  ["ask", "/ask"],
  ["security", "/security"],
  ["pricing", "/pricing"]
];

const slides = [
  {
    type: "title",
    title: "WisdomAI",
    subtitle: "Reviving ancient wisdom with Google Gemini",
    kicker: "Hackathon Submission",
    body: "A source-grounded multilingual RAG companion for uploading wisdom texts, asking modern life questions, and receiving answers only from the selected book.",
    image: "dashboard"
  },
  {
    type: "objectives",
    kicker: "Project Objectives",
    title: "Make wisdom texts accessible, trustworthy, and useful.",
    bullets: [
      ["Access", "Let users upload wisdom books and ask questions in natural language."],
      ["Grounding", "Answer only from the selected document with source references."],
      ["Multilingual learning", "Support users who prefer Hindi, Gujarati, English, or other languages."],
      ["Safety", "Detect poisoned documents before they enter the RAG pipeline."]
    ]
  },
  {
    type: "split",
    kicker: "Problem + Solution",
    title: "Generic AI can explain ancient texts, but it can also drift away from the source.",
    body: "WisdomAI solves this by building a private knowledge index per uploaded book, retrieving only relevant passages from that selected book, and asking Gemini to answer from that context.",
    callouts: ["Source-grounded answers", "Confidence indicators", "Graceful refusal when evidence is weak"],
    image: "dashboard"
  },
  {
    type: "screenshot",
    kicker: "Dashboard",
    title: "A private library makes the product feel immediately usable.",
    body: "The dashboard gives judges a quick view of uploaded books, books ready for Q&A, recent questions, and quarantined content.",
    image: "dashboard"
  },
  {
    type: "screenshot",
    kicker: "Upload Flow",
    title: "Users create a private knowledge index from their own wisdom texts.",
    body: "The prototype supports PDF, TXT, Markdown, and DOCX uploads, then prepares the book for document-specific retrieval.",
    image: "upload"
  },
  {
    type: "screenshot",
    kicker: "Library",
    title: "Every book stays isolated until the user selects it.",
    body: "Each document shows its language, upload date, indexed chunks, status, and actions to ask, reprocess, or delete.",
    image: "library"
  },
  {
    type: "screenshot",
    kicker: "Ask Wisdom",
    title: "The core demo moment is asking a life question and showing cited answers.",
    body: "Strong demo prompts include anger, compassion, discipline, non-violence, purpose, and stress, followed by a multilingual answer request.",
    image: "ask"
  },
  {
    type: "screenshot",
    kicker: "Responsible AI",
    title: "Quarantine mode blocks poisoned books before retrieval.",
    body: "A prompt-injection inspection layer scans extracted text and quarantines high-risk documents before they can enter RAG.",
    image: "security"
  },
  {
    type: "screenshot",
    kicker: "Business Model",
    title: "Simple pricing turns the prototype into a clear business concept.",
    body: "The starter research plan targets students, seekers, and small research groups exploring grounded wisdom texts.",
    image: "pricing"
  },
  {
    type: "architecture",
    kicker: "Technology",
    title: "The technical design keeps Gemini powerful, but constrained by evidence.",
    steps: [
      ["Upload", "PDF, DOCX, Markdown, TXT"],
      ["Extract + chunk", "Document text becomes retrievable passages"],
      ["Embed + retrieve", "Only selected-book chunks are searched"],
      ["Gemini answer", "Response is generated from retrieved context"],
      ["Cite + refuse", "Sources, confidence, and no-evidence fallback"]
    ]
  },
  {
    type: "score",
    kicker: "Why It Scores",
    title: "WisdomAI maps directly to the hackathon judging criteria.",
    items: [
      ["Application of Technology", "Gemini-ready RAG, embeddings, strict context control, document isolation."],
      ["Presentation", "A clean upload-to-answer demo with visible citations and multilingual behavior."],
      ["Business Value", "Education, libraries, cultural institutions, publishers, wellness, and research."],
      ["Originality", "Ancient-wisdom focus plus poisoned-book quarantine and graceful refusal behavior."]
    ]
  },
  {
    type: "thanks",
    title: "Thank you",
    subtitle: "WisdomAI: grounded wisdom, modern access.",
    body: "Built for the Google Gemini hackathon.",
    image: "dashboard"
  }
];

await fs.mkdir(outDir, { recursive: true });
await fs.rm(screenshotDir, { recursive: true, force: true });
await fs.rm(buildDir, { recursive: true, force: true });
await fs.mkdir(screenshotDir, { recursive: true });

for (const [name, route] of screens) {
  const target = path.join(screenshotDir, `${name}.png`);
  await run(chrome, [
    "--headless=new",
    "--disable-gpu",
    "--no-first-run",
    "--window-size=1600,900",
    "--force-device-scale-factor=1",
    `--screenshot=${target}`,
    `${baseUrl}${route}`
  ]);
}

await fs.mkdir(path.join(buildDir, "_rels"), { recursive: true });
await fs.mkdir(path.join(buildDir, "ppt", "_rels"), { recursive: true });
await fs.mkdir(path.join(buildDir, "ppt", "slides", "_rels"), { recursive: true });
await fs.mkdir(path.join(buildDir, "ppt", "slideMasters", "_rels"), { recursive: true });
await fs.mkdir(path.join(buildDir, "ppt", "slideLayouts", "_rels"), { recursive: true });
await fs.mkdir(path.join(buildDir, "ppt", "theme"), { recursive: true });
await fs.mkdir(path.join(buildDir, "ppt", "media"), { recursive: true });

const media = new Map();
for (const [name] of screens) {
  const source = path.join(screenshotDir, `${name}.png`);
  const target = path.join(buildDir, "ppt", "media", `${name}.png`);
  await fs.copyFile(source, target);
  media.set(name, { file: `${name}.png`, ...await pngSize(source) });
}

await fs.writeFile(path.join(buildDir, "[Content_Types].xml"), contentTypes(slides.length));
await fs.writeFile(path.join(buildDir, "_rels", ".rels"), packageRels());
await fs.writeFile(path.join(buildDir, "ppt", "presentation.xml"), presentationXml(slides.length));
await fs.writeFile(path.join(buildDir, "ppt", "_rels", "presentation.xml.rels"), presentationRels(slides.length));
await fs.writeFile(path.join(buildDir, "ppt", "theme", "theme1.xml"), themeXml());
await fs.writeFile(path.join(buildDir, "ppt", "slideMasters", "slideMaster1.xml"), slideMasterXml());
await fs.writeFile(path.join(buildDir, "ppt", "slideMasters", "_rels", "slideMaster1.xml.rels"), slideMasterRels());
await fs.writeFile(path.join(buildDir, "ppt", "slideLayouts", "slideLayout1.xml"), slideLayoutXml());
await fs.writeFile(path.join(buildDir, "ppt", "slideLayouts", "_rels", "slideLayout1.xml.rels"), slideLayoutRels());

for (let i = 0; i < slides.length; i++) {
  const slide = slides[i];
  await fs.writeFile(path.join(buildDir, "ppt", "slides", `slide${i + 1}.xml`), slideXml(slide, i + 1, media));
  await fs.writeFile(path.join(buildDir, "ppt", "slides", "_rels", `slide${i + 1}.xml.rels`), slideRels(slide, media));
}

await fs.rm(pptxPath, { force: true });
await fs.rm(zipPath, { force: true });
await run("powershell", [
  "-NoProfile",
  "-Command",
  [
    "Add-Type -AssemblyName System.IO.Compression;",
    "Add-Type -AssemblyName System.IO.Compression.FileSystem;",
    `$source='${buildDir.replaceAll("'", "''")}';`,
    `$dest='${zipPath.replaceAll("'", "''")}';`,
    "$zip=[System.IO.Compression.ZipFile]::Open($dest,[System.IO.Compression.ZipArchiveMode]::Create);",
    "try {",
    "  Get-ChildItem -LiteralPath $source -Recurse -File | ForEach-Object {",
    "    $relative=$_.FullName.Substring($source.Length + 1).Replace('\\','/');",
    "    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,$_.FullName,$relative,[System.IO.Compression.CompressionLevel]::Optimal) | Out-Null",
    "  }",
    "} finally { $zip.Dispose() }"
  ].join(" ")
]);
await fs.rename(zipPath, pptxPath);

console.log(`Created ${pptxPath}`);

async function pngSize(file) {
  const buffer = await fs.readFile(file);
  return {
    width: buffer.readUInt32BE(16),
    height: buffer.readUInt32BE(20)
  };
}

function x(s) {
  return String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function tx(id, text, xPos, yPos, w, h, size, color = colors.ink, bold = false, align = "l") {
  return `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="Text ${id}"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="${xPos}" y="${yPos}"/><a:ext cx="${w}" cy="${h}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/></p:spPr><p:txBody><a:bodyPr wrap="square" anchor="t"/><a:lstStyle/><a:p><a:pPr algn="${align}"/><a:r><a:rPr lang="en-US" sz="${size}"${bold ? ' b="1"' : ""}><a:solidFill><a:srgbClr val="${color}"/></a:solidFill><a:latin typeface="Aptos"/></a:rPr><a:t>${x(text)}</a:t></a:r></a:p></p:txBody></p:sp>`;
}

function rect(id, xPos, yPos, w, h, fill, line = fill, radius = "rect", alpha = null) {
  const alphaXml = alpha == null ? "" : `<a:alpha val="${alpha}"/>`;
  return `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="Shape ${id}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="${xPos}" y="${yPos}"/><a:ext cx="${w}" cy="${h}"/></a:xfrm><a:prstGeom prst="${radius}"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="${fill}">${alphaXml}</a:srgbClr></a:solidFill><a:ln w="9525"><a:solidFill><a:srgbClr val="${line}"/></a:solidFill></a:ln></p:spPr><p:txBody><a:bodyPr/><a:lstStyle/><a:p/></p:txBody></p:sp>`;
}

function line(id, x1, y1, x2, y2, color = colors.saffron, width = 28575) {
  return `<p:cxnSp><p:nvCxnSpPr><p:cNvPr id="${id}" name="Line ${id}"/><p:cNvCxnSpPr/><p:nvPr/></p:nvCxnSpPr><p:spPr><a:xfrm><a:off x="${Math.min(x1, x2)}" y="${Math.min(y1, y2)}"/><a:ext cx="${Math.abs(x2 - x1)}" cy="${Math.abs(y2 - y1)}"/></a:xfrm><a:prstGeom prst="line"><a:avLst/></a:prstGeom><a:ln w="${width}"><a:solidFill><a:srgbClr val="${color}"/></a:solidFill></a:ln></p:spPr></p:cxnSp>`;
}

function pic(id, name, xPos, yPos, w, h, rid = "rId1") {
  return `<p:pic><p:nvPicPr><p:cNvPr id="${id}" name="${x(name)}"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="${rid}"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr><a:xfrm><a:off x="${xPos}" y="${yPos}"/><a:ext cx="${w}" cy="${h}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>`;
}

function fitImage(meta, boxX, boxY, boxW, boxH) {
  const imageRatio = meta.width / meta.height;
  const boxRatio = boxW / boxH;
  let w = boxW;
  let h = boxH;
  if (imageRatio > boxRatio) {
    h = Math.round(boxW / imageRatio);
  } else {
    w = Math.round(boxH * imageRatio);
  }
  return { x: boxX + Math.round((boxW - w) / 2), y: boxY + Math.round((boxH - h) / 2), w, h };
}

function baseShapes(slideNo, dark = false) {
  const bg = dark ? colors.ink : colors.paper;
  const footerColor = dark ? "C9D0D4" : colors.muted;
  return [
    rect(2, 0, 0, SLIDE_W, SLIDE_H, bg, bg),
    tx(3, "WisdomAI", emu(0.55), emu(7.05), emu(2), emu(0.25), 1000, footerColor, true),
    tx(4, String(slideNo).padStart(2, "0"), emu(12.05), emu(7.05), emu(0.7), emu(0.25), 1000, footerColor, true, "r")
  ].join("");
}

function slideXml(slide, index, mediaMap) {
  const dark = slide.type === "title" || slide.type === "thanks";
  let id = 10;
  const parts = [baseShapes(index, dark)];
  const textColor = dark ? colors.white : colors.ink;
  const bodyColor = dark ? "DDE5E1" : colors.muted;

  if (slide.type === "title") {
    parts.push(line(id++, emu(0.72), emu(0.82), emu(1.12), emu(0.82)));
    parts.push(tx(id++, slide.kicker, emu(1.22), emu(0.68), emu(4), emu(0.35), 1200, colors.saffron, true));
    parts.push(tx(id++, slide.title, emu(0.72), emu(1.25), emu(5), emu(0.65), 3400, textColor, true));
    parts.push(tx(id++, slide.subtitle, emu(0.72), emu(1.95), emu(6.8), emu(0.95), 2300, textColor, true));
    parts.push(tx(id++, slide.body, emu(0.75), emu(3.1), emu(5.35), emu(1.2), 1350, bodyColor));
    const box = fitImage(mediaMap.get(slide.image), emu(6.35), emu(1.28), emu(6.15), emu(4.9));
    parts.push(rect(id++, box.x - emu(0.07), box.y - emu(0.07), box.w + emu(0.14), box.h + emu(0.14), "FFFFFF", "FFFFFF", "roundRect", 90000));
    parts.push(pic(id++, slide.image, box.x, box.y, box.w, box.h));
  }

  if (slide.type === "objectives") {
    parts.push(tx(id++, slide.kicker, emu(0.72), emu(0.55), emu(3), emu(0.35), 1200, colors.saffron, true));
    parts.push(tx(id++, slide.title, emu(0.72), emu(0.95), emu(9.5), emu(1.1), 2750, colors.ink, true));
    slide.bullets.forEach(([head, body], i) => {
      const xPos = emu(0.8 + (i % 2) * 6.05);
      const yPos = emu(2.35 + Math.floor(i / 2) * 2.0);
      parts.push(rect(id++, xPos, yPos, emu(5.45), emu(1.45), colors.soft, colors.line, "roundRect"));
      parts.push(tx(id++, head, xPos + emu(0.28), yPos + emu(0.22), emu(4.6), emu(0.35), 1700, colors.ink, true));
      parts.push(tx(id++, body, xPos + emu(0.28), yPos + emu(0.72), emu(4.75), emu(0.55), 1150, colors.muted));
    });
  }

  if (slide.type === "split") {
    parts.push(tx(id++, slide.kicker, emu(0.72), emu(0.55), emu(3), emu(0.35), 1200, colors.saffron, true));
    parts.push(tx(id++, slide.title, emu(0.72), emu(0.95), emu(5.3), emu(1.5), 2150, colors.ink, true));
    parts.push(tx(id++, slide.body, emu(0.76), emu(2.65), emu(5.1), emu(1.1), 1250, colors.muted));
    slide.callouts.forEach((c, i) => {
      parts.push(line(id++, emu(0.85), emu(4.12 + i * 0.62), emu(1.22), emu(4.12 + i * 0.62), i === 1 ? colors.sage : colors.saffron));
      parts.push(tx(id++, c, emu(1.38), emu(3.94 + i * 0.62), emu(4), emu(0.35), 1250, colors.ink, true));
    });
    const box = fitImage(mediaMap.get(slide.image), emu(6.1), emu(1.0), emu(6.55), emu(5.15));
    parts.push(pic(id++, slide.image, box.x, box.y, box.w, box.h));
  }

  if (slide.type === "screenshot") {
    parts.push(tx(id++, slide.kicker, emu(0.72), emu(0.5), emu(3), emu(0.3), 1100, colors.saffron, true));
    parts.push(tx(id++, slide.title, emu(0.72), emu(0.86), emu(11.2), emu(0.75), 2100, colors.ink, true));
    parts.push(tx(id++, slide.body, emu(0.76), emu(1.56), emu(10.5), emu(0.55), 1100, colors.muted));
    const box = fitImage(mediaMap.get(slide.image), emu(0.76), emu(2.28), emu(11.8), emu(4.38));
    parts.push(rect(id++, box.x - emu(0.04), box.y - emu(0.04), box.w + emu(0.08), box.h + emu(0.08), colors.white, colors.line, "roundRect"));
    parts.push(pic(id++, slide.image, box.x, box.y, box.w, box.h));
  }

  if (slide.type === "architecture") {
    parts.push(tx(id++, slide.kicker, emu(0.72), emu(0.55), emu(3), emu(0.35), 1200, colors.saffron, true));
    parts.push(tx(id++, slide.title, emu(0.72), emu(0.95), emu(10.8), emu(1.05), 2500, colors.ink, true));
    slide.steps.forEach(([head, body], i) => {
      const xPos = emu(0.75 + i * 2.47);
      parts.push(rect(id++, xPos, emu(2.55), emu(2.05), emu(2.35), i % 2 ? colors.soft : colors.ink, i % 2 ? colors.line : colors.ink, "roundRect"));
      parts.push(tx(id++, `0${i + 1}`, xPos + emu(0.22), emu(2.82), emu(0.6), emu(0.32), 1100, i % 2 ? colors.saffron : colors.saffron, true));
      parts.push(tx(id++, head, xPos + emu(0.22), emu(3.22), emu(1.55), emu(0.55), 1350, i % 2 ? colors.ink : colors.white, true));
      parts.push(tx(id++, body, xPos + emu(0.22), emu(3.92), emu(1.55), emu(0.62), 900, i % 2 ? colors.muted : "DDE5E1"));
      if (i < slide.steps.length - 1) parts.push(line(id++, xPos + emu(2.09), emu(3.72), xPos + emu(2.42), emu(3.72), colors.saffron, 19050));
    });
    parts.push(tx(id++, "Key behavior: Gemini is used after retrieval, not as an unrestricted source of truth.", emu(1.1), emu(5.65), emu(11), emu(0.45), 1350, colors.sage, true, "c"));
  }

  if (slide.type === "score") {
    parts.push(tx(id++, slide.kicker, emu(0.72), emu(0.55), emu(3), emu(0.35), 1200, colors.saffron, true));
    parts.push(tx(id++, slide.title, emu(0.72), emu(0.95), emu(10.7), emu(1.0), 2500, colors.ink, true));
    slide.items.forEach(([head, body], i) => {
      const yPos = emu(2.15 + i * 1.05);
      parts.push(line(id++, emu(0.85), yPos + emu(0.25), emu(1.2), yPos + emu(0.25), [colors.saffron, colors.sage, colors.clay, colors.ink][i]));
      parts.push(tx(id++, head, emu(1.4), yPos, emu(3.3), emu(0.32), 1300, colors.ink, true));
      parts.push(tx(id++, body, emu(4.35), yPos, emu(7.4), emu(0.45), 1050, colors.muted));
    });
  }

  if (slide.type === "thanks") {
    parts.push(tx(id++, slide.title, emu(0.72), emu(1.0), emu(5.2), emu(0.9), 3800, colors.white, true));
    parts.push(tx(id++, slide.subtitle, emu(0.76), emu(2.05), emu(5.7), emu(0.55), 1700, "DDE5E1", true));
    parts.push(tx(id++, slide.body, emu(0.76), emu(2.78), emu(4.8), emu(0.45), 1250, "C9D0D4"));
    parts.push(line(id++, emu(0.78), emu(3.65), emu(1.8), emu(3.65), colors.saffron, 38100));
    parts.push(tx(id++, "Source-grounded. Multilingual. Built for responsible wisdom discovery.", emu(0.76), emu(4.05), emu(5.6), emu(0.75), 1450, colors.white, true));
    const box = fitImage(mediaMap.get(slide.image), emu(6.3), emu(1.25), emu(6), emu(4.55));
    parts.push(pic(id++, slide.image, box.x, box.y, box.w, box.h));
  }

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${SLIDE_W}" cy="${SLIDE_H}"/><a:chOff x="0" y="0"/><a:chExt cx="${SLIDE_W}" cy="${SLIDE_H}"/></a:xfrm></p:grpSpPr>${parts.join("")}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`;
}

function slideRels(slide, mediaMap) {
  const imageRel = slide.image && mediaMap.has(slide.image)
    ? `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/${mediaMap.get(slide.image).file}"/>`
    : "";
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${imageRel}<Relationship Id="rId100" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/></Relationships>`;
}

function contentTypes(count) {
  const slideOverrides = Array.from({ length: count }, (_, i) => `<Override PartName="/ppt/slides/slide${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`).join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/><Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/><Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/><Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/>${slideOverrides}</Types>`;
}

function packageRels() {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/></Relationships>`;
}

function presentationXml(count) {
  const ids = Array.from({ length: count }, (_, i) => `<p:sldId id="${256 + i}" r:id="rId${i + 2}"/>`).join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>${ids}</p:sldIdLst><p:sldSz cx="${SLIDE_W}" cy="${SLIDE_H}" type="wide"/><p:notesSz cx="6858000" cy="9144000"/><p:defaultTextStyle><a:defPPr><a:defRPr lang="en-US"/></a:defPPr></p:defaultTextStyle></p:presentation>`;
}

function presentationRels(count) {
  const slideRels = Array.from({ length: count }, (_, i) => `<Relationship Id="rId${i + 2}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide${i + 1}.xml"/>`).join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="slideMasters/slideMaster1.xml"/>${slideRels}<Relationship Id="rId${count + 2}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="theme/theme1.xml"/></Relationships>`;
}

function themeXml() {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="WisdomAI"><a:themeElements><a:clrScheme name="WisdomAI"><a:dk1><a:srgbClr val="${colors.ink}"/></a:dk1><a:lt1><a:srgbClr val="${colors.paper}"/></a:lt1><a:dk2><a:srgbClr val="1F2A24"/></a:dk2><a:lt2><a:srgbClr val="${colors.soft}"/></a:lt2><a:accent1><a:srgbClr val="${colors.saffron}"/></a:accent1><a:accent2><a:srgbClr val="${colors.sage}"/></a:accent2><a:accent3><a:srgbClr val="${colors.clay}"/></a:accent3><a:accent4><a:srgbClr val="1F6F78"/></a:accent4><a:accent5><a:srgbClr val="7B88A1"/></a:accent5><a:accent6><a:srgbClr val="E7DCCB"/></a:accent6><a:hlink><a:srgbClr val="1F6F78"/></a:hlink><a:folHlink><a:srgbClr val="3F766C"/></a:folHlink></a:clrScheme><a:fontScheme name="Aptos"><a:majorFont><a:latin typeface="Aptos Display"/></a:majorFont><a:minorFont><a:latin typeface="Aptos"/></a:minorFont></a:fontScheme><a:fmtScheme name="WisdomAI"><a:fillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:fillStyleLst><a:lnStyleLst><a:ln w="9525"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln></a:lnStyleLst><a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst><a:bgFillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:bgFillStyleLst></a:fmtScheme></a:themeElements><a:objectDefaults/><a:extraClrSchemeLst/></a:theme>`;
}

function slideMasterXml() {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:sldMaster xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${SLIDE_W}" cy="${SLIDE_H}"/><a:chOff x="0" y="0"/><a:chExt cx="${SLIDE_W}" cy="${SLIDE_H}"/></a:xfrm></p:grpSpPr></p:spTree></p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst><p:txStyles><p:titleStyle/><p:bodyStyle/><p:otherStyle/></p:txStyles></p:sldMaster>`;
}

function slideMasterRels() {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="../theme/theme1.xml"/></Relationships>`;
}

function slideLayoutXml() {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:sldLayout xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" type="blank" preserve="1"><p:cSld name="Blank"><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${SLIDE_W}" cy="${SLIDE_H}"/><a:chOff x="0" y="0"/><a:chExt cx="${SLIDE_W}" cy="${SLIDE_H}"/></a:xfrm></p:grpSpPr></p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>`;
}

function slideLayoutRels() {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="../slideMasters/slideMaster1.xml"/></Relationships>`;
}
