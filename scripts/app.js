/*
 * COS30045 interactive data story. All visual marks below are drawn and updated with D3.
 * AI assistance: OpenAI Codex was prompted to design and implement a website from the
 * supplied Power BI link and course PDFs. It helped draft this chart code, layout,
 * interaction copy, and documentation. The team must review the code and data.
 */

const categories = [
  { key: 'driver', label: 'Car drivers', short: 'Drivers' },
  { key: 'passenger', label: 'Car passengers', short: 'Passengers' },
  { key: 'pedestrian', label: 'Pedestrians', short: 'Pedestrians' },
  { key: 'motorcyclist', label: 'Motorcyclists', short: 'Motorcyclists' },
  { key: 'pedal_cyclist', label: 'Pedal cyclists', short: 'Pedal cyclists' },
  { key: 'other', label: 'Other road users', short: 'Other' }
];

const state = { rows: [], trendYear: 2021, baselineYear: 2019, groupYear: 2021, groupKey: 'driver' };
let trendScales;
const number = d3.format(',');
const percent = d3.format('+.1f');

function yearRow(year) { return state.rows.find(row => row.year === year); }
function setText(id, value) { document.getElementById(id).textContent = value; }
function frameWidth(id) { return Math.max(300, document.getElementById(id).parentElement.clientWidth); }
function clearChart(id) { return d3.select(`#${id}`).selectAll('*').remove(); }

function drawTrend() {
  const width = frameWidth('trend-chart');
  const height = width < 520 ? 270 : 340;
  const margin = { top: 32, right: width < 520 ? 20 : 35, bottom: 43, left: width < 520 ? 52 : 68 };
  const svg = d3.select('#trend-chart').attr('viewBox', `0 0 ${width} ${height}`);
  clearChart('trend-chart');
  const x = d3.scaleLinear().domain([2017, 2021]).range([margin.left, width - margin.right]);
  const y = d3.scaleLinear().domain([36000, 41000]).range([height - margin.bottom, margin.top]);
  trendScales = { x, y };

  svg.append('g').attr('class', 'grid').attr('transform', `translate(${margin.left},0)`)
    .call(d3.axisLeft(y).tickValues([36000, 38000, 40000]).tickSize(-(width - margin.left - margin.right)).tickFormat(''));
  svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(x).tickValues(state.rows.map(row => row.year)).tickFormat(d3.format('d')).tickSize(5).tickPadding(12));
  svg.append('g').attr('class', 'axis').attr('transform', `translate(${margin.left},0)`)
    .call(d3.axisLeft(y).tickValues([36000, 38000, 40000]).tickFormat(value => `${value / 1000}k`).tickSize(0).tickPadding(12));
  svg.append('path').datum(state.rows).attr('class', 'trend-line')
    .attr('d', d3.line().x(row => x(row.year)).y(row => y(row.total)).curve(d3.curveMonotoneX));

  const selected = yearRow(state.trendYear);
  svg.append('line').attr('class', 'trend-hover-line').attr('x1', x(selected.year)).attr('x2', x(selected.year))
    .attr('y1', y(selected.total) + 10).attr('y2', height - margin.bottom);

  svg.selectAll('.trend-dot').data(state.rows).join('circle').attr('class', row => `trend-dot${row.year === state.trendYear ? ' active' : ''}`)
    .attr('cx', row => x(row.year)).attr('cy', row => y(row.total)).attr('r', row => row.year === state.trendYear ? 8 : 6)
    .attr('tabindex', 0).attr('role', 'button')
    .attr('aria-label', row => `${row.year}: ${number(row.total)} hospitalised injuries. Select to inspect.`)
    .on('click', (_, row) => selectTrendYear(row.year))
    .on('focus', (_, row) => selectTrendYear(row.year))
    .on('keydown', (event, row) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); selectTrendYear(row.year); } });

  svg.append('text').attr('class', 'chart-annotation').attr('x', Math.max(margin.left, x(2020) - 42))
    .attr('y', Math.min(height - margin.bottom - 20, y(yearRow(2020).total) + 38)).text('2020 dip');
  setText('trend-value', number(selected.total));
  setText('trend-year', String(selected.year));
}

function selectTrendYear(year) {
  state.trendYear = year;
  const selected = yearRow(year);
  setText('trend-value', number(selected.total));
  setText('trend-year', String(year));
  d3.select('#trend-chart').selectAll('.trend-dot')
    .classed('active', row => row.year === year)
    .attr('r', row => row.year === year ? 8 : 6);
  d3.select('#trend-chart').select('.trend-hover-line')
    .attr('x1', trendScales.x(year)).attr('x2', trendScales.x(year))
    .attr('y1', trendScales.y(selected.total) + 10);
}

function changeRows() {
  const baseline = yearRow(state.baselineYear);
  const latest = yearRow(2021);
  return categories.map(category => ({
    ...category,
    before: baseline[category.key],
    after: latest[category.key],
    change: ((latest[category.key] - baseline[category.key]) / baseline[category.key]) * 100
  }));
}

function drawChange() {
  const width = frameWidth('change-chart');
  const mobile = width < 500;
  const height = 356;
  const left = mobile ? 110 : 142;
  const right = mobile ? 32 : 60;
  const rowTop = 28;
  const rowHeight = 47;
  const rows = changeRows();
  const max = Math.max(18, Math.ceil(d3.max(rows, row => Math.abs(row.change)) / 5) * 5);
  const x = d3.scaleLinear().domain([-max, max]).range([left, width - right]);
  const svg = d3.select('#change-chart').attr('viewBox', `0 0 ${width} ${height}`);
  clearChart('change-chart');
  svg.append('line').attr('class', 'change-zero').attr('x1', x(0)).attr('x2', x(0)).attr('y1', 10).attr('y2', 307);
  svg.append('text').attr('class', 'group-axis-label').attr('x', x(-max)).attr('y', 337).text(`−${max}%`);
  svg.append('text').attr('class', 'group-axis-label').attr('x', x(0)).attr('y', 337).attr('text-anchor', 'middle').text('0%');
  svg.append('text').attr('class', 'group-axis-label').attr('x', x(max)).attr('y', 337).attr('text-anchor', 'end').text(`+${max}%`);

  rows.forEach((row, index) => {
    const cy = rowTop + index * rowHeight;
    const end = x(row.change);
    svg.append('text').attr('class', 'change-category').attr('x', 2).attr('y', cy + 5).text(mobile ? row.short : row.label);
    svg.append('rect').attr('class', `change-bar ${row.change >= 0 ? 'positive' : 'negative'}`)
      .attr('x', Math.min(x(0), end)).attr('y', cy - 10).attr('width', Math.abs(end - x(0)))
      .attr('height', 20).attr('rx', 2);
    svg.append('text').attr('class', 'change-label')
      .attr('x', row.change >= 0 ? Math.min(end + 6, width - 28) : Math.max(end - 6, left - 5))
      .attr('y', cy + 5).attr('text-anchor', row.change >= 0 ? 'start' : 'end')
      .text(`${percent(row.change)}%`);
  });
  setText('change-heading', `${state.baselineYear} → 2021 by road user`);
  setText('baseline-note', String(state.baselineYear));
  d3.select('#change-table caption').text(`Road user hospitalisations: ${state.baselineYear} compared with 2021`);
  d3.select('#change-table tbody').selectAll('tr').data(rows).join('tr').html(row =>
    `<th scope="row">${row.label}</th><td>${number(row.before)}</td><td>${number(row.after)}</td><td>${percent(row.change)}%</td>`);
  document.querySelectorAll('[data-baseline]').forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.baseline) === state.baselineYear)));
  svg.attr('aria-label', `Percentage change in hospitalised road crash injuries by road user from ${state.baselineYear} to 2021`);
}

function updateGroupDetail() {
  const row = yearRow(state.groupYear);
  const category = categories.find(item => item.key === state.groupKey);
  const count = row[category.key];
  setText('detail-name', category.label);
  setText('detail-count', number(count));
  setText('detail-share', `${(count / row.total * 100).toFixed(1)}% of the ${state.groupYear} total`);
  setText('detail-caption', `${number(count)} of ${number(row.total)} recorded hospitalisations in ${state.groupYear}.`);
}

function drawGroups() {
  const width = frameWidth('group-chart');
  const mobile = width < 560;
  const height = 366;
  const left = mobile ? 112 : 160;
  const right = mobile ? 49 : 77;
  const plotRight = width - right;
  const x = d3.scaleLinear().domain([0, 15000]).range([left, plotRight]);
  const row = yearRow(state.groupYear);
  const items = categories.map(category => ({ ...category, count: row[category.key] }));
  const svg = d3.select('#group-chart').attr('viewBox', `0 0 ${width} ${height}`)
    .attr('aria-label', `Hospitalised injuries by road user in ${state.groupYear}`);
  clearChart('group-chart');
  [0, 5000, 10000, 15000].forEach(value => {
    svg.append('line').attr('stroke', '#e4e8e0').attr('stroke-dasharray', value ? '3 5' : null)
      .attr('x1', x(value)).attr('x2', x(value)).attr('y1', 12).attr('y2', 314);
    svg.append('text').attr('class', 'group-axis-label').attr('x', x(value)).attr('y', 347)
      .attr('text-anchor', value === 0 ? 'start' : value === 15000 ? 'end' : 'middle')
      .text(value === 0 ? '0' : `${value / 1000}k`);
  });
  items.forEach((item, index) => {
    const y = 20 + index * 50;
    const group = svg.append('g').attr('class', 'group-hit').attr('tabindex', 0).attr('role', 'button')
      .attr('aria-label', `${item.label}: ${number(item.count)} in ${state.groupYear}. Select for details.`)
      .on('click', () => selectGroup(item.key))
      .on('focus', () => selectGroup(item.key))
      .on('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); selectGroup(item.key); } });
    group.append('rect').attr('x', 0).attr('y', y - 10).attr('width', width).attr('height', 43).attr('fill', 'transparent');
    group.append('text').attr('class', 'group-category').attr('x', 2).attr('y', y + 15)
      .text(mobile ? item.short : item.label);
    group.append('rect').attr('class', `group-bar${item.key === state.groupKey ? ' active' : ''}`)
      .attr('x', left).attr('y', y).attr('height', 27).attr('width', x(item.count) - left).attr('rx', 2);
    group.append('text').attr('class', 'group-count').attr('x', Math.min(x(item.count) + 8, width - 5))
      .attr('y', y + 18).text(number(item.count));
  });
  updateGroupDetail();
}

function selectGroup(key) {
  state.groupKey = key;
  d3.select('#group-chart').selectAll('.group-bar')
    .classed('active', (_, index) => categories[index].key === key);
  updateGroupDetail();
}

function setupNavigation() {
  const menu = document.querySelector('.menu-toggle');
  const nav = document.getElementById('main-nav');
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    menu.setAttribute('aria-expanded', 'false'); nav.classList.remove('open');
  }));
}

function validateRows(rows) {
  const fields = ['year', 'total', ...categories.map(item => item.key)];
  if (rows.length !== 5 || rows.some(row => fields.some(field => !Number.isFinite(row[field])))) throw new Error('Missing or invalid data');
  if (rows.some(row => d3.sum(categories, item => row[item.key]) !== row.total)) throw new Error('Category totals do not match annual totals');
  return rows.sort((a, b) => a.year - b.year);
}

async function init() {
  setupNavigation();
  document.querySelectorAll('[data-baseline]').forEach(button => button.addEventListener('click', () => {
    state.baselineYear = Number(button.dataset.baseline); drawChange();
  }));
  document.getElementById('year-select').addEventListener('change', event => {
    state.groupYear = Number(event.target.value); drawGroups();
  });
  try {
    const rows = await d3.csv('data/road-user-2017-2021.csv', row => {
      const values = { year: Number(row.year) };
      ['driver', 'passenger', 'pedestrian', 'motorcyclist', 'pedal_cyclist', 'other', 'total'].forEach(key => { values[key] = Number(row[key]); });
      return values;
    });
    state.rows = validateRows(rows);
    drawTrend(); drawChange(); drawGroups();
    let timer;
    window.addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(() => { drawTrend(); drawChange(); drawGroups(); }, 100); });
  } catch (error) {
    console.error('Unable to render charts:', error);
    document.getElementById('load-error').hidden = false;
  }
}

init();
