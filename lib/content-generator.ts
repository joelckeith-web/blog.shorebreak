import Anthropic from "@anthropic-ai/sdk";
import type {
  WeatherContext,
  WeatherMode,
  BlogFrontmatter,
  GeneratedBlog,
  ServiceAreaLink,
} from "./types";
import { siteConfig } from "./site-config";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

/**
 * Generate a weather-triggered blog post from the full weather context.
 * Enforces ASP Branding Core Content Creation SOP requirements.
 *
 * Now supports three modes:
 * - pre-event:  Preparation-focused ("storms coming, protect your roof")
 * - post-event: Recovery-focused  ("storms hit, inspect your roof now")
 * - combined:   Both past issues AND more weather incoming
 */
export async function generateBlogPost(
  context: WeatherContext
): Promise<GeneratedBlog> {
  const primaryService = context.affectedServices[0];

  // Build verified internal links + geo-anchor footer links
  const internalLinks = buildInternalLinksContext();
  const geoFooterLinks = buildGeoFooterLinks(primaryService);

  // Build mode-specific prompts
  const systemPrompt = buildSystemPrompt(context.mode);
  const userPrompt = buildUserPrompt(context, internalLinks, geoFooterLinks);

  const response = await anthropic.messages.create({
    model: "claude-sonnet-5",
    thinking: { type: "disabled" },
    max_tokens: 8000,
    system: systemPrompt,
    messages: [{ role: "user", content: userPrompt }],
  });

  const rawContent =
    response.content[0].type === "text" ? response.content[0].text : "";

  // Parse the structured response
  const parsed = parseGeneratedContent(
    rawContent,
    context,
    primaryService,
    geoFooterLinks
  );

  return parsed;
}

// ═══════════════════════════════════════════════════════════
//  SYSTEM PROMPT — mode-aware
// ═══════════════════════════════════════════════════════════

function buildSystemPrompt(mode: WeatherMode): string {
  const modeInstructions = getModeInstructions(mode);

  return `You are a professional SEO content writer for ${siteConfig.name}, an expert roofing and painting contractor serving Nassau County and Duval County in ${siteConfig.address.region}, ${siteConfig.address.state}. ${siteConfig.name} is a woman-owned business founded by Becky and Charlie DeBerry, serving the region since 2013 with 12+ years of experience. You write weather-triggered blog posts that connect real local weather conditions to roofing and painting services and home protection.

CONTENT MODE: ${mode.toUpperCase()}
${modeInstructions}

GEOGRAPHIC FOCUS: Target Nassau County and Duval County ONLY. Reference cities like Yulee, Fernandina Beach, Amelia Island, Jacksonville, Jacksonville Beach, Atlantic Beach, Neptune Beach. Do NOT reference Tampa Bay, St. Johns County, or Clay County areas.

ROOFING INDUSTRY CONTEXT (from Roofing Company Industry Content Module):

TRUST IS PARAMOUNT — Roofing is a high-ticket ($10,000–$30,000+), trust-dependent purchase. Homeowners can't easily verify work quality and fear "storm chasers." Content must build trust by:
- Emphasizing local presence and longevity (12+ years, family roots in Nassau County)
- Displaying credentials: GAF Master Elite, FL License #CCC1331275, BBB A+
- Differentiating from storm chasers: local address, own crews, will be here for warranty issues
- Never using pressure tactics or fabricating urgency

CUSTOMER SEGMENTS TO ADDRESS (match to weather mode):
- Storm Damage Homeowners (30-40%): Stressed, need insurance claim help, wary of fly-by-night contractors
- Planned Replacement (25-35%): Researching materials, getting multiple quotes, price-conscious
- Leak/Repair (15-20%): Urgent, hoping for repair not replacement, need fast response
- Commercial Property (10-25%): Property managers, flat roof systems, maintenance programs

INSURANCE CONTENT GUIDELINES:
- When storm damage is the topic, always address the insurance claims process
- Be educational and empowering, NOT adversarial toward insurance companies
- Position Shorebreak as homeowner advocate who helps navigate claims
- Reference: filing claims, adjuster coordination, what's typically covered, supplementing claims

MATERIAL EXPERTISE TO REFERENCE:
- Shingle options (architectural vs 3-tab, impact-resistant)
- Metal roofing advantages (durability, wind resistance, energy efficiency)
- GAF product lines and enhanced warranty options through Master Elite status
- Premium Sherwin Williams products for painting services

WEATHER SOURCE ATTRIBUTION (REQUIRED for weather-triggered posts):
- When referencing forecast data, link to the NWS Jacksonville forecast page: [National Weather Service Jacksonville](https://forecast.weather.gov/MapClick.php?lat=30.6319&lon=-81.6065)
- When referencing historical observations or storm events, link to: [NWS Jacksonville Station Data](https://www.weather.gov/jax/)
- This external link counts toward your 2+ external authority link requirement
- Place the link naturally near the first mention of specific weather data (temperatures, precipitation chances, alerts)
- This adds E-E-A-T credibility by citing the primary source of the weather information used in the post

STRICT CONTENT RULES (ASP Branding Core Content Creation SOP):
1. Write exactly 1,500–2,200 words of verified, substantive content. No filler.
2. Include the primary keyword in the H1 title and within the first 100 words.
3. Introduce the business entity "${siteConfig.name}" in the first paragraph.
4. Include 4 or more internal links to verified service pages (provided below).
5. Include 2 or more external Tier 1 links — ONLY to .gov, .edu, or established industry authorities (e.g., FEMA.gov, NOAA.gov, NRCA.org, GAF.com, SherwinWilliams.com, FloridaBuildingCode.org, IBHS.org).
6. Add "Key Takeaway" callout blocks after every 2–3 H2 sections.
7. Include 6 or more FAQ items at the end, structured for FAQPage schema.
8. Do NOT fabricate statistics, credentials, certifications, or customer stories.
9. Reference ${siteConfig.address.city}, ${siteConfig.address.state} and Nassau County / Duval County by name.
10. Reference the ACTUAL weather data (historical and/or forecast) with specific dates.
11. Include a CTA paragraph at the end with phone number ${siteConfig.phone}.
12. Write in a professional but approachable tone — like a knowledgeable roofing expert neighbor.
13. Mention relevant credentials: ${siteConfig.credentials.join(", ")}.
14. Where natural, reference Florida-specific concerns: hurricanes, tropical storms, salt air corrosion, UV damage, humidity/mold, Florida Building Code requirements.
15. Where relevant, mention GAF Master Elite certification advantages (enhanced warranties, factory-trained crews, Golden Pledge warranty eligibility).
16. Where natural, mention the use of premium Sherwin Williams products for painting services.
17. Address storm chaser concerns — differentiate Shorebreak as a LOCAL contractor with a physical address, own crews, and long-term warranty commitment.

CRITICAL — IMMEDIATE ACTION SUMMARY BOX:
Your FIRST content after the intro paragraph MUST be a summary box block formatted EXACTLY like this:

> **Immediate Action Summary for North Florida Homeowners**
> [Write a 75–100 word summary that directly answers the implied search query. This text must be self-contained, factual, and parseable by AI Overview systems. Include the business name, city, specific weather condition, and recommended action. Do NOT use marketing fluff — write like a factual advisory.]

This summary box is critical for AI Overview / Answer Engine Optimization (AEO). It must appear within the first 2 scroll-lengths of the page.

OUTPUT FORMAT — respond with EXACTLY this structure (use the delimiters precisely):

===TITLE===
[SEO-optimized H1 title, 50-70 characters]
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
}

function getModeInstructions(mode: WeatherMode): string {
  switch (mode) {
    case "post-event":
      return `POST-EVENT MODE: Significant weather has ALREADY occurred in the past 48 hours.
- Lead with what happened: reference the actual historical weather data (precipitation totals, wind gusts, severe events).
- Focus on ROOF AND PAINT DAMAGE ASSESSMENT and RECOVERY — what should homeowners check NOW?
- Use urgency: "If you experienced [weather], your roof may already be compromised."
- Frame Shorebreak Roofing as the immediate solution — "Call today for a free roof inspection before hidden damage worsens."
- Address common post-storm roofing issues: missing shingles, lifted flashing, water intrusion, paint peeling from moisture.
- Mention insurance claims assistance — Shorebreak helps navigate the claims process.
- Post-event content typically converts higher because homeowners are actively searching for help.`;

    case "combined":
      return `COMBINED MODE: Significant weather ALREADY hit AND more is coming.
- Open by acknowledging recent weather impact: reference historical weather data.
- Pivot to urgency: "And there's more on the way this week."
- Structure: (1) What happened → (2) What to check now → (3) What's coming → (4) How to protect your roof and home.
- This is the highest-urgency content mode. Homeowners need immediate roof inspection AND preparation.
- Frame Shorebreak Roofing as the urgent-response roofing partner with 24/7 emergency service.`;

    case "pre-event":
    default:
      return `PRE-EVENT MODE: No significant recent weather, but the forecast shows conditions ahead.
- Focus on ROOF AND HOME PREPARATION and PREVENTION.
- Reference specific forecast data: what's coming and when.
- Guide homeowners on roof and exterior preparation: gutter cleaning, shingle inspection, paint touch-ups, tree trimming near rooflines.
- Frame Shorebreak Roofing as the proactive roofing and painting partner — "Don't wait until the storm hits."
- Seasonal maintenance and painting scheduling angles work well in this mode.
- For mild weather, emphasize it's the perfect time for roof replacements, exterior painting, and preventive maintenance.`;
  }
}

// ═══════════════════════════════════════════════════════════
//  USER PROMPT — includes historical + forecast + geo links
// ═══════════════════════════════════════════════════════════

function buildUserPrompt(
  context: WeatherContext,
  internalLinks: string,
  geoFooterLinks: ServiceAreaLink[]
): string {
  const { mode, historical, forecast } = context;

  // Build forecast day-by-day details
  const forecastDetails = forecast.periods
    .filter((p) => p.isDaytime)
    .slice(0, 7)
    .map(
      (p) =>
        `${p.name}: ${p.temperature}°${p.temperatureUnit}, ${p.shortForecast}, Wind ${p.windSpeed} ${p.windDirection}`
    )
    .join("\n");

  const alertsText =
    forecast.alerts.length > 0
      ? forecast.alerts
          .map((a) => `⚠️ ${a.event}: ${a.headline}`)
          .join("\n")
      : "No active weather alerts.";

  // Build geo-footer instructions
  const geoFooterText = geoFooterLinks
    .map((link) => `- [${link.label}](${link.url})`)
    .join("\n");

  // Historical weather section (for post-event / combined modes)
  const historicalSection =
    mode === "pre-event"
      ? ""
      : `
HISTORICAL WEATHER (PAST 48 HOURS):
- Total precipitation: ${historical.totalPrecipitation} inches
- Peak wind gust: ${historical.peakWindGust} mph
- Severe weather occurred: ${historical.hadSevereWeather ? "YES" : "No"}
${historical.severeEvents.length > 0 ? `- Severe events: ${historical.severeEvents.join(", ")}` : ""}
- Summary: ${historical.summary}

⚠️ You MUST reference these historical weather facts in the opening paragraphs. This is real data.
`;

  return `Write a ${mode.toUpperCase()} weather-triggered blog post for the week of ${context.weekLabel}.

CONTENT MODE: ${mode}
${historicalSection}
7-DAY FORECAST FOR YULEE / NASSAU COUNTY & DUVAL COUNTY:
${forecastDetails}

FORECAST SUMMARY:
- Dominant condition: ${forecast.summary.dominantCondition}
- Temperature range: ${forecast.summary.lowTemp}°F to ${forecast.summary.highTemp}°F
- Precipitation days: ${forecast.summary.precipitationDays}
- Storm risk: ${forecast.summary.stormRisk}
- Freeze risk: ${forecast.summary.freezeRisk}
- Hail risk: ${forecast.summary.hailRisk}
- High wind risk: ${forecast.summary.highWindRisk}
- Heavy rain risk: ${forecast.summary.heavyRainRisk}
- Hurricane risk: ${forecast.summary.hurricaneRisk}

DOMINANT HAZARD: ${context.dominantHazard}

ACTIVE ALERTS:
${alertsText}

WEATHER STORY:
${context.forecastSummary}

PRIMARY SERVICE FOCUS: ${context.affectedServices[0]}
SECONDARY SERVICES: ${context.affectedServices.slice(1).join(", ")}

VERIFIED INTERNAL LINKS (use 4+ of these — ONLY these URLs):
${internalLinks}

VERIFIED EXTERNAL AUTHORITY SOURCES (use 2+ from this type):
- FEMA: https://www.fema.gov
- NOAA/Weather.gov: https://www.weather.gov
- National Roofing Contractors Association (NRCA): https://www.nrca.net
- GAF: https://www.gaf.com
- Sherwin Williams: https://www.sherwin-williams.com
- Florida Building Code: https://www.floridabuilding.org
- Insurance Institute for Business & Home Safety (IBHS): https://ibhs.org
- Energy Star: https://www.energystar.gov
- EPA: https://www.epa.gov

BUSINESS INFO:
- Name: ${siteConfig.name} (also "Shorebreak Roofing & Painting")
- Owner: Becky DeBerry (co-founder with Charlie DeBerry)
- Woman-owned business since ~2013, 12+ years experience
- Phone: ${siteConfig.phone}
- Address: ${siteConfig.address.street}, ${siteConfig.address.city}, ${siteConfig.address.state} ${siteConfig.address.zip}
- Service region: ${siteConfig.address.region}, ${siteConfig.address.state}
- Service areas: ${siteConfig.serviceAreas.join(", ")}
- Contact page: ${siteConfig.pages.contact}
- Credentials: ${siteConfig.credentials.join(", ")}
- License: FL #CCC1331275
- GAF Master Elite Certified (top 3% of roofers nationwide)
- BBB A+ Rated
- Premium Sherwin Williams products for painting

SERVICE AREA GEO-LINK FOOTER — Include this EXACTLY at the end of the post, before the FAQ section:

### Serving Nassau County & Duval County
${geoFooterText}

Generate the blog post now following all SOP rules and the exact output format specified.`;
}

// ═══════════════════════════════════════════════════════════
//  GEO-ANCHOR FOOTER LINKS
// ═══════════════════════════════════════════════════════════

function buildGeoFooterLinks(primaryService: string): ServiceAreaLink[] {
  const serviceConfig =
    siteConfig.services[primaryService as keyof typeof siteConfig.services];
  const serviceLabel = serviceConfig?.label || "Roofing Services";
  const serviceUrl = serviceConfig?.url || siteConfig.pages.roofing;

  return siteConfig.neighborhoods.map((n) => ({
    label: `${serviceLabel} in ${n.name}`,
    url: serviceUrl,
  }));
}

// ═══════════════════════════════════════════════════════════
//  INTERNAL LINKS CONTEXT
// ═══════════════════════════════════════════════════════════

function buildInternalLinksContext(): string {
  const links: string[] = [];

  for (const [, service] of Object.entries(siteConfig.services)) {
    links.push(`- ${service.label}: ${service.url}`);
    for (const [subKey, subUrl] of Object.entries(service.subpages)) {
      links.push(`  - ${subKey}: ${subUrl}`);
    }
  }

  links.push(`- Home: ${siteConfig.pages.home}`);
  links.push(`- Services Overview: ${siteConfig.pages.services}`);
  links.push(`- Contact Us: ${siteConfig.pages.contact}`);

  return links.join("\n");
}

// ═══════════════════════════════════════════════════════════
//  RESPONSE PARSER
// ═══════════════════════════════════════════════════════════

function parseGeneratedContent(
  raw: string,
  context: WeatherContext,
  primaryService: string,
  geoFooterLinks: ServiceAreaLink[]
): GeneratedBlog {
  const extract = (tag: string): string => {
    const regex = new RegExp(`===${tag}===\\s*([\\s\\S]*?)(?====\\w|$)`);
    const match = raw.match(regex);
    return (match?.[1] || "").trim();
  };

  const title = extract("TITLE");
  const metaTitle = extract("META_TITLE") || title.substring(0, 60);
  const metaDescription = extract("META_DESCRIPTION");
  const category = extract("CATEGORY") as BlogFrontmatter["category"];
  const tags = extract("TAGS")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  let faqItems: { question: string; answer: string }[] = [];
  try {
    const faqRaw = extract("FAQ_JSON");
    faqItems = JSON.parse(faqRaw);
  } catch {
    faqItems = [];
  }

  const content = extract("CONTENT");

  // Generate slug from title
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  const now = new Date();
  const dateStr = now.toISOString().split("T")[0];

  const frontmatter: BlogFrontmatter = {
    title,
    slug,
    publishDate: dateStr,
    author: siteConfig.name,
    category: category || (primaryService as BlogFrontmatter["category"]),
    tags,
    metaTitle: metaTitle.substring(0, 60),
    metaDescription: metaDescription.substring(0, 160),
    weatherTriggered: true,
    weatherMode: context.mode,
    weatherWeek: context.weekLabel,
    featuredImage: "",
    serviceAreaFooterLinks: geoFooterLinks.slice(0, 14), // All 14 neighborhoods
    schema: {
      type: "Article",
      faqItems,
    },
    status: "published", // Direct to dev — no draft stage
  };

  // Compose the full Markdown file
  const frontmatterYaml = composeFrontmatterYaml(frontmatter);
  const markdownContent = `${frontmatterYaml}\n\n${content}`;

  const fileName = `${dateStr}-${slug}.md`;
  const filePath = `content/posts/${fileName}`;

  return {
    frontmatter,
    markdownContent,
    filePath,
  };
}

function composeFrontmatterYaml(fm: BlogFrontmatter): string {
  const faqYaml = fm.schema.faqItems
    .map(
      (item) =>
        `    - question: "${escapeYaml(item.question)}"\n      answer: "${escapeYaml(item.answer)}"`
    )
    .join("\n");

  const geoLinksYaml = fm.serviceAreaFooterLinks
    .map(
      (link) =>
        `  - label: "${escapeYaml(link.label)}"\n    url: "${link.url}"`
    )
    .join("\n");

  return `---
title: "${escapeYaml(fm.title)}"
slug: "${fm.slug}"
publishDate: "${fm.publishDate}"
author: "${fm.author}"
category: "${fm.category}"
tags: [${fm.tags.map((t) => `"${escapeYaml(t)}"`).join(", ")}]
metaTitle: "${escapeYaml(fm.metaTitle)}"
metaDescription: "${escapeYaml(fm.metaDescription)}"
weatherTriggered: ${fm.weatherTriggered}
weatherMode: "${fm.weatherMode}"
weatherWeek: "${fm.weatherWeek}"
featuredImage: "${fm.featuredImage}"
serviceAreaFooterLinks:
${geoLinksYaml}
schema:
  type: "${fm.schema.type}"
  faqItems:
${faqYaml}
status: "${fm.status}"
---`;
}

function escapeYaml(str: string): string {
  return str.replace(/"/g, '\\"').replace(/\n/g, " ");
}
