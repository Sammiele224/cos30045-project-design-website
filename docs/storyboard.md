# Storyboard and interaction specification

The proposed route links each reader task to an action and response. The current wireframe and five-chart sketches are in [website-design.md](website-design.md) and [visualisation-design.md](visualisation-design.md).

| Step | What the reader sees | Action | Response and purpose |
| --- | --- | --- | --- |
| 1. Enter | Home introduction: counts and rates answer different questions | Open Explore | The national view establishes the period and measure. |
| 2. Read time | National trend and source note | Inspect a point or choose a year | Keep the timeline visible and show exact values. |
| 3. Compare places | Ranked state rates with a national reference | Choose a year | Bars and the table use the same year. |
| 4. Compare people | Age/sex heatmap | Read a cell or exact table | Compare age bands without mixing in All-sex totals. |
| 5. Interpret status and place | Ratio timeline followed by remoteness columns | Compare status groups within one area | Use the 1.00 ratio reference and rate units correctly. |
| 6. Check the evidence | Method page, sources and downloads | Open a source or CSV | Trace the claim and read the limits before interpreting it. |

## Interaction table

| Method | Reader action | Expected response | Purpose |
| --- | --- | --- | --- |
| Select / keyboard | Change the labelled year select | State, age, remoteness, titles and tables update together | Compare one year consistently. |
| Click / Enter / Space | Activate a timeline point | Select that year and preserve focus | Connect time and group comparisons. |
| Hover / focus | Inspect a mark | Show year, group and exact value | Read detail without permanent clutter. |
| Click / keyboard | Expand exact values | Reveal a semantic table | Provide precise numbers and a chart alternative. |
| Click / keyboard | Download a CSV or open sources | Open the named original export or source page | Trace and inspect the evidence. |
| Click / keyboard | Retry a failed load | Show load progress and either valid data or a readable error | Recover without inventing or retaining misleading values. |

This is a design specification. Check the resulting behaviours again as the D3 modules are integrated into the rebuilt website.
