/* Sex totals use summed counts and populations; age profiles use the source All-sex rows. */
import {
  d3,
  COLOURS,
  SEX_COLOURS,
  AGE_ORDER,
  ageLabel,
  decimal,
  precise,
  number,
} from "../config.js?v=20261204b";
import { frame, plotHeadroom, group, readable, support } from "../helpers.js?v=20261204b";

export function ageContext(data, year) {
  const source = data.ages.filter((row) => row.year === year);
  const totals = ["Male", "Female"].map((sex) => {
    const rows = source.filter((row) => row.sex === sex);
    const available =
      rows.length === AGE_ORDER.length &&
      rows.every((row) => row.hospitalisations != null && row.population > 0);
    const count = available
      ? d3.sum(rows, (row) => row.hospitalisations)
      : null;
    const population = available ? d3.sum(rows, (row) => row.population) : null;
    return {
      sex,
      hospitalisations: count,
      population,
      rate: available ? (count / population) * 100000 : null,
    };
  });
  document.getElementById("age-year-value").textContent = year;
  const allRows = source.filter((row) => row.sex === "All");
  const allCount =
    allRows.length === AGE_ORDER.length &&
    allRows.every((row) => row.hospitalisations != null)
      ? d3.sum(allRows, (row) => row.hospitalisations)
      : null;
  const pictograms = sexPictograms(totals, allCount, year);
  const difference =
    allCount == null
      ? 0
      : allCount - d3.sum(totals, (row) => row.hospitalisations);
  document.getElementById("sex-readout").textContent =
    "Each figure ≈ 1% (rounded)." +
    (difference
      ? ` Male + Female counts are ${number(difference)} below the All-sex total.`
      : "");
  const description =
    pictograms.description +
    " Rates sum the counts and populations across non-overlapping age bands before dividing; subgroup rates are not averaged.";
  support("sex-support", {
    title: "Admission shares and rates by recorded sex, " + year,
    description,
    rows: pictograms.rows,
    columns: [
      ["Sex", (r) => r.sex],
      ["Share of all admissions", (r) => precise(r.share) + "%"],
      ["Admissions", (r) => number(r.hospitalisations)],
      ["Population", (r) => number(r.population)],
      ["Rate per 100,000", (r) => precise(r.rate)],
    ],
    files: ["ages"],
    unit: "admission shares (%)",
  });

  const rows = AGE_ORDER.map(
    (age) =>
      source.find((row) => row.age_group === age && row.sex === "All") ?? {
        age_group: age,
        rate_per_100k: null,
      },
  );
  const peak = d3.greatest(
    rows.filter((r) => r.rate_per_100k != null),
    (r) => r.rate_per_100k,
  );
  const ageDescription = `All-sex age profile in ${year}. The highest rate is ${precise(peak?.rate_per_100k)} per 100,000 for ages ${ageLabel(peak?.age_group ?? "")}. These are the source All-sex rows; Male and Female totals are not added to them.`;
  const chart = frame(
    "age-profile-chart",
    "Hospitalisation rates by age, all sexes, " + year,
    ageDescription,
    230 + plotHeadroom(74),
  );
  const x = d3
    .scaleLinear()
    .domain([0, 400])
    .range([49, chart.width - 44]);
  const y = d3.scaleBand().domain(AGE_ORDER).range([8, chart.height - 44]).padding(0.3);
  const bars = group(chart.svg, "age-profile-bars")
    .selectAll("rect")
    .data(rows, (r) => r.age_group)
    .join("rect")
    .attr("class", "data-bar")
    .attr("x", x(0))
    .attr("y", (r) => y(r.age_group))
    .attr("height", y.bandwidth())
    .attr("width", (r) =>
      r.rate_per_100k == null ? 0 : x(r.rate_per_100k) - x(0),
    )
    .attr("fill", (r) =>
      r.age_group === peak?.age_group ? COLOURS.teal : COLOURS.blue,
    )
    .attr("rx", 2);
  readable(
    bars,
    (r) =>
      `${year}, all sexes, ages ${ageLabel(r.age_group)}: ${precise(r.rate_per_100k)} per 100,000`,
  );
  group(chart.svg, "age-profile-names")
    .selectAll("text")
    .data(rows)
    .join("text")
    .attr("x", 32)
    .attr("y", (r) => y(r.age_group) + y.bandwidth() / 2 + 4)
    .attr("text-anchor", "end")
    .text((r) => ageLabel(r.age_group));
  group(chart.svg, "age-profile-values")
    .selectAll("text")
    .data(rows)
    .join("text")
    .attr("x", (r) => x(r.rate_per_100k ?? 0) + 5)
    .attr("y", (r) => y(r.age_group) + y.bandwidth() / 2 + 4)
    .text((r) => (r.rate_per_100k == null ? "—" : decimal(r.rate_per_100k)));
  group(chart.svg, "age-profile-axis", `translate(0,${chart.height - 33})`).call(
    d3
      .axisBottom(x)
      .tickValues(chart.width < 400 ? [0, 200, 400] : [0, 100, 200, 300, 400])
      .tickSizeOuter(0),
  );
  group(chart.svg, "age-profile-unit")
    .selectAll("text")
    .data([0])
    .join("text")
    .attr("x", 49)
    .attr("y", chart.height)
    .text("Hospitalisations per 100,000");
  support("age-profile-support", {
    title: "All-sex rates by age, " + year,
    description: ageDescription,
    rows,
    columns: [
      ["Age group", (r) => ageLabel(r.age_group)],
      ["Admissions", (r) => number(r.hospitalisations)],
      ["Rate per 100,000", (r) => precise(r.rate_per_100k)],
    ],
    files: ["ages"],
  });
  const highest = d3.greatest(
    source.filter((row) => row.sex !== "All"),
    (row) => row.rate_per_100k,
  );
  document.getElementById("age-heading").textContent =
    `${highest.sex === "Male" ? "Males" : "Females"} aged ${ageLabel(highest.age_group)} had the highest rate in ${year}.`;
  document.getElementById("age-takeaway").replaceChildren(
    Object.assign(document.createElement("strong"), {
      textContent: "What this means",
    }),
    document.createTextNode(
      ` Admission shares show volume; population rates and the age profile show different comparisons.`,
    ),
  );
}

function sexPictograms(totals, allCount, year) {
  const rows = totals.map((row) => ({
    ...row,
    share:
      row.hospitalisations != null && allCount > 0
        ? (row.hospitalisations / allCount) * 100
        : null,
  }));
  const narrow =
    document.getElementById("sex-pictogram-chart").clientWidth <
    (document.body.classList.contains("compact-desktop") ? 340 : 480);
  const columns = narrow ? 10 : 20;
  const cellHeight = (narrow ? 18 : 22) + plotHeadroom(narrow ? 3 : 6);
  const rowsPerGrid = 100 / columns;
  const rowHeight = rowsPerGrid * cellHeight + (narrow ? 68 : 54);
  const description = `Shares of all ${number(allCount)} admissions in ${year}: ${rows.map((r) => r.sex + " " + precise(r.share) + "%").join("; ")}. Each small person stands for about one percent; the coloured count is rounded to a whole person. The large labels and exact table retain the unrounded percentages. These shares describe recorded admissions, not individual risk.`;
  const { svg, width } = frame(
    "sex-pictogram-chart",
    "Share of admissions by recorded sex, " + year,
    description,
    rowHeight * 2,
  );
  for (const sex of ["Male", "Female"]) {
    const symbol = svg
      .select("defs")
      .selectAll("symbol.person-" + sex)
      .data([sex])
      .join("symbol")
      .attr("class", "person-" + sex)
      .attr("id", "person-" + sex)
      .attr("viewBox", "0 0 40 80");
    symbol
      .selectAll("circle")
      .data([0])
      .join("circle")
      .attr("cx", 20)
      .attr("cy", 8)
      .attr("r", 6)
      .attr("fill", "currentColor");
    symbol
      .selectAll("path")
      .data(
        sex === "Male"
          ? ["M11 19h18v29H11Z", "M8 23v22M32 23v22M15 47v27M25 47v27"]
          : ["M17 19h6l12 34H5Z", "M15 23 5 42M25 23l10 19M14 53v21M26 53v21"],
      )
      .join("path")
      .attr("d", (d) => d)
      .attr("fill", (_, i) => (i === 0 ? "currentColor" : "none"))
      .attr("stroke", "currentColor")
      .attr("stroke-width", (_, i) => (i === 0 ? 0 : 6))
      .attr("stroke-linecap", "round")
      .attr("stroke-linejoin", "round");
  }
  const groups = group(svg, "sex-pictogram-rows")
    .selectAll("g.sex-pictogram-row")
    .data(rows, (row) => row.sex)
    .join("g")
    .attr("class", "sex-pictogram-row")
    .attr("transform", (_, i) => `translate(0,${i * rowHeight})`);
  groups.each(function (row) {
    const g = d3.select(this),
      colour = SEX_COLOURS[row.sex];
    g.selectAll("text.sex-pictogram-name")
      .data([row])
      .join("text")
      .attr("class", "sex-pictogram-name direct-label")
      .attr("x", 8)
      .attr("y", 17)
      .text(row.sex);
    g.selectAll("use.person-large")
      .data([row])
      .join("use")
      .attr("class", "person-large")
      .attr("aria-hidden", "true")
      .attr("href", "#person-" + row.sex)
      .attr("x", 0)
      .attr("y", 30)
      .attr("width", 64)
      .attr("height", 128)
      .style("color", colour);
    g.selectAll("text.sex-pictogram-percent")
      .data([row])
      .join("text")
      .attr("class", "sex-pictogram-percent")
      .attr("x", 32)
      .attr("y", row.sex === "Male" ? 82 : 94)
      .attr("text-anchor", "middle")
      .style("fill", "#071428")
      .style("font-size", "12px")
      .style("font-weight", "800")
      .selectAll("tspan")
      .data(row.share == null ? ["—"] : [decimal(row.share), "%"])
      .join("tspan")
      .attr("x", 32)
      .attr("dy", (_, i) =>
        i ? (document.body.classList.contains("compact-desktop") ? 16 : 12) : 0,
      )
      .text((value) => value);
    const cells =
      row.share == null
        ? []
        : d3
            .range(100)
            .map((index) => ({ index, active: index < Math.round(row.share) }));
    const cellWidth = (width - 106) / columns;
    const iconWidth = narrow ? 8 : 10;
    g.selectAll("use.person-small")
      .data(cells, (d) => d.index)
      .join("use")
      .attr("class", "person-small")
      .attr("aria-hidden", "true")
      .attr("href", "#person-" + row.sex)
      .attr("x", (d) => 104 + (d.index % columns) * cellWidth)
      .attr("y", (d) => 32 + Math.floor(d.index / columns) * cellHeight)
      .attr("width", iconWidth)
      .attr("height", iconWidth * 2)
      .style("color", (d) => (d.active ? colour : "#6b7d96"))
      .attr("data-coloured", (d) => String(d.active));
    g.selectAll("text.sex-pictogram-rate")
      .data([row])
      .join("text")
      .attr("class", "sex-pictogram-rate")
      .attr("x", 104)
      .attr("y", rowHeight - (narrow ? 24 : 8))
      .selectAll("tspan")
      .data(
        narrow
          ? [
              `${decimal(row.rate)} per 100,000`,
              `${number(row.hospitalisations)} admissions`,
            ]
          : [
              `${decimal(row.rate)} per 100,000 · ${number(row.hospitalisations)} admissions`,
            ],
      )
      .join("tspan")
      .attr("x", 104)
      .attr("dy", (_, i) => (i ? 16 : 0))
      .text((value) => value);
  });
  readable(groups, (row) =>
    `${row.sex}: ${decimal(row.share)}% of admissions, ${decimal(row.rate)} per 100,000 people`,
  );
  return { rows, description };
}
