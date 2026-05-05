import { mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import sharp from "sharp";
import { demoWorld } from "../../demo/content/demo-world";
import type { DemoCaptain, DemoMediaAsset, DemoTrip } from "../../demo/content/types";

const assetRoot = resolve(process.cwd(), "demo/assets/generated");

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function initials(value: string) {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function palette(seed: string) {
  const palettes = [
    ["#0f766e", "#f8fafc", "#134e4a"],
    ["#0369a1", "#f0f9ff", "#0c4a6e"],
    ["#854d0e", "#fffbeb", "#713f12"],
    ["#be123c", "#fff1f2", "#881337"],
    ["#166534", "#f0fdf4", "#14532d"],
  ];
  const index = seed.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return palettes[index % palettes.length];
}

function svgCard({
  badge,
  lines,
  seed,
  subtitle,
  title,
}: {
  badge: string;
  lines: string[];
  seed: string;
  subtitle: string;
  title: string;
}) {
  const [accent, background, dark] = palette(seed);
  const safeLines = lines.slice(0, 5);

  return `
    <svg width="1400" height="900" viewBox="0 0 1400 900" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="1400" height="900" fill="${background}"/>
      <rect x="56" y="56" width="1288" height="788" rx="28" fill="white" stroke="${accent}" stroke-width="10"/>
      <rect x="56" y="56" width="1288" height="210" rx="28" fill="${accent}"/>
      <circle cx="1150" cy="210" r="230" fill="${dark}" opacity="0.18"/>
      <circle cx="1210" cy="610" r="300" fill="${accent}" opacity="0.09"/>
      <text x="104" y="140" fill="white" font-family="Arial, sans-serif" font-size="34" font-weight="700" letter-spacing="3">${escapeXml(badge.toUpperCase())}</text>
      <text x="104" y="222" fill="white" font-family="Arial, sans-serif" font-size="68" font-weight="800">${escapeXml(title)}</text>
      <text x="104" y="322" fill="${dark}" font-family="Arial, sans-serif" font-size="42" font-weight="700">${escapeXml(subtitle)}</text>
      ${safeLines
        .map(
          (line, index) =>
            `<text x="104" y="${410 + index * 66}" fill="#334155" font-family="Arial, sans-serif" font-size="34" font-weight="500">${escapeXml(line)}</text>`,
        )
        .join("")}
      <circle cx="1118" cy="502" r="118" fill="${accent}" opacity="0.16"/>
      <circle cx="1118" cy="434" r="54" fill="${accent}"/>
      <path d="M989 668c19-83 72-132 129-132s110 49 129 132" fill="${accent}" opacity="0.9"/>
      <text x="1118" y="455" text-anchor="middle" fill="white" font-family="Arial, sans-serif" font-size="44" font-weight="800">${escapeXml(initials(title))}</text>
      <text x="104" y="790" fill="#64748b" font-family="Arial, sans-serif" font-size="28" font-weight="600">CatchLedger demo asset - replaceable generated placeholder</text>
    </svg>
  `;
}

async function renderPng(path: string, svg: string) {
  await mkdir(dirname(path), { recursive: true });
  await sharp(Buffer.from(svg)).png().toFile(path);
}

function tripMediaLines(captain: DemoCaptain, trip: DemoTrip, media: DemoMediaAsset) {
  const customers = media.customerSlugsShown
    .map((slug) => captain.customers.find((customer) => customer.slug === slug)?.name)
    .filter(Boolean)
    .join(", ");

  return [
    `Trip: ${trip.title}`,
    `Customers shown: ${customers || "No named customers"}`,
    `Catch: ${trip.actualSpecies}`,
    `Region: ${trip.generalizedRegion}`,
    media.isBestCatch ? "Marked best catch" : media.isCrew ? "Marked crew image" : "Gallery image",
  ];
}

async function generateCaptainAssets(captain: DemoCaptain) {
  await renderPng(
    resolve(assetRoot, "captains", captain.assetKey, "portrait.png"),
    svgCard({
      badge: "Captain identity",
      lines: [
        captain.profile.homePort,
        captain.serviceSpecialty,
        captain.brandPersonality,
        captain.targetClientProfile,
      ],
      seed: captain.assetKey,
      subtitle: captain.profile.businessName,
      title: captain.profile.captainName,
    }),
  );

  await renderPng(
    resolve(assetRoot, "vessels", `${captain.vessel.assetKey}.png`),
    svgCard({
      badge: "Vessel",
      lines: [
        `${captain.vessel.type} - ${captain.vessel.maxPassengers} passengers`,
        `${captain.vessel.draftInches} in draft`,
        captain.vessel.purpose,
        captain.vessel.features.slice(0, 3).join(" / "),
      ],
      seed: captain.vessel.assetKey,
      subtitle: captain.profile.businessName,
      title: captain.vessel.name,
    }),
  );

  for (const trip of captain.trips) {
    for (const media of trip.media) {
      await renderPng(
        resolve(assetRoot, "trips", trip.slug, `${media.assetKey}.png`),
        svgCard({
          badge: media.isBestCatch ? "Best catch" : "Crew photo",
          lines: tripMediaLines(captain, trip, media),
          seed: media.assetKey,
          subtitle: captain.profile.businessName,
          title: media.filename.replace(/\.[^.]+$/, ""),
        }),
      );
    }
  }
}

async function main() {
  for (const captain of demoWorld.captains) {
    await generateCaptainAssets(captain);
  }

  console.log(`Generated demo image assets in ${assetRoot}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
