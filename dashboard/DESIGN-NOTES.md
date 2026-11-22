# Dashboard design notes

## Purpose

This is a separate dashboard style version of the road injury project. It supports directed exploration of the public BITRE Power BI report's 2011–2021 hospitalisation counts. The original `../index.html` remains the narrative site.

## Layout draft

```text
┌───────────────┬───────────────────────────────────────────────────────┐
│ Brand         │ Breadcrumb + source badge                             │
│ Overview      ├───────────────────────────────────────────────────────┤
│ National      │ Title + year and road user filters                     │
│ People/place  │ KPI   KPI   KPI   KPI                                   │
│ Patterns      │ National trend        | Road user mix                  │
│ Data table    │ Age groups            | Remoteness of residence       │
│ Method        │ Focused group trend   | Dynamic interpretation       │
│               │ Year on year heatmap                                   │
│ Story link    │ Exact value table + CSV download                       │
│               │ Source and limitations                                 │
└───────────────┴───────────────────────────────────────────────────────┘
```

On small screens, the sidebar becomes a compact top navigation, the cards stack, and the heatmap and data table scroll horizontally inside their own panels.

## Interaction storyboard

1. Select a reporting year. The KPIs, composition, age, remoteness, focused group marker, heatmap highlight, and table update together.
2. Select a road user group using the filter or donut legend. Its share, indexed trend, heatmap row, insight, and table row become the focus.
3. Click a national trend point or a heatmap cell to change selections directly in the chart.
4. Hover or keyboard focus chart marks to read exact values. Download the full road user series as CSV for further inspection.
5. Open method notes before interpreting any differences as risk or causes.

## Visual decisions

The national line puts time on a common horizontal scale and marks the known 2012 and 2017 admission criteria changes. The donut is paired with a labeled legend to show composition without forcing readers to estimate small angles. Age and remoteness bars start at zero. The focused group and national total are both indexed to 2011 = 100 to compare *relative count change* despite different absolute sizes. The diverging heatmap shows year on year percentage changes and keeps exact values available by focus, tooltip, and table.

The dashboard uses colour and direct text together. Buttons, chart points, legend items, heatmap cells, and table rows support keyboard selection. Numeric claims are computed from the included snapshot rather than typed into explanatory text.

## Data boundaries

The snapshot at `../data/powerbi-dashboard-2011-2021.json` was read from the public report linked by the user on 16 November 2026. For every year, the road user categories sum to the national total. The remoteness chart excludes cases outside its three reported categories, and the dashboard states the difference. The 2014 age groups sum to one fewer case than the national total in the published report; the dashboard leaves the published values intact.

These are counts, not rates or exposure adjusted risk. Place means usual residence, not crash location. The source's admission criteria changes affect trend comparison. The final assessed site should use the team's KNIME processed export of BITRE's assigned September 2023 workbook and document the provenance and any differences from the Power BI snapshot.

## Usability evaluation to perform

Ask participants to identify the 2021 total, find the road user group with the largest 2019–2020 percentage rise, compare pedal cyclists with the national 2011–2021 change, and explain the remoteness caveat. Record task completion, errors, and feedback; document changes with before and after screenshots in the Design Book. This is a plan, not a claim of completed user testing.
