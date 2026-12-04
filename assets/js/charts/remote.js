/* Labelled remoteness endpoints: change over time or a population-group gap. */
import { d3, COLOURS, AREAS, GROUPS, decimal, precise } from "../config.js?v=20261204b";
import { frame, plotHeadroom, group, readable, support } from "../helpers.js?v=20261204b";

export function remoteChart(data, mode) {
  const gap = mode === "gap";
  const labels = gap ? ["First Nations", "Non-Indigenous"] : ["2011", "2021"];
  const colours = gap
    ? [COLOURS.blue, COLOURS.purple]
    : [COLOURS.grey, COLOURS.teal];
  const points = AREAS.flatMap((area, rowIndex) =>
    labels.map((label, index) => {
      const source = gap
        ? data.remoteGroups.find(
            (row) =>
              row.year === 2021 &&
              row.remoteness === area &&
              row.status === GROUPS[index],
          )
        : data.remote.find(
            (row) =>
              row.year === (index === 0 ? 2011 : 2021) &&
              row.remoteness === area,
          );
      return {
        area,
        rowIndex,
        index,
        label,
        colour: colours[index],
        value: source?.rate_per_100k ?? null,
      };
    }),
  );
  const description = gap
    ? "The 2021 comparison shows First Nations and non-Indigenous rates within each remoteness area. In Remote areas they are 333.39 and 174.07 per 100,000 respectively. The line joins two rates; it is not a count or a causal effect."
    : "Each area joins its 2011 and 2021 crude rates. The 2021 rates are 142.13 in Major Cities, 171.61 in Regional areas and 224.79 in Remote areas. Remote rates are about 225 at both endpoints. Remoteness describes usual residence.";
  const chart = frame(
    "remote-chart",
    gap
      ? "Remoteness and population status, 2021"
      : "Remoteness rates, 2011 and 2021",
    description,
    280 + plotHeadroom(72),
  );
  const { svg, width } = chart;
  const x = d3
    .scaleLinear()
    .domain([0, 400])
    .range([12, width - 15]);
  const rowY = (index) => 74 + index * (65 + (chart.height - 280) / 3);
  const lines = AREAS.map((area, index) => ({
    area,
    index,
    points: points.filter((point) => point.area === area),
  }));
  group(svg, "remote-connectors")
    .selectAll("line")
    .data(lines, (row) => row.area)
    .join("line")
    .attr("class", "mark-line")
    .attr("data-emphasis", (row) => row.area)
    .attr("x1", (row) => x(row.points[0].value ?? 0))
    .attr("x2", (row) => x(row.points[1].value ?? 0))
    .attr("y1", (row) => rowY(row.index))
    .attr("y2", (row) => rowY(row.index))
    .attr("stroke", "var(--muted)")
    .attr("stroke-width", 2);
  group(svg, "remote-area-labels")
    .selectAll("text")
    .data(lines, (row) => row.area)
    .join("text")
    .attr("x", 12)
    .attr("y", (row) => rowY(row.index) - 27)
    .attr("class", "direct-label")
    .attr("data-emphasis", (row) => row.area)
    .text((row) => row.area);
  group(svg, "remote-dots")
    .selectAll("circle")
    .data(points, (row) => row.area + row.index)
    .join("circle")
    .attr("data-emphasis", (row) => row.area)
    .attr("cx", (row) => x(row.value ?? 0))
    .attr("cy", (row) => rowY(row.rowIndex))
    .attr("r", 6)
    .attr("fill", (row) => (row.index === 0 ? "var(--panel)" : row.colour))
    .attr("stroke", (row) => row.colour)
    .attr("stroke-width", 2.2);
  const hit = group(svg, "remote-hits")
    .selectAll("circle")
    .data(points, (row) => row.area + row.index)
    .join("circle")
    .attr("class", "hit-point")
    .attr("cx", (row) => x(row.value ?? 0))
    .attr("cy", (row) => rowY(row.rowIndex))
    .attr("r", 12);
  readable(
    hit,
    (row) =>
      `${row.area}, ${row.label}: ${precise(row.value)} hospitalisations per 100,000`,
    { columns: 2, emphasis: (row) => row.area },
  );
  group(svg, "remote-values")
    .selectAll("text")
    .data(points, (row) => row.area + row.index)
    .join("text")
    .attr("data-emphasis", (row) => row.area)
    .attr("x", (row) => x(row.value ?? 0) + (row.index === 0 ? -7 : 7))
    .attr("y", (row) => rowY(row.rowIndex) + (row.index === 0 ? -9 : 20))
    .attr("text-anchor", (row) => (row.index === 0 ? "end" : "start"))
    .text((row) => decimal(row.value));
  const legend = group(svg, "remote-legend")
    .selectAll("g")
    .data(labels.map((label, index) => ({ label, index })))
    .join("g")
    .attr(
      "transform",
      (row) =>
        `translate(${12 + row.index * (gap ? Math.max(130, width / 2) : 100)},20)`,
    );
  legend
    .selectAll("circle")
    .data((row) => [row])
    .join("circle")
    .attr("r", 4.5)
    .attr("fill", (row) =>
      row.index === 0 ? "var(--panel)" : colours[row.index],
    )
    .attr("stroke", (row) => colours[row.index])
    .attr("stroke-width", 2);
  legend
    .selectAll("text")
    .data((row) => [row])
    .join("text")
    .attr("x", 11)
    .attr("y", 4)
    .text((row) => row.label);
  group(svg, "remote-axis", `translate(0,${chart.height - 38})`).call(
    d3
      .axisBottom(x)
      .tickValues(width < 400 ? [0, 200, 400] : [0, 100, 200, 300, 400])
      .tickSizeOuter(0),
  );
  group(svg, "remote-unit")
    .selectAll("text")
    .data([0])
    .join("text")
    .attr("x", 12)
    .attr("y", chart.height - 4)
    .text("Hospitalisations per 100,000");
  document.getElementById("remote-title").textContent = gap
    ? "The 2021 group gap is largest in Remote areas"
    : "Remote rates were high at both endpoints";
  support("remote-support", {
    title: gap
      ? "Remoteness by population group, 2021"
      : "Remoteness change, 2011 and 2021",
    description,
    rows: points,
    columns: [
      ["Area", (row) => row.area],
      ["Comparison", (row) => row.label],
      ["Rate per 100,000", (row) => precise(row.value)],
    ],
    files: gap ? ["remoteGroups"] : ["remote"],
  });
}
