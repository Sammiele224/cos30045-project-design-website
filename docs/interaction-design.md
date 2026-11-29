# 3.3 Interaction Design

The initial view uses 2021 for group comparisons while both timelines show the full 2011–2021 period. The reader can follow the five questions without changing a control. Exploration is optional and stays within those questions.

| Action | Response | Why it is included | Access and feedback |
| --- | --- | --- | --- |
| Choose a year | State bars, heatmap, remoteness columns, titles, readouts and tables update together | Keeps all comparisons on the same year | A labelled native select supports keyboard and touch. Display the selected year in each affected heading. |
| Activate a timeline point | Choose that year without hiding the full timeline | Connects a moment in the trend with group comparisons | Support Enter/Space as well as pointer input; retain focus after updating. Keyboard year movement is an enhancement to test. |
| Focus or point to a mark | Show its group, year and exact value | Supplies details without permanent label clutter | Essential values remain in a table. Hover-only feedback is insufficient. |
| Open exact values | Read a table using the same data as the chart | Supports precise comparison and an alternative to reading visual marks | Use a caption and row/column headings; keep disclosure controls keyboard operable. |
| Download a CSV | Open the original prepared export | Lets readers inspect the source values | Name the file and dataset clearly. Explain that the CSV may contain all years, rather than silently implying it is filtered. |
| Follow a source or method link | Read the source release, definitions and limitations | Makes claims traceable | Use descriptive links and a clear route back to the charts. |
| Retry a failed load | Request the data again and restore the display if successful | Helps recover from a missing or failed file request | State the error in text and use a native Retry button. Keep stale or invented values out of the chart. |

One selected-year value should be owned by the page controller. Charts receive prepared data and that year; they should not keep separate, conflicting selections. Tables and headings use the same filtered rows as the marks. Missing values remain missing rather than becoming zero.

The design does not require a filter for every field, a map, or continuous animation. Those additions would need to answer a specific reader task. A short transition may help connect an updated mark with its earlier position, but the final value must remain clear and reduced-motion preferences should be respected. Reading a comparison must never depend on following motion.

The implementation uses D3 directly for data binding, scales, marks and event handlers. The official D3 documentation describes these as separate building blocks rather than a ready-made chart component (Observable, n.d.). That fits the planned separation between data loading, shared constants, chart modules and page state.

The saved prototype already demonstrates year selection, focusable marks, tables and downloads. These features must be reviewed when moved into the new site. Their presence in a previous page does not establish that the rebuilt page currently supports them.

Reference: Observable. (n.d.). *What is D3?* https://d3js.org/what-is-d3
