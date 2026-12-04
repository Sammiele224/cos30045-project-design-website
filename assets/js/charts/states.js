/* State-to-national heatmap linked to a state timeline on a shared rate scale. */
import { d3, COLOURS, STATES, YEARS, decimal, precise } from "../config.js?v=20261204b";
import {
  frame,
  plotHeadroom,
  group,
  axes,
  readable,
  support,
  drawLine,
  pointMarks,
  textColour,
  ink,
} from "../helpers.js?v=20261204b";

export function stateCharts(data, state, select) {
  const national = new Map(
    data.national.map((row) => [row.year, row.rate_per_100k]),
  );
  const order = data.states
    .filter((row) => row.year === 2021)
    .sort((a, b) => b.rate_per_100k - a.rate_per_100k)
    .map((row) => row.state);
  const cells = order.flatMap((name) =>
    YEARS.map((year) => {
      const source = data.states.find(
        (row) => row.state === name && row.year === year,
      );
      // An absent year remains an unavailable cell rather than borrowing another year.
      return {
        year,
        state: name,
        rate_per_100k: source?.rate_per_100k ?? null,
        ratio:
          source?.rate_per_100k != null
            ? source.rate_per_100k / national.get(year)
            : null,
      };
    }),
  );
  const description =
    "Rows are sorted by the 2021 state rate. Each cell divides the state rate by Australia’s rate in that year. The Northern Territory is highest in every year. Its 2020 rate is about 2.1 times the national rate. Dashed cells identify Victoria’s 2011 pre-break figure and NSW figures from the 2017 break onward.";
  const heat = frame(
    "states-chart",
    "State rates relative to Australia, 2011–2021",
    description,
    328 + plotHeadroom(74),
    336,
  );
  // Explicit dimensions keep Safari's intrinsic SVG sizing consistent under zoom.
  heat.svg
    .style("width", heat.width + "px")
    .style("height", heat.height + "px");
  const x = d3
    .scaleBand()
    .domain(YEARS)
    .range([42, heat.width - 5])
    .padding(0.08);
  const y = d3.scaleBand().domain(order).range([35, heat.height - 15]).padding(0.08);
  const colour = d3
    .scaleDiverging([-1, 0, 1], (t) => d3.interpolateRdBu(1 - t))
    .clamp(true);
  group(heat.svg, "state-years", "translate(0,29)")
    .call(
      d3
        .axisTop(x)
        .tickFormat((year) => (heat.width < 550 ? String(year).slice(2) : year))
        .tickSize(0),
    )
    .select(".domain")
    .remove();
  group(heat.svg, "state-names", "translate(37,0)")
    .call(d3.axisLeft(y).tickSize(0))
    .select(".domain")
    .remove();
  const grid = group(heat.svg, "heat-cells")
    .selectAll("g")
    .data(cells, (row) => row.state + row.year)
    .join("g");
  const rects = grid
    .selectAll("rect")
    .data((row) => [row])
    .join("rect")
    .attr("class", "cell")
    .attr("x", (row) => x(row.year))
    .attr("y", (row) => y(row.state))
    .attr("width", x.bandwidth())
    .attr("height", y.bandwidth())
    .attr("rx", 2)
    .attr("fill", (row) =>
      row.ratio == null ? "transparent" : colour(Math.log2(row.ratio)),
    )
    .attr("stroke", (row) =>
      row.state === state.jurisdiction && row.year === state.year
        ? ink()
        : (row.state === "NSW" && row.year >= 2017) ||
            (row.state === "Vic" && row.year === 2011)
          ? ink()
          : "none",
    )
    .attr("stroke-width", (row) =>
      row.state === state.jurisdiction && row.year === state.year ? 2.5 : 1.2,
    )
    .attr("stroke-dasharray", (row) =>
      (row.state === "NSW" && row.year >= 2017) ||
      (row.state === "Vic" && row.year === 2011)
        ? "3 2"
        : null,
    );
  readable(
    rects,
    (row) =>
      `${STATES[row.state]}, ${row.year}: ${precise(row.rate_per_100k)} per 100,000; ${precise(row.ratio)} times the national rate. Press Enter to select.`,
    { columns: 11, activate: (row) => select(row.state, row.year) },
  );
  grid
    .selectAll("text")
    .data((row) => [row])
    .join("text")
    .attr("x", (row) => x(row.year) + x.bandwidth() / 2)
    .attr("y", (row) => y(row.state) + y.bandwidth() / 2 + 4)
    .attr("text-anchor", "middle")
    .style(
      "fill",
      (row) =>
        row.ratio == null ? ink() : textColour(colour(Math.log2(row.ratio))),
      "important",
    )
    .style("forced-color-adjust", "none")
    .style("pointer-events", "none")
    .text((row) => (row.ratio == null ? "—" : decimal(row.ratio)));
  support("states-support", {
    title: "State rates and national comparison",
    description,
    rows: cells,
    columns: [
      ["State", (row) => STATES[row.state]],
      ["Year", (row) => row.year],
      ["Rate per 100,000", (row) => precise(row.rate_per_100k)],
      ["National rate", (row) => precise(national.get(row.year))],
      ["Ratio to national", (row) => precise(row.ratio)],
    ],
    files: ["states"],
  });

  const selected = YEARS.map(
    (year) =>
      data.states.find(
        (row) => row.state === state.jurisdiction && row.year === year,
      ) ?? { year, state: state.jurisdiction, rate_per_100k: null },
  );
  const selectedName = STATES[state.jurisdiction];
  const current = selected.find((row) => row.year === state.year);
  const position =
    current?.rate_per_100k > national.get(state.year)
      ? "above"
      : current?.rate_per_100k < national.get(state.year)
        ? "below"
        : "at";
  document.getElementById("state-trend-title").textContent =
    current?.rate_per_100k == null
      ? `No rate is reported for ${selectedName} in ${state.year}`
      : `${selectedName} sits ${position} Australia in ${state.year}`;
  document.getElementById("state-readout").textContent =
    `${state.year} · ${state.jurisdiction} ${decimal(current?.rate_per_100k)} · Australia ${decimal(national.get(state.year))} per 100,000`;
  const linkedDescription = `${selectedName} and Australia use the same zero-based vertical scale. In ${state.year}, ${selectedName} records ${decimal(current?.rate_per_100k)} per 100,000, against ${decimal(national.get(state.year))} nationally. Admission-policy changes limit comparisons across years.`;
  const chart = frame(
    "state-trend-chart",
    selectedName + " and Australia",
    linkedDescription,
    300 + plotHeadroom(85),
  );
  const margin = { top: 43, left: 43, right: 15, bottom: 35 };
  const tx = d3
    .scaleLinear()
    .domain([2011, 2021])
    .range([margin.left, chart.width - margin.right]);
  const ty = d3
    .scaleLinear()
    .domain([0, 400])
    .range([chart.height - margin.bottom, margin.top]);
  axes(chart.svg, tx, ty, chart.width, chart.height, margin);
  const series = [
    {
      key: state.jurisdiction,
      label: state.jurisdiction,
      colour: COLOURS.blue,
      rows: selected.map((row) => ({
        year: row.year,
        value: row.rate_per_100k,
      })),
    },
    {
      key: "national",
      label: "Australia",
      colour: COLOURS.purple,
      dash: "6 4",
      rows: data.national.map((row) => ({
        year: row.year,
        value: row.rate_per_100k,
      })),
    },
  ];
  drawLine(chart.svg, "selected-state-series", series, tx, ty);
  const points = series.flatMap((s) =>
    s.rows.map((row) => ({
      ...row,
      key: s.key + row.year,
        series: s.key,
      label: s.label,
      colour: s.colour,
    })),
  );
  pointMarks(
    chart.svg,
    "selected-state-points",
    points,
    tx,
    ty,
    (row) => `${row.label}, ${row.year}: ${decimal(row.value)} per 100,000`,
  );
  group(chart.svg, "selected-state-marker")
    .selectAll("line")
    .data([state.year])
    .join("line")
    .attr("class", "reference")
    .attr("x1", tx)
    .attr("x2", tx)
    .attr("y1", margin.top)
    .attr("y2", chart.height - margin.bottom);
  const legend = group(chart.svg, "selected-state-legend")
    .selectAll("g")
    .data(series, (s) => s.key)
    .join("g")
    .attr("transform", (_, i) => `translate(${margin.left + i * 105},18)`);
  legend
    .selectAll("line")
    .data((s) => [s])
    .join("line")
    .attr("x2", 20)
    .attr("stroke", (s) => s.colour)
    .attr("stroke-width", 3)
    .attr("stroke-dasharray", (s) => s.dash ?? null);
  legend
    .selectAll("text")
    .data((s) => [s])
    .join("text")
    .attr("x", 27)
    .attr("y", 4)
    .text((s) => s.label);
  support("state-trend-support", {
    title: selectedName + " and Australia",
    description: linkedDescription,
    rows: selected,
    columns: [
      ["Year", (row) => row.year],
      [state.jurisdiction, (row) => precise(row.rate_per_100k)],
      ["Australia", (row) => precise(national.get(row.year))],
    ],
    files: ["states", "national"],
  });
}
