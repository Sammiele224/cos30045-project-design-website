/* Road-user admission shares and rate-growth small multiples. */
import {
  d3,
  ROAD_LABELS,
  decimal,
  precise,
  number,
  roadColour,
} from "../config.js?v=20261204b";
import { roadRows } from "../data.js?v=20261204b";
import { frame, plotHeadroom, group, readable, support, patternPaint } from "../helpers.js?v=20261204b";

export function roadCharts(data, jurisdiction, year) {
  const rows = roadRows(data, jurisdiction);
  const totals =
    jurisdiction === "Australia"
      ? data.national
      : data.states.filter((row) => row.state === jurisdiction);
  const total = totals.find((row) => row.year === year)?.hospitalisations;
  const baselines = new Map(
    rows
      .filter((row) => row.year === 2011)
      .map((row) => [row.road_user, row.rate_per_100k]),
  );
  const indexed = rows.map((row) => ({
    ...row,
    index:
      row.rate_per_100k != null && baselines.get(row.road_user) > 0
        ? (row.rate_per_100k / baselines.get(row.road_user)) * 100
        : null,
  }));
  const shares = rows
    .filter((row) => row.year === year)
    .map((row) => ({
      ...row,
      share:
        row.hospitalisations != null && total > 0
          ? (row.hospitalisations / total) * 100
          : null,
    }))
    .sort((a, b) => (b.share ?? -1) - (a.share ?? -1));
  const shareDescription = `${jurisdiction}, ${year}. Bars show each road-user group as a share of all ${number(total)} recorded hospitalisations. ${ROAD_LABELS[shares[0].road_user]} have the largest reported share, ${decimal(shares[0].share)}%. Suppressed or unavailable groups are left missing, so shares may not sum to 100%. Car and heavy-transport subcategories are combined for comparability with states.`;
  const compact = document.body.classList.contains("compact-desktop");
  const share = frame(
    "road-share-chart",
    "Road-user share of admissions in " + jurisdiction + ", " + year,
    shareDescription,
    (compact ? 260 : 340) + plotHeadroom(78),
  );
  const margin = {
    left: share.width < 400 ? 103 : 120,
    right: 45,
    top: 15,
    bottom: 30,
  };
  const x = d3
    .scaleLinear()
    .domain([
      0,
      Math.max(60, Math.ceil(d3.max(shares, (row) => row.share) / 10) * 10),
    ])
    .range([margin.left, share.width - margin.right]);
  const y = d3
    .scaleBand()
    .domain(shares.map((row) => row.road_user))
    .range([margin.top, share.height - margin.bottom])
    .padding(0.28);
  group(share.svg, "road-share-names")
    .selectAll("text")
    .data(shares, (row) => row.road_user)
    .join("text")
    .attr("x", margin.left - 8)
    .attr("y", (row) => y(row.road_user) + y.bandwidth() / 2 + 4)
    .attr("text-anchor", "end")
    .text((row) => ROAD_LABELS[row.road_user]);
  const bars = group(share.svg, "road-share-bars")
    .selectAll("rect")
    .data(shares, (row) => row.road_user)
    .join("rect")
    .attr("class", "data-bar")
    .attr("x", x(0))
    .attr("y", (row) => y(row.road_user))
    .attr("width", (row) => (row.share == null ? 0 : x(row.share) - x(0)))
    .attr("height", y.bandwidth())
    .attr("rx", 2)
    .attr("fill", (row) =>
      patternPaint(share.svg, row.road_user, roadColour(row.road_user)),
    );
  readable(
    bars,
    (row) =>
      `${jurisdiction}, ${year}, ${ROAD_LABELS[row.road_user]}: ${row.share == null ? "Not reported" : decimal(row.share) + "% of all admissions, " + number(row.hospitalisations) + " hospitalisations"}`,
  );
  group(share.svg, "road-share-values")
    .selectAll("text")
    .data(shares, (row) => row.road_user)
    .join("text")
    .attr("x", (row) => x(row.share ?? 0) + 5)
    .attr("y", (row) => y(row.road_user) + y.bandwidth() / 2 + 4)
    .text((row) => (row.share == null ? "—" : decimal(row.share) + "%"));
  group(
    share.svg,
    "road-share-axis",
    `translate(0,${share.height - margin.bottom})`,
  ).call(
    d3
      .axisBottom(x)
      .ticks(3)
      .tickFormat((value) => value + "%")
      .tickSizeOuter(0),
  );
  document.getElementById("road-share-title").textContent =
    `${ROAD_LABELS[shares[0].road_user]} lead the reported share · ${jurisdiction}, ${year}`;
  support("road-share-support", {
    title: "Road-user admission shares, " + jurisdiction + ", " + year,
    description: shareDescription,
    rows: shares,
    columns: [
      ["Road user", (row) => ROAD_LABELS[row.road_user]],
      ["Hospitalisations", (row) => number(row.hospitalisations)],
      [
        "Share of all admissions",
        (row) =>
          row.share == null ? "Not reported" : precise(row.share) + "%",
      ],
      ["Rate per 100,000", (row) => precise(row.rate_per_100k)],
    ],
    files: jurisdiction === "Australia" ? ["road"] : ["stateRoad"],
    unit: "share of hospital admissions",
  });

  const shown = shares
    .filter((row) => row.hospitalisations != null)
    .slice(0, 4)
    .map((row) => row.road_user);
  const maximum = Math.max(
    150,
    Math.ceil(
      (d3.max(
        indexed.filter((row) => shown.includes(row.road_user)),
        (row) => row.index,
      ) ?? 100) / 50,
    ) * 50,
  );
  const growthDescription = `Four largest reported road-user groups in ${jurisdiction} for ${year}, ranked by admissions. Each panel uses a shared rate-index scale from zero to ${maximum}, with 2011 equal to 100. A missing or zero 2011 baseline prevents an index from being calculated. The exact-value table contains all road-user groups and years. For Australia, pedal-cyclist rates grew about 32% from 2011 to 2021 and pedestrian rates fell about 26%.`;
  const plotWidth = document.getElementById("road-growth-chart").clientWidth;
  const columns = compact || plotWidth >= 470 ? 2 : 1;
  const columnGap = columns === 2 ? 30 : 0;
  const rowGap = 20;
  const panelRows = Math.ceil(shown.length / columns);
  const panelHeight = (compact ? 136 : 158) + Math.round(plotHeadroom(84) / 2);
  const growth = frame(
    "road-growth-chart",
    "Road-user rate growth in " + jurisdiction,
    growthDescription,
    panelRows * panelHeight + Math.max(0, panelRows - 1) * rowGap + 6,
  );
  const panelWidth = (growth.width - (columns - 1) * columnGap) / columns;
  const plotBottom = panelHeight - 32;
  const gy = d3.scaleLinear().domain([0, maximum]).range([plotBottom, 30]);
  const panels = group(growth.svg, "road-growth-panels")
    .selectAll("g.road-facet")
    .data(shown, (key) => key)
    .join("g")
    .attr("class", "road-facet")
    .attr("data-emphasis", (key) => key)
    .attr(
      "transform",
      (_, index) =>
        `translate(${(index % columns) * (panelWidth + columnGap)},${Math.floor(index / columns) * (panelHeight + rowGap)})`,
    );
  panels.each(function (key) {
    const panel = d3.select(this);
    const gx = d3
      .scaleLinear()
      .domain([2011, 2021])
      .range([33, panelWidth - 20]);
    const values = indexed.filter((row) => row.road_user === key);
    const line = d3
      .line()
      .defined((row) => Number.isFinite(row.index))
      .x((row) => gx(row.year))
      .y((row) => gy(row.index));
    panel
      .selectAll("text.facet-heading")
      .data([key])
      .join("text")
      .attr("class", "facet-heading direct-label")
      .attr("x", 5)
      .attr("y", 15)
      .text(ROAD_LABELS[key]);
    panel
      .selectAll("path.facet-line")
      .data([values])
      .join("path")
      .attr("class", "series-line facet-line")
      .attr("stroke", roadColour(key))
      .attr("d", line);
    panel
      .selectAll("line.facet-base")
      .data([100])
      .join("line")
      .attr("class", "reference facet-base")
      .attr("x1", gx(2011))
      .attr("x2", gx(2021))
      .attr("y1", gy(100))
      .attr("y2", gy(100));
    panel
      .selectAll("line.year-marker")
      .data([year])
      .join("line")
      .attr("class", "reference year-marker")
      .attr("x1", gx)
      .attr("x2", gx)
      .attr("y1", 27)
      .attr("y2", plotBottom);
    const valid = values.filter((row) => Number.isFinite(row.index));
    panel
      .selectAll("circle.facet-dot")
      .data(valid, (row) => row.year)
      .join("circle")
      .attr("class", "facet-dot")
      .attr("cx", (row) => gx(row.year))
      .attr("cy", (row) => gy(row.index))
      .attr("r", (row) => (row.year === year ? 4 : 2.2))
      .attr("fill", roadColour(key));
    const hits = panel
      .selectAll("circle.hit-point")
      .data(valid, (row) => row.year)
      .join("circle")
      .attr("class", "hit-point")
      .attr("cx", (row) => gx(row.year))
      .attr("cy", (row) => gy(row.index))
      .attr("r", 12);
    readable(
      hits,
      (row) =>
        `${jurisdiction}, ${ROAD_LABELS[key]}, ${row.year}: ${decimal(row.rate_per_100k)} per 100,000, index ${decimal(row.index)} with 2011 equal to 100`,
      { emphasis: () => key },
    );
    panel
      .selectAll("text.no-baseline")
      .data(valid.length ? [] : [key])
      .join("text")
      .attr("class", "no-baseline")
      .attr("x", 29)
      .attr("y", 70)
      .text("No 2011 baseline");
    panel
      .selectAll("g.facet-x")
      .data([0])
      .join("g")
      .attr("class", "facet-x")
      .attr("transform", `translate(0,${plotBottom})`)
      .call(
        d3
          .axisBottom(gx)
          .tickValues([2011, 2021])
          .tickFormat(d3.format("d"))
          .tickSizeOuter(0),
      );
    panel
      .selectAll("g.facet-y")
      .data([0])
      .join("g")
      .attr("class", "facet-y")
      .attr("transform", "translate(33,0)")
      .call(
        d3
          .axisLeft(gy)
          .tickValues(
            [0, 100, maximum].filter(
              (value, index, all) => all.indexOf(value) === index,
            ),
          )
          .tickSizeOuter(0),
      );
  });
  const leader = indexed
    .filter(
      (row) =>
        row.year === year && shown.includes(row.road_user) && row.index != null,
    )
    .sort((a, b) => b.index - a.index)[0];
  const finding =
    year === 2011
      ? "All four groups start at 100 in 2011"
      : !leader
        ? "Growth needs a reported 2011 baseline"
        : Math.abs(leader.index - 100) < 0.05
          ? `${ROAD_LABELS[leader.road_user]} stayed near the baseline`
          : `${ROAD_LABELS[leader.road_user]} ${leader.index > 100 ? "grew most" : "fell least"} among these groups`;
  document.getElementById("road-growth-title").textContent =
    `${finding} · ${jurisdiction}`;
  document.getElementById("road-year-value").textContent = year;
  support("road-growth-support", {
    title: "Road-user rates and growth, " + jurisdiction + ", 2011–2021",
    description: growthDescription,
    rows: indexed,
    columns: [
      ["Road user", (row) => ROAD_LABELS[row.road_user]],
      ["Year", (row) => row.year],
      ["Hospitalisations", (row) => number(row.hospitalisations)],
      ["Rate per 100,000", (row) => precise(row.rate_per_100k)],
      ["Index, 2011 = 100", (row) => precise(row.index)],
    ],
    files: jurisdiction === "Australia" ? ["road"] : ["stateRoad"],
    unit: "rate index: 2011 = 100",
  });
}
