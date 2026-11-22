# Complete KNIME build: road crash hospitalisation rates

This is a visual, node-by-node build for the six-output workflow in [KNIME Build Guide – Road Crash Hospitalisation Rates](</Users/sammiele/Downloads/Requirements/KNIME Build Guide – Road Crash Hospitalisation Rates.pdf>). Start with Stream 1 for Stand Up 1. Finish Streams 2–4 for the complete guide. No JavaScript or scripting node is needed.

**Answer to the coverage question:** the earlier [standup plan](KNIME-STANDUP-1-GUIDE.md) covers the immediate standup and the national annual branch. It does **not** yet satisfy every deliverable in the KNIME Build Guide. This document covers all four streams, six output CSVs, the validation branch, metanodes, screenshots, and processing notes. Executing the workflow and checking the results in KNIME still remains for you and your teammate.

## 0. Understand the finished canvas

Make one workflow called `TEAMNAME_RoadHospitalisations`. At the top level, arrange four labelled metanodes left to right or in two rows:

```text
Inputs stored inside workflow
  ├─ 01 National by year ─────────────── rates_national_year.csv
  │        └─ published-total check
  ├─ 02 State by year ────────────────── rates_state_year.csv
  ├─ 03 National by age and sex ──────── rates_national_age_sex.csv
  └─ 04 First Nations
           ├─ annual rates ──────────── rates_first_nations_year.csv
           ├─ annual ratio ──────────── rates_first_nations_ratio.csv
           └─ remoteness rates ──────── rates_first_nations_remoteness.csv
```

The supplied PDF says six inputs, four streams, and six output files. In your actual `Data/` folder, the six inputs are:

1. `hospitalisation_injury_publication_sep2023.xlsx`
2. `state-and-territory-hospitalisation-injury-publication-2023.xlsx`
3. `First-Nations-hospitalised-injuries-2023.xlsx` (**no `_1` suffix**)
4. `population_state_age_sex.csv`
5. `population_first_nations_age_sex.csv`
6. `population_remoteness.csv`

The 12 existing `rates_*.csv` files are references, not input data to the pipeline. The requested `rates_first_nations_ratio.csv` is absent from that folder and needs to be generated.

## 1. Set up KNIME and make the workflow portable

1. In KNIME Analytics Platform, create a workflow named with your **real team name**. Save it before adding readers.
2. In the workflow's own directory, beside the KNIME-managed `workflow.knime` file, create `data/`, `reference/`, and `output/` folders. Copy the six inputs above into `data/`. Copy the existing matching rate CSVs into `reference/` for comparison. Leave the original Downloads folder intact.
3. Configure every Excel Reader, CSV Reader, and CSV Writer with **File System → Relative to → Current workflow**. Paths then look like `data/hospitalisation_injury_publication_sep2023.xlsx` and `output/rates_national_year.csv`. Ensure the files really are inside the workflow directory. KNIME's “Current workflow data area” is a different location. [KNIME file handling guide](https://docs.knime.com/ap/latest/analytics_platform_file_handling_guide/)
4. Add the three population **CSV Reader** nodes first. For each, enable first-row headers and confirm `year` is an integer and `population` is numeric. Check that status, state, sex, age, and remoteness labels retain their exact text.
5. Create four empty metanodes or group each completed stream into a metanode. Add a one-sentence annotation above each stating the question and output. Name key nodes for their purpose, for example `Keep Traffic`, `Sum annual counts`, `Match Australia population`, `Check keys`, and `Calculate rate`.
6. After each reader and GroupBy, execute the node and inspect the table. If a node name or option differs in your KNIME version, search for the named node in the node repository and use the equivalent setting. [KNIME user guide](https://docs.knime.com/ap/latest/analytics_platform_user_guide/index.html)

**Reusable alignment rule:** each rate row needs one matching population row. Filter both sides to the same dimensions, sort on the same keys in the same order, check row counts, then use **Column Appender**. Before removing duplicate keys, inspect every pair of key columns to confirm they match. Column Appender joins by **row position**, so equal row counts do not prove the pairing is correct. A **Joiner** on explicit keys is acceptable if you prefer it, but the supplied guide teaches Column Appender.

**Reusable rate formula:** use **Math Formula** to append `rate_per_100k = hospitalisations / population * 100000`. For a stream with bed days, append `bed_days_per_case = bed_days / hospitalisations`. Check that population and hospitalisations are positive before division. Use **Round Double** for display values at two decimal places. Keep raw counts and population unrounded.

**Suppression rule:** text `n.p.` means not published. Use **String to Number** with “Fail on error” off where needed, producing missing values; never replace suppressed counts with zero. If a grouped result includes missing component counts, inspect whether the sum is partial. Prefer a published aggregate when one exists; otherwise leave the aggregate rate missing and document the suppression.

## 2. Stream 1 — national rate by year

**Question:** How did the national hospitalisation rate change from 2011 to 2021? **Output:** `rates_national_year.csv`; **11 rows**.

### Hospitalisation side

1. **Excel Reader:** `data/hospitalisation_injury_publication_sep2023.xlsx`, sheet `raw`, headers on Excel row 1. There should be **118,047 data rows**. The columns include `Calendar year`, `Cause of injury`, `Hospitalisations`, `Bed days`, and `Died_bed_days`.
2. **Row Filter:** keep `Cause of injury = Traffic`. Expect **86,140 rows**. This source also contains other injury causes; skipping this step greatly inflates the result.
3. **Missing Value:** replace missing values with numeric zero for **`Died_bed_days` only**. Do not apply this rule to `Hospitalisations` or to suppressed values in other workbooks.
4. **Math Formula:** append `bed_days` with `$Bed days$ - $Died_bed_days$`.
5. **GroupBy:** grouping column `Calendar year`; aggregate `Hospitalisations → Sum` and `bed_days → Sum`. Choose “Keep original name(s)” if offered. Expect **11 rows**.
6. **Column Renamer:** make the resulting names exactly `year`, `hospitalisations`, and `bed_days`. KNIME may call them `Sum(Hospitalisations)` and `Sum(bed_days)` depending on configuration.
7. **Sorter:** `year` ascending. Check 2011 through 2021, once each.

`Hospitalisations` already excludes relevant in-hospital deaths. Do not subtract `Died_cases` again. The bed-day subtraction makes bed days correspond to the hospitalisation measure.

### Population side and calculation

8. Branch from **CSV Reader** for `population_state_age_sex.csv`. Add **Row Filter** nodes to keep `state = Australia`, `sex = All`, `age_group = All`. Expect **11 rows**.
9. **Column Filter:** keep `year` and `population`. **Sorter:** `year` ascending.
10. **Column Appender:** hospitalisation side into the first input, population side into the second. Inspect both `year` columns for all 11 rows; they must match. A temporary **Math Formula** `year - year (#1)` should be zero everywhere. Retain a screenshot of the paired keys.
11. **Math Formula:** append `rate_per_100k` with `$hospitalisations$ / $population$ * 100000`.
12. **Math Formula:** append `bed_days_per_case` with `$bed_days$ / $hospitalisations$`.
13. **Moving Aggregation:** select `rate_per_100k → Mean`, a **central three-year window**. Name the output `rate_3yr_avg`. Expect missing values for 2011 and 2021. Inspect the first middle year: 2012 should be approximately **151.11**.
14. **Column Filter:** remove the duplicated population-side `year` and any other unused columns. **Round Double:** two decimals for `rate_per_100k`, `bed_days_per_case`, and `rate_3yr_avg`.
15. **CSV Writer:** `output/rates_national_year.csv`, with column headers. Expected core figures: **2011: 34,033 cases, 152.34 per 100,000**; **2021: 39,505 cases, 153.80 per 100,000**.

The existing reference CSV also has `rate_index_2011`. That column is an extension beyond the PDF's numbered Stream 1 nodes. If your website uses it, add a documented calculation of `current year's rate / 2011 rate * 100` before the writer. Do not copy the reference value into a KNIME-generated table.

### National published-total validation

16. Branch from the hospitalisation-side **Sorter** in step 7. Add a second **Excel Reader** on the national workbook, sheet `T1`, columns **A:B**, headers on Excel row **2**, data rows **3–13**. The PDF suggests reading those data rows without headers; either method works if you get 11 clean year/total rows.
17. Rename the `T1` columns to `published_year` and `bitre_total`; sort `published_year` ascending. Append beside the 11-row calculated count table. Confirm years match row by row.
18. Add **Math Formula** `difference = hospitalisations - bitre_total`. Every `difference` should equal **0**. Screenshot the output with all 11 years for the Design Book.

**Stop here for Stand Up 1 if time is limited.** This is an intelligible, reproducible national pipeline and a strong validation example.

## 3. Stream 2 — state and territory rates by year

**Question:** Which jurisdictions have higher recorded hospitalisation rates? **Output:** `rates_state_year.csv`; **88 rows** (eight states/territories × 11 years).

1. **Excel Reader:** `data/state-and-territory-hospitalisation-injury-publication-2023.xlsx`, sheet `raw`, columns **A:F**, headers on Excel row **2**. Row 1 contains the table title. Read the 6-month records beneath the headers.
2. **Column Renamer:** `calendar year → year`; `count of cases excluding died in hospitals within 30 days → hospitalisations`; `bed days excluding died in hospitals within 30 days → bed_days`; `state or territory → state`. Check the actual header text in the node preview before renaming.
3. **Row Filter:** remove rows with missing `year`; if any non-data footer remains, restrict to 2011–2021. Retain the state values as in the workbook: `ACT`, `NSW`, `NT`, `Qld`, `SA`, `Tas`, `Vic`, `WA`.
4. **GroupBy:** group by `year`, `state`; sum `hospitalisations` and `bed_days`. This combines January–June and July–December records into one calendar year. Expect **88 rows**. If you see 176, you have not combined both halves.
5. **Sorter:** `year` then `state`, both ascending.
6. From `population_state_age_sex.csv`, **Row Filter** to `sex = All`, `age_group = All`, `state ≠ Australia`. Expect **88 rows**. **Sorter:** `year`, `state` ascending.
7. **Column Appender:** append population to the 88-row hospitalisation table. Inspect `year` versus its copied `year` and `state` versus its copied `state` on **every row**. Capture a screenshot showing matching keys.
8. **Math Formula** twice: `rate_per_100k = hospitalisations / population * 100000`; `bed_days_per_case = bed_days / hospitalisations`.
9. **Column Filter:** remove duplicate keys and irrelevant fields. **Round Double** the two calculated measures to two decimals. **CSV Writer:** `output/rates_state_year.csv`.
10. Check 2021: `NT = 286.12`, `Qld = 200.29`, `NSW = 111.19` per 100,000 with the supplied denominators.

Do **not** run Moving Aggregation over the entire state table: a central window would blend rows from different states at boundaries. If you need a smoothed line, create a per-state calculation and validate each state independently. The supplied guide suggests using an existing state reference CSV's smoothed column, but that would break the aim of having KNIME produce all website data. The simpler clear path is to leave smoothed lines out of the website until KNIME computes them.

**Comparability note:** the data dictionary describes admission/reporting changes affecting Victoria and NSW. Annotate these series and avoid presenting a reporting break as a proven change in injury risk.

**Optional extensions in the PDF:** state by sex (`raw` columns P:V; 176 output rows) and state by age (columns X:AD; 616 output rows). They are **not among the six required outputs**. Use the same filter → GroupBy → match population → calculate pattern only if your chosen story needs them. Watch for the trailing space in the sex table's `state or territory ` header.

## 4. Stream 3 — national rates by age group and sex

**Question:** Which age/sex groups have higher recorded rates? **Output:** `rates_national_age_sex.csv`; **231 rows** (7 age groups × 3 sex values × 11 years).

1. Branch from Stream 1 **after** its `bed_days` Math Formula, before its annual GroupBy. These are national `Traffic` rows with bed days calculated.
2. **Row Filter:** exclude `Age group = Missing`. Keep the seven real groups: `0-7`, `8-16`, `17-25`, `26-39`, `40-64`, `65-74`, `75+`.
3. Split into two paths. **Sex-specific path:** add **Row Filter** keeping only `Sex = Male` or `Sex = Female`; then **GroupBy** on `Calendar year`, `Age group`, `Sex` with sums of `Hospitalisations` and `bed_days`. Expect **154 rows**.
4. **All-sex path:** branch directly from the output of step 2, before removing unknown/indeterminate sex; **GroupBy** on `Calendar year`, `Age group` with the same sums. Expect **77 rows**. Add **Constant Value Column** `Sex` with string value `All`.
5. Make column names and types in both paths identical, then use **Concatenate** to combine them. Expect **231 rows**. The `All` rows must include the few cases with unknown sex; otherwise they will differ from BITRE's totals.
6. **Column Renamer:** `Calendar year → year`, `Age group → age_group`, `Sex → sex`, summed `Hospitalisations → hospitalisations`, summed `bed_days → bed_days` as needed. **Sorter:** `year`, `age_group`, `sex` ascending.
7. From `population_state_age_sex.csv`, **Row Filter:** `state = Australia` and `age_group ≠ All`. Keep both sex-specific and `All` values. Expect **231 rows**. **Sorter:** `year`, `age_group`, `sex` ascending.
8. **Column Appender:** inspect matching year, age group, and sex on every row, not just the first few.
9. **Math Formula** twice: calculate `rate_per_100k` and `bed_days_per_case` using the shared formulas. **Column Filter:** remove duplicate keys and population's `state`. **Round Double:** two decimals. **CSV Writer:** `output/rates_national_age_sex.csv`.
10. Check one value: **2015, Male, 17–25: 341.03** per 100,000. Be precise that another publication with ages 15–24 or financial years is a contextual comparison, not an exact validation target.

Do not add `All` sex rows to male and female rows when computing an overall total; the same cases would be counted twice.

## 5. Stream 4a — First Nations annual rates and rate ratio

**Questions:** How do the two published status series compare, and what is their rate ratio? **Outputs:** `rates_first_nations_year.csv` (**22 rows**) and `rates_first_nations_ratio.csv` (**11 rows**).

1. **Excel Reader:** `data/First-Nations-hospitalised-injuries-2023.xlsx`, sheet `T1`, columns **A:C**. In the **actual supplied file**, row 1 is a title, row 2 blank, headers are on **row 3**, and the 11 data rows are **rows 4–14**. The PDF's “rows 2–13” instruction is incorrect for this file.
2. **Column Renamer:** `Calendar year → year`; `First Nations peoples → First Nations people`; `Non-Indigenous Australians → Non-Indigenous`. These labels must match the population CSV exactly.
3. **Unpivot:** retain `year`, unpivot the two renamed status columns. Expect **22 rows**. Rename the generated category column to `status` and the generated value column to `hospitalisations`; in many KNIME versions these are `ColumnNames` and `ColumnValues`.
4. Confirm `hospitalisations` is numeric. **Sorter:** `year`, `status` ascending.
5. From `population_first_nations_age_sex.csv`, **Row Filter** to `sex = All` and `age_group = All`. Expect **22 rows**. **Sorter:** `year`, `status` ascending.
6. **Column Appender:** check both `year` and `status` match their copied counterparts on all 22 rows. **Math Formula:** `rate_per_100k = hospitalisations / population * 100000`.
7. **Column Filter:** retain `year`, `status`, `hospitalisations`, `population`, `rate_per_100k`. **Round Double:** two decimal places on the rate. **CSV Writer:** `output/rates_first_nations_year.csv`.
8. Branch from the annual-rate calculation into a **Pivot**: group by `year`, pivot `status`, aggregate `rate_per_100k` with **First** (there is exactly one row per year/status). Expect **11 rows**. Rename the two generated rate columns to `fn_rate` and `nonind_rate`.
9. **Math Formula:** `rate_ratio = fn_rate / nonind_rate`. **Round Double:** two decimals. **CSV Writer:** `output/rates_first_nations_ratio.csv`.
10. Check 2021: `First Nations people = 225.68`, `Non-Indigenous = 148.80` per 100,000; ratio **1.52**. Document that these are crude population rates and do not adjust for age structure or travel exposure.

**Why use `T1`:** some 2014 age cells are suppressed. Summing those raw age cells would yield an incomplete annual total. `T1` provides the published annual count. The `T1` sheet does not provide bed days, so do not claim this annual branch calculates bed days per case unless you add a separately verified method.

**Reference difference:** your existing `rates_first_nations_year.csv` already has a ratio column and bed-day columns, while the PDF requests a separate ratio file. This workflow intentionally writes the PDF's two outputs with a clear core schema. To make them identical to the existing reference schema, each extra column needs its own documented source and calculation.

## 6. Stream 4b — First Nations rate by remoteness

**Question:** How do the recorded rates vary by remoteness within each status? **Output:** `rates_first_nations_remoteness.csv`; **66 rows** (11 years × 2 statuses × 3 areas).

1. **Excel Reader:** same First Nations workbook, sheet `raw`, columns **Y:AE**, headers on Excel **row 2**. The fields are `Calendar year`, `6-monthly`, `Cause of injury = traffic`, `First Nations status`, `ABS remoteness area`, `Hospitalisations`, and `Bed days excluding died in hospitals within 30 days`.
2. **Column Renamer:** `Calendar year → year`; `First Nations status → status`; `ABS remoteness area → remoteness`; `Hospitalisations → hospitalisations`; long bed-day header → `bed_days`.
3. **Row Filter:** remove missing-year/footer rows; keep 2011–2021 and `Traffic` if any other cause is present. Inspect category values: `Major Cities`, `Regional`, `Remote`.
4. **String to Number:** convert `hospitalisations` and `bed_days`, with “Fail on error” off so `n.p.` becomes missing. Before aggregation, inspect any missing/suppressed rows and document what they imply. In the inspected Y:AE range, there are **132 dated half-year rows** and no `n.p.` cells, so the supplied file should sum cleanly; keep this check because source files can change.
5. **GroupBy:** group by `year`, `status`, `remoteness`; sum `hospitalisations` and `bed_days`. Expect **66 rows**. **Sorter:** `year`, `status`, `remoteness` ascending.
6. From `population_remoteness.csv`, **Row Filter:** `status ≠ All`. Expect **66 rows**. **Sorter:** `year`, `status`, `remoteness` ascending.
7. **Column Appender:** compare year, status, and remoteness on every row; inspect that there are no missing populations.
8. **Math Formula** twice: calculate `rate_per_100k` and `bed_days_per_case`. **Column Filter:** remove duplicate keys. **Round Double:** two decimals. **CSV Writer:** `output/rates_first_nations_remoteness.csv`.
9. Check 2021 Remote: First Nations **333.39**; Non-Indigenous **174.07** per 100,000. Smaller group counts can fluctuate strongly, so discuss multi-year patterns with care.

## 7. Validate and document each stream

Keep a small evidence table in your Design Book:

| Stream | Output rows | One check | Screenshot |
| --- | ---: | --- | --- |
| National annual | 11 | 2011 = 152.34; 2021 = 153.80; BITRE total difference = 0 for all years | Full metanode, annual output, published-total table |
| State annual | 88 | 2021 NT = 286.12, Qld = 200.29, NSW = 111.19 | Matching year/state columns and output |
| National age/sex | 231 | Male 17–25 in 2015 = 341.03 | Two branches feeding Concatenate; matching three keys |
| First Nations annual | 22 | 2021 rates 225.68 and 148.80 | Actual `T1` Reader settings and matching status keys |
| First Nations ratio | 11 | 2021 ratio = 1.52 | Pivot output and ratio formula |
| First Nations remoteness | 66 | 2021 Remote = 333.39 and 174.07 | Missing-value inspection, matching three keys, output |

For each writer, inspect the actual output CSV and compare **all rows and core values** with the matching file in `reference/` when one exists. Existing reference files include extra columns (`rate_3yr_avg`, `rate_index_2011`, `series_note`, `suppressed`, and so on). Compare columns you have actually implemented; record missing extras as separate work rather than claiming exact file equality. The separate ratio file has no local reference; validate it by recomputing the displayed ratio from annual rates.

Take additional screenshots of the entire four-metanode canvas, one metanode opened, a rate Math Formula dialog, and one Column Appender result with key pairs visible. Explain in plain language: why divide by population, why use the 30 June ABS population **once its provenance is verified**, how the population age bands were formed, why `n.p.` remains missing, why annual First Nations counts come from `T1`, and why crude rates do not prove individual crash risk. For the First Nations comparison, discuss possible under-identification in records with support from the source dictionary.

The current website uses some prototype figures from a different source/version. For example, its 2021 road-user CSV totals **39,112**, while the assigned 2023 BITRE national workbook totals **39,505**. Update the D3 website to use KNIME-generated outputs and one coherent source definition before final submission; do not silently mix the series.

## 8. Export and share the completed workflow

1. Ensure all six input files and all exported data used by the website are contained within the workflow package. Save and execute the four metanodes.
2. Export as `TEAMNAME_RoadHospitalisations.knwf`. The supplied build guide suggests resetting before export to reduce file size. For the standup, keep visible executed evidence when possible; in either case, inspect the exported package and confirm that inputs and output CSVs are included.
3. Import the `.knwf` into a different KNIME location and rerun it. Check the CSV outputs and relative paths. A workflow that only runs because it points to your Downloads directory is not portable.
4. Put the `.knwf` and the exact generated `output/` CSVs in the team's COS30045 GitHub Classroom repository. Use those CSVs for the final D3 site. The standup PDF asks for the PowerPoint, Design Book draft, KNIME file, and Classroom repository link in the Canvas comment. It says not to submit an ordinary ZIP file.

## 9. Scope and accuracy notes

- The **KNIME Build Guide** is a workflow recipe, not the complete course assessment. The [project brief](</Users/sammiele/Downloads/Requirements/2026 Data Visualisation Project Brief_ 2026-HX09-COS30045-Data Visualisation (Swinburne Vietnam).pdf>) and [Stand Up 1 requirements](</Users/sammiele/Downloads/Requirements/Project Stand Up 1 (Week 10).pdf>) also require a clear question, design reasoning, a presentation, team evidence, and later a D3 data story and usability evaluation.
- The population CSVs are present, but their original ABS files, retrieval details, and reshaping script are not in the inspected folder. Trace them before treating the rates as final. The supplied PDF says to mention how age bands were rebuilt; describe the actual method and evidence rather than repeating an unverified process.
- The Power BI link is contextual reference. Its interactive content was not readable through the available web reader; values above were checked against your local workbooks and CSVs.
- This document is a detailed build design. It does not claim that KNIME nodes have already been created or executed in a new working workflow.
