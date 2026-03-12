/**
 * Generate a full week of blog posts (Mon/Wed/Fri) for showcase.
 * Backdated to week of March 9, 2026.
 *
 * Usage: npx tsx scripts/generate-week.ts
 */
import "dotenv/config";
import Anthropic from "@anthropic-ai/sdk";
import { siteConfig } from "../lib/site-config";
import * as fs from "fs";
import * as path from "path";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// Real weather data pulled from NWS API for this week
const weatherContext = {
  weekLabel: "March 9–13, 2026",
  historical: {
    summary: "Light rain and mostly cloudy conditions across Nassau County and Duval County. Temperatures ranged from mid-50s to low 70s. Wind gusts up to 16 mph from the north. No severe weather events, but steady rainfall early in the week.",
    totalPrecipitation: "0.8",
    peakWindGust: "16",
    hadSevereWeather: false,
    severeEvents: [],
  },
  forecast: {
    summary: "Showers and thunderstorms Thursday (89% chance), clearing Friday-Saturday with sunny skies and temps in the 70s. More storms return Sunday-Monday (55-68% chance) with temps reaching 80-81F. Significant cool-down Tuesday with highs only 60F and lows in the low 40s. Wednesday clearing with 63F.",
    periods: [
      "Thursday: 79F, Showers And Thunderstorms, Wind 15 mph W, Precip 89%",
      "Friday: 72F, Sunny, Wind 7-10 mph E, Precip 5%",
      "Saturday: 76F, Sunny, Wind 1-10 mph NE, Precip 10%",
      "Sunday: 81F, Showers And Thunderstorms Likely, Wind 2-9 mph SE, Precip 68%",
      "Monday: 80F, Showers And Thunderstorms Likely, Wind 8-15 mph SW, Precip 55%",
      "Tuesday: 60F, Partly Sunny, Wind 10 mph NW, Precip 10%",
      "Wednesday: 63F, Mostly Sunny, Wind 6-10 mph N, Precip 4%",
    ],
    dominantCondition: "Thunderstorms with intermittent clearing",
    highTemp: 81,
    lowTemp: 42,
    stormRisk: "high",
    precipitationDays: 4,
  },
};

// Internal links context
const internalLinks = Object.entries(siteConfig.services)
  .map(([, s]) => `- ${s.label}: ${s.url}`)
  .join("\n");

// Geo footer links
const geoFooter = siteConfig.neighborhoods
  .map((n) => `- [Roofing Services in ${n.name}](${siteConfig.services.roofing.url})`)
  .join("\n");

interface PostConfig {
  date: string;
  dayOfWeek: string;
  postType: string;
  category: string;
  weatherTriggered: boolean;
  topicGuidance: string;
}

const posts: PostConfig[] = [
  {
    date: "2026-03-09",
    dayOfWeek: "Monday",
    postType: "Weather-Triggered",
    category: "storm-damage",
    weatherTriggered: true,
    topicGuidance: `This is a WEATHER-TRIGGERED post. Real weather data shows thunderstorms and heavy rain hitting Nassau and Duval County this week (89% chance Thursday, 68% Sunday-Monday). Write about spring storm season arriving in Northeast Florida and how homeowners should prepare their roofs. Focus on: inspecting for existing damage before storms hit, checking flashing and shingles, gutter cleaning, when to call for a professional inspection. This is PRE-EVENT mode — storms are coming, prepare now. Target keyword: "spring storm roof prep Nassau County FL". Reference actual forecast data with dates.`,
  },
  {
    date: "2026-03-11",
    dayOfWeek: "Wednesday",
    postType: "Manual",
    category: "roofing",
    weatherTriggered: false,
    topicGuidance: `This is a MANUAL educational post. Write about "How Much Does a Roof Replacement Cost in Jacksonville FL in 2026?" — a comprehensive cost guide for homeowners considering roof replacement. Cover: average costs by home size, factors affecting price (pitch, layers, material choice, complexity), shingle vs metal cost comparison, insurance vs out-of-pocket, financing options, why cheap quotes are a red flag. Target keyword: "roof replacement cost Jacksonville FL 2026". This is CONSIDERATION stage content for homeowners researching and getting quotes.`,
  },
  {
    date: "2026-03-13",
    dayOfWeek: "Friday",
    postType: "Manual",
    category: "painting",
    weatherTriggered: false,
    topicGuidance: `This is a MANUAL painting post targeting NASSAU COUNTY specifically. Write about "Why Spring Is the Best Time to Paint Your Nassau County Home's Exterior" — covering: ideal temperature and humidity windows, Florida's rainy season approaching (exterior work best done before June), salt air and UV damage that makes repainting necessary, prep work (pressure washing, scraping, priming), Sherwin Williams product recommendations for coastal Florida, how long exterior paint lasts in Nassau County's climate. Target keyword: "exterior painting spring Nassau County FL". This is AWARENESS stage content.`,
  },
];

async function generatePost(config: PostConfig): Promise<void> {
  console.log(`\n${"=".repeat(60)}`);
  console.log(`Generating ${config.dayOfWeek} ${config.date} — ${config.postType} (${config.category})`);
  console.log("=".repeat(60));

  const weatherSection = config.weatherTriggered
    ? `
WEATHER DATA FOR THIS WEEK (March 9-13, 2026):

HISTORICAL (Past 48 hours as of March 9):
- Light rain and mostly cloudy conditions
- Total precipitation: ${weatherContext.historical.totalPrecipitation} inches
- Peak wind gust: ${weatherContext.historical.peakWindGust} mph
- No severe weather events
- Summary: ${weatherContext.historical.summary}

7-DAY FORECAST:
${weatherContext.forecast.periods.join("\n")}

FORECAST SUMMARY:
- Dominant condition: ${weatherContext.forecast.dominantCondition}
- Temperature range: ${weatherContext.forecast.lowTemp}F to ${weatherContext.forecast.highTemp}F
- Precipitation days: ${weatherContext.forecast.precipitationDays}
- Storm risk: ${weatherContext.forecast.stormRisk}

You MUST reference this real weather data with specific dates in the post.
`
    : "";

  const systemPrompt = `You are a professional SEO content writer for ${siteConfig.name}, an expert roofing and painting contractor serving Nassau County and Duval County in North Florida. ${siteConfig.name} is a woman-owned business founded by Becky and Charlie DeBerry, serving the region since 2013 with 12+ years of experience.

GEOGRAPHIC FOCUS: Target Nassau County and Duval County ONLY. Reference cities like Yulee, Fernandina Beach, Amelia Island, Jacksonville, Jacksonville Beach, Atlantic Beach, Neptune Beach.

ROOFING INDUSTRY CONTEXT:
- Trust is paramount — roofing is a high-ticket ($10,000-$30,000+) purchase
- Differentiate from storm chasers: local presence, own crews, long-term warranty commitment
- When relevant, address insurance claims process (educational, not adversarial toward insurers)
- Reference GAF Master Elite certification advantages (enhanced warranties, factory-trained crews)
- For painting content, reference premium Sherwin Williams products

STRICT CONTENT RULES:
1. Write exactly 1,500-2,200 words of verified, substantive content. No filler.
2. Include the primary keyword in the H1 title and within the first 100 words.
3. Introduce "${siteConfig.name}" in the first paragraph.
4. Include 4+ internal links to verified service pages (provided below).
5. Include 2+ external Tier 1 links (.gov, .edu, NRCA.org, GAF.com, etc.).
6. Add "Key Takeaway" callout blocks after every 2-3 H2 sections.
7. Include 6+ FAQ items at the end for FAQPage schema.
8. Do NOT fabricate statistics, credentials, or customer stories.
9. Reference Yulee, FL and Nassau County / Duval County by name.
10. Include a CTA paragraph at the end with phone number ${siteConfig.phone}.
11. Professional but approachable tone — knowledgeable roofing expert neighbor.
12. Mention credentials: ${siteConfig.credentials.join(", ")}.
13. Reference Florida-specific concerns: hurricanes, salt air, UV damage, humidity/mold, Florida Building Code.

CRITICAL — IMMEDIATE ACTION SUMMARY BOX:
Your FIRST content after the intro paragraph MUST be:

> **Immediate Action Summary for North Florida Homeowners**
> [75-100 word factual advisory. Self-contained, parseable by AI Overview systems. Include business name, city, weather condition, and recommended action. No marketing fluff.]

OUTPUT FORMAT — respond with EXACTLY this structure:

===TITLE===
[SEO H1 title, 50-70 characters]
===META_TITLE===
[Title tag, 50-60 characters]
===META_DESCRIPTION===
[Meta description, 150-160 characters]
===CATEGORY===
[One of: roofing, painting, storm-damage, roof-repair, metal-roofing, insurance-claims, maintenance, commercial, residential, general]
===TAGS===
[Comma-separated tags]
===FAQ_JSON===
[JSON array of {question, answer} objects — minimum 6 items]
===CONTENT===
[Full Markdown blog post content starting with intro paragraph, NOT the H1]`;

  const userPrompt = `Write a blog post for publication date ${config.date}.

${config.topicGuidance}

${weatherSection}

VERIFIED INTERNAL LINKS (use 4+ of these — ONLY these URLs):
${internalLinks}

VERIFIED EXTERNAL AUTHORITY SOURCES (use 2+):
- FEMA: https://www.fema.gov
- NOAA/Weather.gov: https://www.weather.gov
- National Roofing Contractors Association (NRCA): https://www.nrca.net
- GAF: https://www.gaf.com
- Sherwin Williams: https://www.sherwin-williams.com
- Florida Building Code: https://www.floridabuilding.org
- Insurance Institute for Business & Home Safety (IBHS): https://ibhs.org
- Energy Star: https://www.energystar.gov

BUSINESS INFO:
- Name: ${siteConfig.name} (also "Shorebreak Roofing & Painting")
- Owner: Becky DeBerry (co-founder with Charlie DeBerry)
- Woman-owned since ~2013, 12+ years experience
- Phone: ${siteConfig.phone}
- Address: ${siteConfig.address.street}, ${siteConfig.address.city}, ${siteConfig.address.state} ${siteConfig.address.zip}
- Service areas: ${siteConfig.serviceAreas.join(", ")}
- Credentials: ${siteConfig.credentials.join(", ")}
- License: FL #CCC1331275
- GAF Master Elite Certified (top 3%)
- BBB A+ Rated

SERVICE AREA GEO-LINK FOOTER — Include EXACTLY at the end, before FAQ:

### Serving Nassau County & Duval County
${geoFooter}

Generate the blog post now following all rules and the exact output format.`;

  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 8000,
    system: systemPrompt,
    messages: [{ role: "user", content: userPrompt }],
  });

  const raw = response.content[0].type === "text" ? response.content[0].text : "";

  // Parse structured response
  const extract = (tag: string): string => {
    const regex = new RegExp(`===${tag}===\\s*([\\s\\S]*?)(?====\\w|$)`);
    const match = raw.match(regex);
    return (match?.[1] || "").trim();
  };

  const title = extract("TITLE");
  const metaTitle = extract("META_TITLE") || title.substring(0, 60);
  const metaDescription = extract("META_DESCRIPTION");
  const category = extract("CATEGORY") || config.category;
  const tags = extract("TAGS").split(",").map((t) => t.trim()).filter(Boolean);
  const content = extract("CONTENT");

  let faqItems: { question: string; answer: string }[] = [];
  try {
    faqItems = JSON.parse(extract("FAQ_JSON"));
  } catch {
    console.warn("Warning: Could not parse FAQ JSON");
  }

  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  const escYaml = (s: string) => s.replace(/"/g, '\\"').replace(/\n/g, " ");

  const faqYaml = faqItems
    .map((item) => `    - question: "${escYaml(item.question)}"\n      answer: "${escYaml(item.answer)}"`)
    .join("\n");

  const geoLinksYaml = siteConfig.neighborhoods
    .map((n) => `  - label: "Roofing Services in ${n.name}"\n    url: "${siteConfig.services.roofing.url}"`)
    .join("\n");

  const frontmatter = `---
title: "${escYaml(title)}"
slug: "${slug}"
publishDate: "${config.date}"
author: "${siteConfig.name}"
category: "${category}"
tags: [${tags.map((t) => `"${escYaml(t)}"`).join(", ")}]
metaTitle: "${escYaml(metaTitle.substring(0, 60))}"
metaDescription: "${escYaml(metaDescription.substring(0, 160))}"
weatherTriggered: ${config.weatherTriggered}
weatherMode: "${config.weatherTriggered ? "pre-event" : "manual"}"
weatherWeek: "${weatherContext.weekLabel}"
featuredImage: ""
serviceAreaFooterLinks:
${geoLinksYaml}
schema:
  type: "Article"
  faqItems:
${faqYaml}
status: "published"
---`;

  const markdown = `${frontmatter}\n\n${content}`;
  const fileName = `${config.date}-${slug}.md`;
  const filePath = path.join(__dirname, "..", "content", "posts", fileName);

  fs.writeFileSync(filePath, markdown, "utf-8");
  console.log(`\nSaved: content/posts/${fileName}`);
  console.log(`Title: ${title}`);
  console.log(`Category: ${category}`);
  console.log(`Tags: ${tags.join(", ")}`);
  console.log(`FAQs: ${faqItems.length}`);
  console.log(`Word count: ~${content.split(/\s+/).length}`);
}

async function main() {
  console.log("Generating 3 blog posts for week of March 9-13, 2026...\n");

  for (const postConfig of posts) {
    await generatePost(postConfig);
  }

  console.log("\n" + "=".repeat(60));
  console.log("All 3 posts generated successfully!");
  console.log("=".repeat(60));
}

main().catch(console.error);
