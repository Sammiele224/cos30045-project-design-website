/* Load the supplied CSVs unchanged and preserve suppressed or missing values. */
import { d3, FILES, ROAD_GROUPS } from "./config.js?v=20261204b";

const TEXT = new Set([
  "state",
  "age_group",
  "sex",
  "status",
  "remoteness",
  "road_user",
  "series_note",
]);
const KEYS = {
  national: ["year"],
  states: ["year", "state"],
  ages: ["year", "age_group", "sex"],
  firstNations: ["year", "status"],
  ratios: ["year"],
  remoteGroups: ["year", "status", "remoteness"],
  remote: ["year", "remoteness"],
  firstNationsAge: ["year", "status", "age_group"],
  road: ["year", "road_user"],
  stateRoad: ["year", "state", "road_user"],
};

function parseRow(source) {
  return Object.fromEntries(
    Object.entries(source).map(([key, value]) => {
      const text = value.trim();
      if (TEXT.has(key)) return [key, text];
      if (key === "suppressed") return [key, text.toLowerCase() === "true"];
      // Suppressed cells and empty values are unavailable, not zero.
      if (["", "n.p.", "n.a.", ".."].includes(text)) return [key, null];
      const numeric = Number(text);
      if (!Number.isFinite(numeric))
        throw new Error("Invalid numeric field: " + key);
      return [key, numeric];
    }),
  );
}

function validate(name, rows) {
  const keys = KEYS[name];
  if (!rows.length || keys.some((key) => !rows.columns.includes(key)))
    throw new Error("Missing data in " + FILES[name]);
  const seen = new Set();
  for (const row of rows) {
    if (!Number.isInteger(row.year) || row.year < 2011 || row.year > 2021)
      throw new Error("Unexpected year in " + FILES[name]);
    const key = keys.map((field) => row[field]).join("|");
    if (seen.has(key)) throw new Error("Duplicate key in " + FILES[name]);
    seen.add(key);
    if ("population" in row && !(row.population > 0))
      throw new Error("Invalid population in " + FILES[name]);
    if (row.suppressed) {
      row.hospitalisations = null;
      row.rate_per_100k = null;
    }
  }
  // A missing national year would create a misleadingly continuous baseline or ratio.
  if (
    ["national", "ratios"].includes(name) &&
    new Set(rows.map((row) => row.year)).size !== 11
  )
    throw new Error("Missing annual year in " + FILES[name]);
  return rows.sort((a, b) => a.year - b.year);
}

export async function loadData() {
  const request = new AbortController();
  const timeout = setTimeout(() => request.abort(), 12000);
  try {
    const pairs = await Promise.all(
      Object.entries(FILES).map(async ([name, file]) => {
        const rows = await d3.csv(
          new URL("../../data/processed/" + file, import.meta.url),
          { signal: request.signal },
          parseRow,
        );
        return [name, validate(name, rows)];
      }),
    );
    return Object.fromEntries(pairs);
  } finally {
    clearTimeout(timeout);
    request.abort();
  }
}

function roadGroup(name) {
  if (name.startsWith("Car ")) return "Car occupants";
  if (name.startsWith("Heavy transport ")) return "Heavy transport occupants";
  return name;
}

export function roadRows(data, jurisdiction) {
  const input =
    jurisdiction === "Australia"
      ? data.road
      : data.stateRoad.filter((row) => row.state === jurisdiction);
  const grouped = d3.group(
    input,
    (row) => row.year,
    (row) => roadGroup(row.road_user),
  );
  return d3.range(2011, 2022).flatMap((year) =>
    ROAD_GROUPS.map((group) => {
      const source = grouped.get(year)?.get(group) ?? [];
      // A missing source category or any suppressed part keeps the combined value missing.
      const available =
        source.length > 0 &&
        source.every((row) => row.hospitalisations != null);
      const count = available
        ? d3.sum(source, (row) => row.hospitalisations)
        : null;
      const population =
        jurisdiction === "Australia"
          ? data.national.find((row) => row.year === year)?.population
          : data.states.find(
              (row) => row.year === year && row.state === jurisdiction,
            )?.population;
      return {
        year,
        road_user: group,
        hospitalisations: count,
        population,
        rate_per_100k:
          count != null && population > 0
            ? (count / population) * 100000
            : null,
      };
    }),
  );
}
