/*
 * COS30045 dashboard prototype. D3 draws every chart, binds the report snapshot,
 * and coordinates year / road user selections across panels.
 * AI assistance disclosure: OpenAI Codex was prompted to create a second,
 * dashboard style website using the user's Power BI reference, course brief,
 * and the existing story site. It helped prepare the layout, chart code,
 * interactions, and explanatory copy. The team should review and verify it.
 */

const COLORS = {
  Driver: '#f26d53', Motorcyclist: '#2c91a9', 'Pedal cyclist': '#7b77c6',
  Passenger: '#dfad59', Pedestrian: '#63aa91', 'Driver/Passenger': '#94aab1',
  'Other/Unknown': '#c4d1d2'
};
const CATEGORY_ORDER = Object.keys(COLORS);
const state = { data: null, year: 2021, group: 'Pedal cyclist' };
const comma = d3.format(',');
const signed = d3.format('+.1f');
const tooltip = document.getElementById('tooltip');

function total(year) { return state.data.totals.find(item => item.year === year)?.total; }
function series(kind, year = state.year) { return state.data.years[String(year)][kind]; }
function groupCount(group, year) { return series('roadUser', year).find(item => item.name === group)?.count ?? 0; }
function pct(value, denominator) { return denominator ? value / denominator * 100 : 0; }
function change(current, previous) { return previous ? (current - previous) / previous * 100 : null; }
function setText(id, text) { document.getElementById(id).textContent = text; }
function chartWidth(id) { return Math.max(260, document.getElementById(id).parentElement.clientWidth); }
function clean(id) { return d3.select(`#${id}`).selectAll('*').remove(); }
function dateRows() { return state.data.totals; }
function short(value) { return value >= 1000 ? `${(value / 1000).toFixed(value >= 10000 ? 0 : 1)}k` : comma(value); }

function showTip(event, text) {
  tooltip.textContent = text;
  tooltip.hidden = false;
  const x = Math.min(event.clientX + 14, window.innerWidth - 255);
  const y = Math.min(event.clientY + 14, window.innerHeight - 90);
  tooltip.style.left = `${Math.max(8, x)}px`;
  tooltip.style.top = `${Math.max(8, y)}px`;
}
function hideTip() { tooltip.hidden = true; }
function tooltipEvents(selection, textFor) {
  selection.on('pointermove', (event, item) => showTip(event, textFor(item)))
    .on('pointerleave', hideTip).on('blur', hideTip);
}

function setYear(year) {
  if (!Number.isInteger(year) || !total(year)) return;
  state.year = year;
  document.getElementById('year-filter').value = String(year);
  render();
}
function setGroup(group) {
  if (!CATEGORY_ORDER.includes(group)) return;
  state.group = group;
  document.getElementById('group-filter').value = group;
  render();
}

function renderMetrics() {
  const value = total(state.year);
  const previous = total(state.year - 1);
  const difference = previous ? value - previous : null;
  const roadUsers = series('roadUser');
  const largest = d3.greatest(roadUsers, item => item.count);
  const focused = groupCount(state.group, state.year);
  setText('metric-total', comma(value));
  setText('metric-total-year', state.year);
  setText('metric-change', previous ? `${signed(change(value, previous))}%` : '—');
  setText('metric-change-detail', previous ? `${difference > 0 ? '+' : '−'}${comma(Math.abs(difference))} from ${state.year - 1}` : 'First year in the series');
  setText('metric-largest', largest.name);
  setText('metric-largest-detail', `${comma(largest.count)} injuries • ${pct(largest.count, value).toFixed(1)}% of total`);
  setText('metric-focused', comma(focused));
  setText('metric-focused-detail', `${state.group} • ${pct(focused, value).toFixed(1)}% of total`);
  document.querySelectorAll('.live-year').forEach(element => { element.textContent = state.year; });
  setText('mix-center-value', comma(value));
  const width = 120, height = 60;
  const svg = d3.select('#metric-spark').attr('viewBox', `0 0 ${width} ${height}`);
  svg.selectAll('*').remove();
  const x = d3.scaleLinear().domain([2011, 2021]).range([0, width]);
  const y = d3.scaleLinear().domain([30000, 41000]).range([height, 4]);
  svg.append('path').datum(dateRows()).attr('fill', 'none').attr('stroke', '#86d3d0').attr('stroke-width', 2)
    .attr('d', d3.line().x(item => x(item.year)).y(item => y(item.total)));
  svg.append('circle').attr('cx', x(state.year)).attr('cy', y(value)).attr('r', 4).attr('fill', '#f26d53');
}

function drawNational() {
  const width = chartWidth('national-chart');
  const height = width < 500 ? 270 : 290;
  const m = { top: 28, right: 22, bottom: 43, left: 48 };
  const svg = d3.select('#national-chart').attr('viewBox', `0 0 ${width} ${height}`);
  clean('national-chart');
  const x = d3.scaleLinear().domain([2011, 2021]).range([m.left, width - m.right]);
  const y = d3.scaleLinear().domain([30000, 42000]).range([height - m.bottom, m.top]);
  svg.append('g').attr('class', 'grid').attr('transform', `translate(${m.left},0)`)
    .call(d3.axisLeft(y).tickValues([30000, 35000, 40000]).tickSize(-(width - m.left - m.right)).tickFormat(''));
  svg.append('g').attr('class', 'axis').attr('transform', `translate(${m.left},0)`)
    .call(d3.axisLeft(y).tickValues([30000, 35000, 40000]).tickSize(0).tickPadding(8).tickFormat(item => `${item / 1000}k`));
  svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${height - m.bottom})`)
    .call(d3.axisBottom(x).tickValues(width < 500 ? [2011, 2013, 2015, 2017, 2019, 2021] : d3.range(2011, 2022)).tickFormat(d3.format('d')).tickSize(3).tickPadding(9));
  [2012, 2017].forEach(year => {
    svg.append('line').attr('class', 'break-line').attr('x1', x(year)).attr('x2', x(year)).attr('y1', m.top).attr('y2', height - m.bottom);
    svg.append('text').attr('class', 'break-label').attr('x', x(year) + 4).attr('y', m.top + 10).text(`${year}*`);
  });
  const selected = dateRows().find(item => item.year === state.year);
  svg.append('line').attr('class', 'national-guide').attr('x1', x(state.year)).attr('x2', x(state.year))
    .attr('y1', y(selected.total) + 7).attr('y2', height - m.bottom);
  svg.append('path').datum(dateRows()).attr('class', 'national-line')
    .attr('d', d3.line().x(item => x(item.year)).y(item => y(item.total)).curve(d3.curveMonotoneX));
  const points = svg.selectAll('.national-dot').data(dateRows()).join('circle')
    .attr('class', item => `national-dot${item.year === state.year ? ' active' : ''}`)
    .attr('cx', item => x(item.year)).attr('cy', item => y(item.total))
    .attr('r', item => item.year === state.year ? 7 : 4.5)
    .attr('tabindex', 0).attr('role', 'button')
    .attr('aria-label', item => `${item.year}: ${comma(item.total)} hospitalised injuries. Select year.`)
    .on('click', (_, item) => setYear(item.year))
    .on('keydown', (event, item) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setYear(item.year); d3.select('#national-chart').selectAll('.national-dot').filter(point => point.year === item.year).node()?.focus(); } });
  tooltipEvents(points, item => `${item.year}: ${comma(item.total)} hospitalised injuries`);
}

function drawMix() {
  const width = 240, height = 240, radius = 112;
  const svg = d3.select('#mix-chart').attr('viewBox', `0 0 ${width} ${height}`);
  clean('mix-chart');
  const data = series('roadUser');
  const group = svg.append('g').attr('transform', `translate(${width / 2},${height / 2})`);
  const arc = d3.arc().innerRadius(78).outerRadius(radius);
  const slices = group.selectAll('.donut-slice').data(d3.pie().sort(null).value(item => item.count)(data)).join('path')
    .attr('class', item => `donut-slice${item.data.name === state.group ? '' : ' dimmed'}`)
    .attr('d', arc).attr('fill', item => COLORS[item.data.name])
    .attr('tabindex', 0).attr('role', 'button')
    .attr('aria-label', item => `${item.data.name}: ${comma(item.data.count)}, ${pct(item.data.count, total(state.year)).toFixed(1)} percent. Select group.`)
    .on('click', (_, item) => setGroup(item.data.name))
    .on('keydown', (event, item) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setGroup(item.data.name); d3.select('#mix-chart').selectAll('.donut-slice').filter(slice => slice.data.name === item.data.name).node()?.focus(); } });
  tooltipEvents(slices, item => `${item.data.name}: ${comma(item.data.count)} (${pct(item.data.count, total(state.year)).toFixed(1)}%)`);
  const legend = d3.select('#mix-legend').selectAll('button').data(data).join('button')
    .attr('type', 'button').attr('class', item => `legend-item${item.name === state.group ? ' active' : ''}`)
    .attr('aria-pressed', item => item.name === state.group)
    .on('click', (_, item) => setGroup(item.name));
  legend.html(item => `<i style="background:${COLORS[item.name]}"></i><span>${item.name}</span><strong>${pct(item.count, total(state.year)).toFixed(1)}%</strong>`);
}

function drawAge() {
  const width = chartWidth('age-chart');
  const height = 278;
  const m = { top: 30, right: 12, bottom: 43, left: 44 };
  const svg = d3.select('#age-chart').attr('viewBox', `0 0 ${width} ${height}`);
  clean('age-chart');
  const data = series('age');
  const x = d3.scaleBand().domain(data.map(item => item.name)).range([m.left, width - m.right]).padding(.28);
  const y = d3.scaleLinear().domain([0, 15000]).range([height - m.bottom, m.top]);
  svg.append('g').attr('class', 'grid').attr('transform', `translate(${m.left},0)`)
    .call(d3.axisLeft(y).tickValues([0, 5000, 10000, 15000]).tickSize(-(width - m.left - m.right)).tickFormat(''));
  svg.append('g').attr('class', 'axis').attr('transform', `translate(${m.left},0)`)
    .call(d3.axisLeft(y).tickValues([0, 5000, 10000, 15000]).tickSize(0).tickPadding(6).tickFormat(item => item ? `${item / 1000}k` : '0'));
  svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${height - m.bottom})`)
    .call(d3.axisBottom(x).tickSize(0).tickPadding(10));
  const bars = svg.selectAll('.age-bar').data(data).join('rect').attr('class', 'bar-mark age-bar')
    .attr('x', item => x(item.name)).attr('y', item => y(item.count))
    .attr('width', x.bandwidth()).attr('height', item => y(0) - y(item.count)).attr('rx', 3)
    .attr('tabindex', 0).attr('role', 'img').attr('aria-label', item => `Age ${item.name}: ${comma(item.count)} hospitalised injuries`);
  tooltipEvents(bars, item => `Age ${item.name}: ${comma(item.count)} hospitalised injuries`);
  if (width > 490) svg.selectAll('.age-value').data(data).join('text').attr('class', 'bar-value')
    .attr('x', item => x(item.name) + x.bandwidth() / 2).attr('y', item => y(item.count) - 7)
    .attr('text-anchor', 'middle').text(item => short(item.count));
}

function drawRemoteness() {
  const width = chartWidth('remoteness-chart');
  const height = 278;
  const m = { top: 30, right: 55, bottom: 35, left: 103 };
  const svg = d3.select('#remoteness-chart').attr('viewBox', `0 0 ${width} ${height}`);
  clean('remoteness-chart');
  const data = series('remoteness');
  const max = d3.max(data, item => item.count);
  const x = d3.scaleLinear().domain([0, max * 1.08]).range([m.left, width - m.right]);
  const y = d3.scaleBand().domain(data.map(item => item.name)).range([m.top, height - m.bottom]).padding(.35);
  svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${height - m.bottom})`)
    .call(d3.axisBottom(x).ticks(4).tickFormat(item => item ? `${Math.round(item / 1000)}k` : '0').tickSize(3).tickPadding(7));
  const items = svg.selectAll('.remote-mark').data(data).join('rect').attr('class', 'remote-mark')
    .attr('x', m.left).attr('y', item => y(item.name)).attr('width', item => x(item.count) - m.left)
    .attr('height', y.bandwidth()).attr('rx', 3).attr('tabindex', 0).attr('role', 'img')
    .attr('aria-label', item => `${item.name}: ${comma(item.count)} hospitalised injuries, usual residence`);
  tooltipEvents(items, item => `${item.name}: ${comma(item.count)} hospitalised injuries`);
  svg.selectAll('.remote-label').data(data).join('text').attr('class', 'bar-label')
    .attr('x', m.left - 8).attr('y', item => y(item.name) + y.bandwidth() / 2 + 3)
    .attr('text-anchor', 'end').text(item => item.name);
  svg.selectAll('.remote-value').data(data).join('text').attr('class', 'bar-value')
    .attr('x', item => x(item.count) + 6).attr('y', item => y(item.name) + y.bandwidth() / 2 + 3)
    .text(item => comma(item.count));
  const shown = d3.sum(data, item => item.count);
  setText('remoteness-note', `Usual residence, not crash location. ${comma(total(state.year) - shown)} cases are outside the three reported categories.`);
}

function drawGroupTrend() {
  const width = chartWidth('group-trend-chart');
  const height = width < 500 ? 255 : 278;
  const m = { top: 28, right: 21, bottom: 40, left: 43 };
  const svg = d3.select('#group-trend-chart').attr('viewBox', `0 0 ${width} ${height}`)
    .attr('aria-label', `${state.group} and national hospitalisation counts indexed to 2011, from 2011 to 2021`);
  clean('group-trend-chart');
  const groupBase = groupCount(state.group, 2011);
  const nationalBase = total(2011);
  const data = dateRows().map(item => ({ year: item.year, group: groupCount(state.group, item.year) / groupBase * 100, national: item.total / nationalBase * 100, count: groupCount(state.group, item.year) }));
  const ymin = Math.floor((d3.min(data, item => Math.min(item.group, item.national)) - 8) / 10) * 10;
  const ymax = Math.ceil((d3.max(data, item => Math.max(item.group, item.national)) + 8) / 10) * 10;
  const x = d3.scaleLinear().domain([2011, 2021]).range([m.left, width - m.right]);
  const y = d3.scaleLinear().domain([ymin, ymax]).range([height - m.bottom, m.top]);
  svg.append('g').attr('class', 'grid').attr('transform', `translate(${m.left},0)`)
    .call(d3.axisLeft(y).ticks(4).tickSize(-(width - m.left - m.right)).tickFormat(''));
  svg.append('g').attr('class', 'axis').attr('transform', `translate(${m.left},0)`)
    .call(d3.axisLeft(y).ticks(4).tickSize(0).tickPadding(7));
  svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${height - m.bottom})`)
    .call(d3.axisBottom(x).tickValues(width < 500 ? [2011, 2013, 2015, 2017, 2019, 2021] : d3.range(2011, 2022, 2)).tickFormat(d3.format('d')).tickSize(3).tickPadding(9));
  svg.append('path').datum(data).attr('fill', 'none').attr('stroke', '#9bb7bd').attr('stroke-width', 2).attr('stroke-dasharray', '5 4')
    .attr('d', d3.line().x(item => x(item.year)).y(item => y(item.national)).curve(d3.curveMonotoneX));
  svg.append('path').datum(data).attr('class', 'group-line')
    .attr('d', d3.line().x(item => x(item.year)).y(item => y(item.group)).curve(d3.curveMonotoneX));
  const dots = svg.selectAll('.group-dot').data(data).join('circle').attr('class', item => `group-dot${item.year === state.year ? ' active' : ''}`)
    .attr('cx', item => x(item.year)).attr('cy', item => y(item.group)).attr('r', item => item.year === state.year ? 6 : 4)
    .attr('tabindex', 0).attr('role', 'button')
    .attr('aria-label', item => `${state.group} in ${item.year}: ${comma(item.count)} hospitalisations, index ${item.group.toFixed(1)}. Select year.`)
    .on('click', (_, item) => setYear(item.year))
    .on('keydown', (event, item) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setYear(item.year); d3.select('#group-trend-chart').selectAll('.group-dot').filter(point => point.year === item.year).node()?.focus(); } });
  tooltipEvents(dots, item => `${state.group}, ${item.year}: ${comma(item.count)} injuries • index ${item.group.toFixed(1)}`);
  svg.append('line').attr('x1', m.left + 6).attr('x2', m.left + 23).attr('y1', m.top + 5).attr('y2', m.top + 5).attr('stroke', '#7b77c6').attr('stroke-width', 3);
  svg.append('text').attr('class', 'heat-axis-title').attr('x', m.left + 28).attr('y', m.top + 9).text(state.group);
  svg.append('line').attr('x1', m.left + 6).attr('x2', m.left + 23).attr('y1', m.top + 24).attr('y2', m.top + 24).attr('stroke', '#9bb7bd').attr('stroke-width', 2).attr('stroke-dasharray', '4 3');
  svg.append('text').attr('class', 'heat-axis-title').attr('x', m.left + 28).attr('y', m.top + 28).text('National total');
  setText('focus-chart-title', `${state.group} vs national total`);
  setText('group-trend-note', 'Indexed to 2011 = 100. This compares changes in counts, not injury risk.');
}

function renderInsight() {
  if (state.year === 2011) {
    setText('insight-heading', '2011 is the reference year');
    setText('insight-copy', `Select a later year to compare changes in ${state.group.toLowerCase()} admissions with the national total since 2011.`);
    return;
  }
  const groupDelta = change(groupCount(state.group, state.year), groupCount(state.group, 2011));
  const totalDelta = change(total(state.year), total(2011));
  const direction = groupDelta >= totalDelta ? 'outpaced' : 'trailed';
  setText('insight-heading', `${state.group} ${direction} the national change`);
  setText('insight-copy', `From 2011 to ${state.year}, ${state.group.toLowerCase()} hospitalisations changed ${signed(groupDelta)}%, compared with ${signed(totalDelta)}% for all road users. These are changes in counts.`);
}

function drawHeatmap() {
  const width = Math.max(750, chartWidth('heatmap-chart'));
  const height = 342;
  const left = 125, right = 12, top = 29, rowH = 40;
  const years = d3.range(2012, 2022);
  const cellW = (width - left - right) / years.length;
  const svg = d3.select('#heatmap-chart').attr('viewBox', `0 0 ${width} ${height}`);
  clean('heatmap-chart');
  const color = d3.scaleLinear().domain([-25, 0, 25]).range(['#74b7c4', '#edf1ee', '#f26d53']).clamp(true);
  years.forEach((year, index) => svg.append('text').attr('class', 'heat-col-label')
    .attr('x', left + index * cellW + cellW / 2).attr('y', 17).attr('text-anchor', 'middle')
    .text(`${year}${year === 2012 || year === 2017 ? '*' : ''}`));
  CATEGORY_ORDER.forEach((group, rowIndex) => {
    const y = top + rowIndex * rowH;
    svg.append('text').attr('class', 'heat-row-label').attr('x', left - 9).attr('y', y + 24).attr('text-anchor', 'end')
      .text(group === 'Driver/Passenger' ? 'Driver / Pass.' : group === 'Other/Unknown' ? 'Other / Unknown' : group);
    years.forEach((year, columnIndex) => {
      const before = groupCount(group, year - 1);
      const after = groupCount(group, year);
      const delta = change(after, before);
      const selected = year === state.year && group === state.group;
      const rect = svg.append('rect').attr('class', `heat-cell${selected ? ' active' : ''}`)
        .attr('x', left + columnIndex * cellW + 2).attr('y', y + 3)
        .attr('width', cellW - 4).attr('height', rowH - 5).attr('rx', 4)
        .attr('fill', color(delta)).attr('tabindex', 0).attr('role', 'button')
        .attr('aria-label', `${group}, ${year}: ${signed(delta)}% from ${year - 1}; ${comma(after)} admissions. Select year and group.`)
        .on('click', () => { state.group = group; state.year = year; document.getElementById('group-filter').value = group; document.getElementById('year-filter').value = String(year); render(); })
        .on('focus', () => setText('heat-detail', `${group}, ${year}: ${signed(delta)}% from ${year - 1} (${comma(after)} admissions)`))
        .on('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); state.group = group; state.year = year; document.getElementById('group-filter').value = group; document.getElementById('year-filter').value = String(year); render(); d3.select('#heatmap-chart').select('.heat-cell.active').node()?.focus(); } });
      tooltipEvents(rect, () => `${group}, ${year}: ${signed(delta)}% from ${year - 1} • ${comma(after)} admissions`);
      if (cellW >= 56) svg.append('text').attr('x', left + columnIndex * cellW + cellW / 2).attr('y', y + 26)
        .attr('text-anchor', 'middle').attr('font-family', 'DM Mono, monospace').attr('font-size', 8)
        .attr('fill', Math.abs(delta) > 15 ? '#fff' : '#3b5961').attr('pointer-events', 'none')
        .text(`${signed(delta)}%`);
    });
  });
  setText('heat-detail', `${state.group}, ${state.year}: ${state.year === 2011 ? 'reference year' : `${signed(change(groupCount(state.group, state.year), groupCount(state.group, state.year - 1)))}% from ${state.year - 1}`}`);
}

function drawTable() {
  const rows = series('roadUser');
  const selection = d3.select('#detail-table').selectAll('tr').data(rows, item => item.name).join('tr')
    .attr('class', item => item.name === state.group ? 'focused' : null)
    .attr('tabindex', 0)
    .attr('aria-label', item => `Focus ${item.name}`)
    .on('click', (_, item) => setGroup(item.name))
    .on('keydown', (event, item) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setGroup(item.name); d3.select('#detail-table').selectAll('tr').filter(row => row.name === item.name).node()?.focus(); } });
  selection.html(item => {
    const prior = state.year > 2011 ? groupCount(item.name, state.year - 1) : null;
    const delta = prior ? change(item.count, prior) : null;
    const deltaText = delta === null ? '—' : `${signed(delta)}%`;
    const deltaClass = delta === null ? '' : delta >= 0 ? 'positive' : 'negative';
    return `<th scope="row"><span class="table-swatch" style="background:${COLORS[item.name]}"></span>${item.name}</th><td>${comma(item.count)}</td><td>${pct(item.count, total(state.year)).toFixed(1)}%</td><td class="${deltaClass}">${deltaText}</td>`;
  });
}

function downloadCsv() {
  const lines = ['year,road_user,hospitalised_injuries,share_of_year_percent,change_from_previous_year_percent'];
  for (const item of dateRows()) for (const group of series('roadUser', item.year)) {
    const before = item.year > 2011 ? groupCount(group.name, item.year - 1) : null;
    const delta = before ? change(group.count, before).toFixed(2) : '';
    lines.push(`${item.year},"${group.name}",${group.count},${pct(group.count, item.total).toFixed(2)},${delta}`);
  }
  const blob = new Blob([lines.join('\n') + '\n'], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');link.href = url;link.download = 'road-user-hospitalisations-2011-2021-powerbi-snapshot.csv';link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function validate(data) {
  if (!Array.isArray(data.totals) || data.totals.length !== 11) throw Error('Missing national series');
  for (const { year, total: count } of data.totals) {
    const groups = data.years[String(year)]?.roadUser;
    if (!groups || groups.length !== 7 || d3.sum(groups, item => item.count) !== count) throw Error(`Invalid road user total for ${year}`);
    if (!data.years[String(year)].age || !data.years[String(year)].remoteness) throw Error(`Missing breakdown for ${year}`);
  }
  return data;
}

function render() { hideTip(); renderMetrics(); drawNational(); drawMix(); drawAge(); drawRemoteness(); drawGroupTrend(); renderInsight(); drawHeatmap(); drawTable(); }

async function init() {
  try {
    state.data = validate(await d3.json('../data/powerbi-dashboard-2011-2021.json'));
    const yearSelect = document.getElementById('year-filter');
    [...state.data.totals].reverse().forEach(item => yearSelect.add(new Option(item.year, item.year)));
    yearSelect.value = String(state.year);
    const groupSelect = document.getElementById('group-filter');
    CATEGORY_ORDER.forEach(group => groupSelect.add(new Option(group, group)));
    groupSelect.value = state.group;
    yearSelect.addEventListener('change', event => setYear(Number(event.target.value)));
    groupSelect.addEventListener('change', event => setGroup(event.target.value));
    document.getElementById('reset-filters').addEventListener('click', () => { state.year = 2021; state.group = 'Pedal cyclist'; yearSelect.value = '2021'; groupSelect.value = state.group; render(); });
    document.getElementById('download-data').addEventListener('click', downloadCsv);
    render();
    let resizeTimer;
    window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(render, 120); });
  } catch (error) {
    console.error('Dashboard data error:', error);
    document.getElementById('load-error').hidden = false;
  }
}
init();
