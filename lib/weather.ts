import type {
  WeeklyForecast,
  WeatherPeriod,
  WeatherAlert,
  WeatherSummary,
  WeatherContext,
  WeatherMode,
  HistoricalWeather,
  WeatherObservation,
} from "./types";

/**
 * Yulee / Nassau County, FL coordinates for NWS API.
 * Lat/Lon for Yulee area (near Jacksonville).
 */
const YULEE_LAT = 30.6319;
const YULEE_LON = -81.6065;

/** KJAX — Jacksonville International Airport, closest major NWS station to Yulee/Nassau County */
const JAX_STATION = "KJAX";

/** NWS Forecast Office: Jacksonville (JAX), Alert Zone: FLZ025 (Nassau County) */
const NWS_ALERT_ZONE = "FLZ025";

const NWS_USER_AGENT = "ShorebreakRoofingBlog/1.0 (blog@shorebreakservices.com)";

// ─── Unit conversion helpers ──────────────────────────────
function celsiusToF(c: number): number {
  return Math.round((c * 9) / 5 + 32);
}
function kphToMph(kph: number): number {
  return Math.round(kph * 0.621371);
}
function mmToInches(mm: number): number {
  return Math.round((mm / 25.4) * 100) / 100;
}

// ─── Severe weather keyword detection ─────────────────────
const SEVERE_KEYWORDS = [
  "tornado",
  "severe thunderstorm",
  "hail",
  "flood",
  "hurricane",
  "tropical storm",
  "tropical depression",
  "storm surge",
  "high wind warning",
  "damaging wind",
  "waterspout",
  "rip current",
];

// ═══════════════════════════════════════════════════════════
//  PUBLIC API
// ═══════════════════════════════════════════════════════════

/**
 * Build full weather context combining:
 * 1. Historical observations (past 48 hours) — "Weather Lag" data
 * 2. 7-day forecast
 * 3. Mode classification (pre-event / post-event / combined)
 *
 * This is the single entry point the content generator calls.
 */
export async function buildWeatherContext(): Promise<WeatherContext> {
  // Fetch both in parallel
  const [historical, forecast] = await Promise.all([
    fetchHistoricalObservations(),
    fetchWeeklyForecast(),
  ]);

  const mode = determineWeatherMode(historical, forecast);

  // Build human-readable summaries for the content generator
  const historicalSummary = buildHistoricalSummary(historical);
  const forecastSummary = forecast.summary.weatherStory;

  // Determine the single dominant hazard + affected services
  const { dominantHazard, affectedServices } = classifyHazards(
    mode,
    historical,
    forecast
  );

  return {
    mode,
    historical,
    forecast,
    historicalSummary,
    forecastSummary,
    dominantHazard,
    affectedServices,
    weekLabel: forecast.weekRange,
  };
}

/** Re-export for backward compatibility */
export { fetchWeeklyForecast };

// ═══════════════════════════════════════════════════════════
//  HISTORICAL OBSERVATIONS  (past 48 hours from KJAX)
// ═══════════════════════════════════════════════════════════

async function fetchHistoricalObservations(): Promise<HistoricalWeather> {
  const headers: Record<string, string> = {
    "User-Agent": NWS_USER_AGENT,
    Accept: "application/geo+json",
  };

  try {
    const res = await fetch(
      `https://api.weather.gov/stations/${JAX_STATION}/observations?limit=96`,
      { headers }
    );

    if (!res.ok) {
      console.warn(
        `NWS Observations API error: ${res.status}. Falling back to empty historical.`
      );
      return emptyHistorical();
    }

    const data = await res.json();
    const features: Array<{ properties: Record<string, unknown> }> =
      data.features || [];

    // Parse the observations
    const observations: WeatherObservation[] = features
      .map((f) => {
        const p = f.properties;
        return {
          timestamp: (p.timestamp as string) || "",
          temperature: extractTemp(p),
          windSpeed: extractWindSpeed(p),
          windGust: extractWindGust(p),
          precipitationLastHour: extractPrecip(p),
          description: (p.textDescription as string) || "",
        };
      })
      .filter((o) => o.timestamp); // filter out empty

    // Aggregate into summary
    let totalPrecip = 0;
    let peakGust = 0;
    const severeEvents: string[] = [];

    for (const obs of observations) {
      if (obs.precipitationLastHour && obs.precipitationLastHour > 0) {
        totalPrecip += obs.precipitationLastHour;
      }
      if (obs.windGust && obs.windGust > peakGust) {
        peakGust = obs.windGust;
      }
      const desc = obs.description.toLowerCase();
      for (const kw of SEVERE_KEYWORDS) {
        if (desc.includes(kw) && !severeEvents.includes(kw)) {
          severeEvents.push(kw);
        }
      }
    }

    const hadSevere =
      severeEvents.length > 0 || peakGust > 50 || totalPrecip > 2;

    return {
      totalPrecipitation: Math.round(totalPrecip * 100) / 100,
      peakWindGust: Math.round(peakGust),
      hadSevereWeather: hadSevere,
      severeEvents,
      summary: buildHistoricalSummaryText(
        totalPrecip,
        peakGust,
        hadSevere,
        severeEvents,
        observations
      ),
    };
  } catch (err) {
    console.warn("Failed to fetch historical observations:", err);
    return emptyHistorical();
  }
}

function emptyHistorical(): HistoricalWeather {
  return {
    totalPrecipitation: 0,
    peakWindGust: 0,
    hadSevereWeather: false,
    severeEvents: [],
    summary:
      "No significant weather events in the past 48 hours in the North Florida / Nassau County region.",
  };
}

// ─── NWS observation field extractors ─────────────────────

function extractTemp(p: Record<string, unknown>): number | null {
  const t = p.temperature as { value: number | null } | null;
  if (!t || t.value === null) return null;
  return celsiusToF(t.value);
}

function extractWindSpeed(p: Record<string, unknown>): number | null {
  const w = p.windSpeed as { value: number | null } | null;
  if (!w || w.value === null) return null;
  return kphToMph(w.value);
}

function extractWindGust(p: Record<string, unknown>): number | null {
  const g = p.windGust as { value: number | null } | null;
  if (!g || g.value === null) return null;
  return kphToMph(g.value);
}

function extractPrecip(p: Record<string, unknown>): number | null {
  const pr = p.precipitationLastHour as { value: number | null } | null;
  if (!pr || pr.value === null) return null;
  return mmToInches(pr.value);
}

function buildHistoricalSummaryText(
  precip: number,
  gust: number,
  severe: boolean,
  events: string[],
  observations: WeatherObservation[]
): string {
  const parts: string[] = [];

  if (severe && events.length > 0) {
    parts.push(
      `Severe weather hit the North Florida region in the past 48 hours: ${events.join(", ")}.`
    );
  }

  if (precip > 0.5) {
    parts.push(`${precip.toFixed(2)} inches of precipitation recorded.`);
  }

  if (gust > 35) {
    parts.push(`Wind gusts peaked at ${gust} mph.`);
  }

  if (parts.length === 0) {
    // Build a gentle summary from recent conditions
    const recentDescs = observations
      .slice(0, 6)
      .map((o) => o.description)
      .filter(Boolean);
    const unique = [...new Set(recentDescs)];
    parts.push(
      `Recent conditions in the Yulee/Jacksonville area: ${unique.join(", ") || "clear skies"}.`
    );
  }

  return parts.join(" ");
}

// ═══════════════════════════════════════════════════════════
//  MODE CLASSIFICATION
// ═══════════════════════════════════════════════════════════

/**
 * Determine content mode based on historical + forecast data.
 *
 * post-event  — significant weather in past 48h → focus on roof/paint damage recovery
 * pre-event   — significant weather in upcoming forecast → focus on preparation
 * combined    — both past issues AND more coming → address both
 */
function determineWeatherMode(
  historical: HistoricalWeather,
  forecast: WeeklyForecast
): WeatherMode {
  const pastSignificant =
    historical.totalPrecipitation > 1 ||
    historical.peakWindGust > 35 ||
    historical.hadSevereWeather;

  const forecastSignificant =
    forecast.summary.stormRisk ||
    forecast.summary.hailRisk ||
    forecast.summary.highWindRisk ||
    forecast.summary.heavyRainRisk ||
    forecast.summary.hurricaneRisk;

  if (pastSignificant && forecastSignificant) return "combined";
  if (pastSignificant) return "post-event";
  return "pre-event"; // default to preparation-focused content
}

// ═══════════════════════════════════════════════════════════
//  HAZARD CLASSIFICATION — Roofing & Painting-specific
// ═══════════════════════════════════════════════════════════

function classifyHazards(
  mode: WeatherMode,
  historical: HistoricalWeather,
  forecast: WeeklyForecast
): { dominantHazard: string; affectedServices: string[] } {
  // For post-event, prioritize what already happened
  if (mode === "post-event") {
    if (historical.severeEvents.length > 0) {
      const event = historical.severeEvents[0];
      if (event.includes("hurricane") || event.includes("tropical"))
        return {
          dominantHazard: "hurricane",
          affectedServices: ["roofRepair", "insuranceClaims", "residentialRoofing"],
        };
      if (event.includes("hail"))
        return {
          dominantHazard: "hail",
          affectedServices: ["roofRepair", "insuranceClaims", "shingleRoofing"],
        };
      if (event.includes("wind"))
        return {
          dominantHazard: "high_wind",
          affectedServices: ["roofRepair", "metalRoofing", "insuranceClaims"],
        };
      if (event.includes("flood"))
        return {
          dominantHazard: "flooding",
          affectedServices: ["roofRepair", "insuranceClaims", "commercialRoofing"],
        };
      return {
        dominantHazard: "storm",
        affectedServices: ["roofRepair", "insuranceClaims", "residentialRoofing"],
      };
    }
    if (historical.peakWindGust > 50)
      return {
        dominantHazard: "high_wind",
        affectedServices: ["roofRepair", "metalRoofing", "insuranceClaims"],
      };
    if (historical.totalPrecipitation > 2)
      return {
        dominantHazard: "heavy_rain",
        affectedServices: ["roofRepair", "insuranceClaims", "commercialRoofing"],
      };
    return {
      dominantHazard: "storm",
      affectedServices: ["roofRepair", "insuranceClaims", "residentialRoofing"],
    };
  }

  // For pre-event or combined, use forecast analysis
  return {
    dominantHazard: forecast.summary.dominantCondition,
    affectedServices: forecast.summary.relevantServices,
  };
}

// ═══════════════════════════════════════════════════════════
//  HELPER: human-readable historical summary for prompts
// ═══════════════════════════════════════════════════════════

function buildHistoricalSummary(historical: HistoricalWeather): string {
  if (
    historical.totalPrecipitation === 0 &&
    historical.peakWindGust === 0 &&
    !historical.hadSevereWeather
  ) {
    return "No significant weather events have occurred in the North Florida area over the past 48 hours.";
  }

  return historical.summary;
}

// ═══════════════════════════════════════════════════════════
//  7-DAY FORECAST  (existing logic preserved)
// ═══════════════════════════════════════════════════════════

async function fetchWeeklyForecast(): Promise<WeeklyForecast> {
  const headers = {
    "User-Agent": NWS_USER_AGENT,
    Accept: "application/geo+json",
  };

  // Step 1: Get the forecast endpoint for Yulee/Nassau County coordinates
  const pointsRes = await fetch(
    `https://api.weather.gov/points/${YULEE_LAT},${YULEE_LON}`,
    { headers }
  );

  if (!pointsRes.ok) {
    throw new Error(
      `NWS Points API error: ${pointsRes.status} ${pointsRes.statusText}`
    );
  }

  const pointsData = await pointsRes.json();
  const forecastUrl: string = pointsData.properties.forecast;

  // Step 2: Fetch the 7-day forecast
  const forecastRes = await fetch(forecastUrl, { headers });

  if (!forecastRes.ok) {
    throw new Error(
      `NWS Forecast API error: ${forecastRes.status} ${forecastRes.statusText}`
    );
  }

  const forecastData = await forecastRes.json();
  const periods: WeatherPeriod[] = forecastData.properties.periods;

  // Step 3: Fetch active alerts for Nassau County zone (FLZ025)
  const alerts = await fetchAlerts(NWS_ALERT_ZONE, headers);

  // Step 4: Compute the week range string
  const now = new Date();
  const endOfWeek = new Date(now);
  endOfWeek.setDate(now.getDate() + 6);
  const weekRange = `${formatDateShort(now)}–${formatDateShort(endOfWeek)}, ${now.getFullYear()}`;

  // Step 5: Analyze forecast into a summary
  const summary = analyzeWeather(periods, alerts);

  return {
    location: "Yulee, FL (Nassau County / North Florida)",
    fetchedAt: now.toISOString(),
    weekRange,
    periods,
    alerts,
    summary,
  };
}

async function fetchAlerts(
  zoneId: string,
  headers: Record<string, string>
): Promise<WeatherAlert[]> {
  try {
    const alertsRes = await fetch(
      `https://api.weather.gov/alerts/active?zone=${zoneId}`,
      { headers }
    );

    if (!alertsRes.ok) return [];

    const alertsData = await alertsRes.json();
    return (alertsData.features || []).map(
      (f: { properties: Record<string, string> }) => ({
        event: f.properties.event,
        headline: f.properties.headline,
        severity: f.properties.severity,
        description: (f.properties.description || "").substring(0, 500),
        onset: f.properties.onset,
        expires: f.properties.expires,
      })
    );
  } catch {
    return [];
  }
}

/**
 * Analyze forecast periods to determine the dominant weather story
 * and which roofing/painting services are most relevant.
 */
function analyzeWeather(
  periods: WeatherPeriod[],
  alerts: WeatherAlert[]
): WeatherSummary {
  const daytimePeriods = periods.filter((p) => p.isDaytime);
  const allTemps = periods.map((p) => p.temperature);
  const highTemp = Math.max(...allTemps);
  const lowTemp = Math.min(...allTemps);

  const precipDays = daytimePeriods.filter((p) => {
    const forecast = p.shortForecast.toLowerCase();
    return (
      forecast.includes("rain") ||
      forecast.includes("storm") ||
      forecast.includes("shower") ||
      (p.probabilityOfPrecipitation?.value ?? 0) > 30
    );
  }).length;

  const allForecasts = periods
    .map((p) => p.detailedForecast.toLowerCase())
    .join(" ");

  const hurricaneRisk =
    allForecasts.includes("hurricane") ||
    allForecasts.includes("tropical storm") ||
    allForecasts.includes("tropical depression") ||
    alerts.some(
      (a) =>
        a.event.toLowerCase().includes("hurricane") ||
        a.event.toLowerCase().includes("tropical")
    );

  const stormRisk =
    allForecasts.includes("thunderstorm") ||
    allForecasts.includes("severe") ||
    alerts.some((a) => a.event.toLowerCase().includes("thunderstorm"));

  const hailRisk =
    allForecasts.includes("hail") ||
    alerts.some((a) => a.event.toLowerCase().includes("hail"));

  const highWindRisk =
    allForecasts.includes("high wind") ||
    allForecasts.includes("wind advisory") ||
    periods.some((p) => {
      const speed = parseInt(p.windSpeed);
      return speed > 25;
    });

  const freezeRisk =
    lowTemp <= 32 ||
    allForecasts.includes("freeze") ||
    allForecasts.includes("frost");

  const heavyRainRisk =
    allForecasts.includes("heavy rain") ||
    allForecasts.includes("flood") ||
    precipDays >= 4;

  let dominantCondition: string;
  let relevantServices: string[];

  // Roofing & Painting-specific service mapping for North Florida
  if (hurricaneRisk) {
    dominantCondition = "hurricane";
    relevantServices = ["roofRepair", "insuranceClaims", "residentialRoofing"];
  } else if (hailRisk) {
    dominantCondition = "hail";
    relevantServices = ["roofRepair", "insuranceClaims", "shingleRoofing"];
  } else if (stormRisk || highWindRisk) {
    dominantCondition = stormRisk ? "storm" : "high_wind";
    relevantServices = ["roofRepair", "metalRoofing", "insuranceClaims"];
  } else if (heavyRainRisk) {
    dominantCondition = "heavy_rain";
    relevantServices = ["roofRepair", "insuranceClaims", "commercialRoofing"];
  } else if (highTemp > 95) {
    dominantCondition = "extreme_heat";
    relevantServices = ["metalRoofing", "exteriorPainting", "residentialRoofing"];
  } else if (freezeRisk) {
    dominantCondition = "freeze";
    relevantServices = ["roofRepair", "exteriorPainting", "residentialRoofing"];
  } else {
    dominantCondition = "mild";
    relevantServices = [
      "exteriorPainting",
      "interiorPainting",
      "residentialRoofing",
      "commercialRoofing",
    ];
  }

  const weatherStory = buildWeatherStory(
    dominantCondition,
    highTemp,
    lowTemp,
    precipDays
  );

  return {
    dominantCondition,
    highTemp,
    lowTemp,
    precipitationDays: precipDays,
    stormRisk,
    freezeRisk,
    hailRisk,
    highWindRisk,
    heavyRainRisk,
    hurricaneRisk,
    relevantServices,
    weatherStory,
  };
}

function buildWeatherStory(
  condition: string,
  high: number,
  low: number,
  precipDays: number
): string {
  const storyMap: Record<string, string> = {
    hurricane: `Hurricane or tropical storm conditions are expected in the North Florida region. Temperatures range from ${low}°F to ${high}°F with ${precipDays} days of precipitation expected. Homeowners should inspect roofs now and prepare for potential wind and water damage. Shorebreak Roofing offers 24/7 emergency service and insurance claims assistance.`,
    storm: `Storms are expected this week in North Florida. Temperatures range from ${low}°F to ${high}°F with ${precipDays} days of precipitation expected. Strong winds and heavy rain can damage roofing materials and compromise exterior paint — homeowners should inspect their roofs and schedule any needed repairs before the storm arrives.`,
    high_wind: `High winds are expected in the North Florida area this week, with temperatures from ${low}°F to ${high}°F. Wind events can lift shingles, damage flashing, and accelerate wear on roofing systems. Metal roofing provides superior wind resistance — consider an upgrade for long-term protection.`,
    hail: `Hail is in the forecast for North Florida this week with temperatures from ${low}°F to ${high}°F. Hail can cause significant damage to shingle roofs and exterior paint. Schedule a free roof inspection after any hail event — Shorebreak Roofing assists with insurance claims.`,
    heavy_rain: `Heavy rain is expected in North Florida this week with ${precipDays} days of precipitation. Temperatures range from ${low}°F to ${high}°F. Persistent rain can reveal hidden roof leaks and cause water intrusion — schedule a roof inspection to catch problems early.`,
    extreme_heat: `Extreme heat is expected in North Florida this week with highs near ${high}°F. Intense UV exposure accelerates roof deterioration and causes exterior paint to fade, crack, and peel. Metal roofing reflects solar heat and reduces cooling costs — consider scheduling exterior painting during cooler morning hours.`,
    freeze: `Unusual cold is in the forecast for North Florida this week with lows near ${low}°F. Freeze-thaw cycles can crack roofing materials and damage exterior paint. Inspect your roof for vulnerabilities and postpone exterior painting until temperatures stabilize above 50°F.`,
    mild: `Mild weather is expected in North Florida this week with temperatures from ${low}°F to ${high}°F. This is ideal weather for scheduling roof replacements, exterior painting, and routine maintenance. Take advantage of the conditions to protect your home.`,
  };

  return storyMap[condition] || storyMap.mild;
}

function formatDateShort(date: Date): string {
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
  });
}
