/* Back-to-back age and sex bars with matching zero-based scales. */
import {
  d3,
  SEX_COLOURS,
  AGE_ORDER,
  ageLabel,
  decimal,
  precise,
} from "../config.js?v=20261204b";
import { frame, group, readable, support, patternPaint } from "../helpers.js?v=20261204b";

export function ageChart(data, year) {
  const rows = data.ages.filter(
    (row) => row.year === year && row.sex !== "All",
  );
  const male = rows.find(
    (row) => row.age_group === "17-25" && row.sex === "Male",
  );
  const female = rows.find(
    (row) => row.age_group === "17-25" && row.sex === "Female",
  );
  const description = `Age and sex rates in ${year}. Male bars extend left and female bars right, on the same zero-based 0–400 scale. For ages 17–25, the male rate is ${decimal(male?.rate_per_100k)} and the female rate is ${decimal(female?.rate_per_100k)} per 100,000. These are population rates, not rates per trip.`;
  const chart = frame(
    "age-chart",
    "Age and sex hospitalisation rates in " + year,
    description,
    330,
  );
  const { svg, width } = chart;
  const middle = width / 2,
    leftZero = middle - 29,
    rightZero = middle + 29;
  const length = d3
    .scaleLinear()
    .domain([0, 400])
    .range([0, Math.max(10, middle - 79)]);
  const y = d3.scaleBand().domain(AGE_ORDER).range([46, 284]).padding(0.24);
  const records = AGE_ORDER.flatMap((age) =>
    ["Male", "Female"].map(
      (sex) =>
        rows.find((row) => row.age_group === age && row.sex === sex) ?? {
          year,
          age_group: age,
          sex,
          rate_per_100k: null,
        },
    ),
  );
  const bars = group(svg, "age-bars")
    .selectAll("rect")
    .data(records, (row) => row.age_group + row.sex)
    .join("rect")
    .attr("class", "data-bar")
    .attr("x", (row) =>
      row.sex === "Male"
        ? leftZero - length(row.rate_per_100k ?? 0)
        : rightZero,
    )
    .attr("y", (row) => y(row.age_group))
    .attr("width", (row) =>
      row.rate_per_100k == null ? 0 : length(row.rate_per_100k),
    )
    .attr("height", y.bandwidth())
    .attr("rx", 2)
    .attr("fill", (row) =>
      patternPaint(svg, row.sex.toLowerCase(), SEX_COLOURS[row.sex]),
    );
  readable(
    bars,
    (row) =>
      `${year}, ${row.sex}, age ${ageLabel(row.age_group)}: ${decimal(row.rate_per_100k)} per 100,000`,
    { columns: 2 },
  );
  group(svg, "age-labels")
    .selectAll("text")
    .data(AGE_ORDER)
    .join("text")
    .attr("x", middle)
    .attr("y", (age) => y(age) + y.bandwidth() / 2 + 4)
    .attr("text-anchor", "middle")
    .text(ageLabel);
  group(svg, "age-values")
    .selectAll("text")
    .data(records, (row) => row.age_group + row.sex)
    .join("text")
    .attr("x", (row) => (row.sex === "Male" ? 1 : width - 1))
    .attr("y", (row) => y(row.age_group) + y.bandwidth() / 2 + 4)
    .attr("text-anchor", (row) => (row.sex === "Male" ? "start" : "end"))
    .text((row) =>
      row.rate_per_100k == null ? "—" : decimal(row.rate_per_100k),
    );
  const headers = [
    { x: leftZero, label: "Male", anchor: "end" },
    { x: rightZero, label: "Female", anchor: "start" },
  ];
  group(svg, "age-headings")
    .selectAll("text")
    .data(headers)
    .join("text")
    .attr("x", (row) => row.x)
    .attr("y", 28)
    .attr("text-anchor", (row) => row.anchor)
    .attr("class", "direct-label")
    .text((row) => row.label);
  group(svg, "age-zero-lines")
    .selectAll("line")
    .data([leftZero, rightZero])
    .join("line")
    .attr("x1", (d) => d)
    .attr("x2", (d) => d)
    .attr("y1", 40)
    .attr("y2", 290)
    .attr("stroke", "var(--line)");
  const left = d3
    .scaleLinear()
    .domain([400, 0])
    .range([leftZero - length(400), leftZero]);
  const right = d3
    .scaleLinear()
    .domain([0, 400])
    .range([rightZero, rightZero + length(400)]);
  group(svg, "age-left-axis", "translate(0,296)").call(
    d3
      .axisBottom(left)
      .tickValues(width < 500 ? [400, 0] : [400, 200, 0])
      .tickSizeOuter(0),
  );
  group(svg, "age-right-axis", "translate(0,296)").call(
    d3
      .axisBottom(right)
      .tickValues(width < 500 ? [0, 400] : [0, 200, 400])
      .tickSizeOuter(0),
  );
  document.getElementById("age-year-value").textContent = year;
  document.getElementById("age-title").textContent =
    `Male rates are higher · ${year}`;
  document.getElementById("age-takeaway").replaceChildren(
    Object.assign(document.createElement("strong"), {
      textContent: "What this means",
    }),
    document.createTextNode(
      ` In ${year}, the male rate for ages 17–25 was ${decimal(male?.rate_per_100k)}, compared with ${decimal(female?.rate_per_100k)} for females of the same age.`,
    ),
  );
  support("age-support", {
    title: "Age and sex rates, " + year,
    description,
    rows: records,
    columns: [
      ["Age group", (row) => ageLabel(row.age_group)],
      ["Sex", (row) => row.sex],
      ["Rate per 100,000", (row) => precise(row.rate_per_100k)],
    ],
    files: ["ages"],
  });
}
