# KNIME: what to do next for Project Stand Up 1

Prepared on 22 November 2026 from your local requirements, workbooks, CSVs, and saved workflow.

## Start here

**Your next task is to reproduce the national annual totals and population rates in one working KNIME branch. Then use its output to show two preliminary findings at the standup.**

You already have useful data. You do not need to process every breakdown before presenting progress. Aim to explain and demonstrate a small part of the project confidently.

Do these in order:

1. Create a new workflow named with your team name and put its input data inside it.
2. Build the national branch from the original workbook, following section 4.
3. Compare the 11 annual totals with the workbook's published `T1` totals.
4. Add population and calculate hospitalisations per 100,000 residents.
5. Make a simple exploratory chart and record two observations with limitations.
6. Capture evidence, update the Design Book draft, and prepare the five-minute presentation.
7. Export and check the `.knwf`, then submit the standup files.

If you have only one work session, complete this national branch before starting state, age, or First Nations branches. If population provenance is still unresolved, you can demonstrate the validated counts and describe the rates as provisional.

## 1. What the standup actually requires

The **Project Stand Up 1 (Week 10)** PDF asks for evidence that the team is working together and progressing. It is an informal team presentation of **no more than five minutes**, covering completed/in-progress work, blockers, and next steps. Both members should present and be ready to answer questions.

| Requirement from the standup PDF | What to prepare now |
| --- | --- |
| Draft introduction: background, motivation, purpose | One short section explaining hospitalised road injuries, the audience, and the questions you will investigate. |
| Identify data, sources, and governance issues | A source table for BITRE and the population data, including missing provenance and suppression rules. |
| Understand the data dictionary | Explain `Hospitalisations`, calendar year, geography, bed days, and admission criteria changes. |
| Start data processing and summary statistics | One reproducible national KNIME branch and an annual summary table. |
| Start exploratory analysis | One simple chart plus two observations supported by the table. |
| Start a COS30045 GitHub Classroom team | Confirm the actual Classroom team repository, access for both members, and some recorded contributions. |
| Submit work in progress | PowerPoint, draft Project Design Book, KNIME workflow with data, and the Classroom repository link in the submission comment. |

The standup PDF says to submit **two nights before your standup**, and also displays a generic Sunday deadline. Confirm the actual tutorial date and Canvas due date. It prohibits ordinary ZIP submissions and says resubmissions are not permitted. Submit the KNIME workflow in its native `.knwf` format; include the team name in its filename.

The Week 13 submission additionally requires the workflow name itself to include the team name, a PDF Design Book, a Mercury website using D3, and the GitHub link. These are later deliverables; the immediate goal is credible work in progress.

## 2. What you already have, and what needs attention

### Data inventory

Your folder is:

```text
/Users/sammiele/Downloads/HospitalisationsAustralia_Data_before_rebuild/
```

Its `Data/` directory contains the three BITRE workbooks, three population CSVs, and **12 prepared rate CSVs**.

| File in `Data/` | Observed rows | Meaning of one row / use |
| --- | ---: | --- |
| `hospitalisation_injury_publication_sep2023.xlsx`, `raw` | 118,047 data rows | Detailed national records across several injury causes; filter to `Traffic`. |
| `population_state_age_sex.csv` | 2,376 | One year × geography × sex × age category. Includes `Australia` and `All` totals. |
| `rates_national_year.csv` | 11 | One national annual result, 2011–2021. Start here as a comparison reference. |
| `rates_state_year.csv` | 88 | One year × state/territory. |
| `rates_national_age_sex.csv` | 231 | One year × age group × sex, including `All` sex totals. |
| `rates_first_nations_year.csv` | 22 | One year × First Nations status. |
| `rates_first_nations_remoteness.csv` | 66 | One year × status × remoteness category. |

The other prepared rate files cover national road users/remoteness, state age/sex/road users, and First Nations age/road users. Keep them as reference material until the corresponding workflow branches reproduce the values you plan to use.

**Important:** `All` rows are totals, not extra population groups. Never sum them alongside their component age/sex groups. Keep the different rate tables separate; they describe overlapping views of the same cases.

### Checks already performed for this guide

I inspected the files and calculated these checks outside KNIME:

- Filtering the national workbook to `Cause of injury = Traffic` gives **86,140 rows**.
- Summing `Hospitalisations` by `Calendar year` matches the national workbook's `T1` totals for **all 11 years**.
- The same sums match your `rates_national_year.csv`. Calculated bed days, using `Bed days - Died_bed_days` with blank died bed days treated as zero, also match that CSV for every year.
- Across all 12 prepared rate CSVs, every populated `rate_per_100k` agrees with `hospitalisations / population × 100000` within two-decimal rounding tolerance.

These checks support the arithmetic. They do **not** verify the origin or suitability of the population denominators, validate every other workbook aggregation, or prove the saved KNIME workflow can rerun. You still need to execute and show the KNIME branch yourself.

### The saved workflow needs rebuilding or recovery

`workflow.knime` references eight nodes, but **seven referenced `settings.xml` files are absent from the expected node folders**. The Sorter settings and a cached output table remain. This preserves some evidence of previous processing, but a cached result is insufficient to demonstrate that the workflow reruns.

There is also a `recovered_legacy_nodes/` directory. Its recovered Excel Reader points to `CallsData.xls`, its CSV Reader points to `german-credit-scoring.csv`, and its Expression node is unconfigured. Those settings are unsuitable for this hospitalisation pipeline. Simply moving them back will not produce the intended analysis.

**Recommended action:** preserve the existing folder and create a new workflow in KNIME. Rebuild the small national branch below. Use the old CSVs and cached result as references.

## 3. Choose one question and organise the new workflow

Use this starting question:

> How did recorded road crash hospitalisations change nationally from 2011 to 2021, and how does the trend look after accounting for population size?

Suggested audience: Australian readers interested in road safety and the burden on hospitals. Later, choose one focused follow-up about place or age/sex if it strengthens the story.

For this project, normalisation means calculating a **population rate**:

```text
rate_per_100k = hospitalisations / population × 100000
```

You do not need a KNIME Normalizer node, which rescales numeric variables for other analytical purposes. Also, the project brief explicitly says normalisation is **not required to pass**, provided the limitations of counts are explained. Rates are a useful analytical choice that needs a documented denominator.

### Set up the files

1. Open KNIME Analytics Platform and create a local workflow named, for example, `TEAMNAME_RoadHospitalisations`.
2. Find its actual workflow directory using KNIME's location/properties information. Put the following folders **inside that workflow directory**, alongside its `workflow.knime` file.
3. Copy the source files from your old `Data/` folder. Keep filenames unchanged, including capitalisation.

```text
TEAMNAME_RoadHospitalisations/
  workflow.knime                 # created and managed by KNIME
  data/
    hospitalisation_injury_publication_sep2023.xlsx
    population_state_age_sex.csv
  reference/
    rates_national_year.csv       # your prepared comparison file
  output/
```

For this layout, use **Relative to → Current workflow** in each reader/writer, with paths such as `data/population_state_age_sex.csv` and `output/rates_national_year.csv`. The alternative “Current workflow data area” uses a different base location: only select it if your files are placed in that data area and you adjust paths accordingly. [KNIME file handling documentation](https://docs.knime.com/ap/latest/analytics_platform_file_handling_guide/)

Keep source files, reference CSVs, and newly generated output separate so you can compare results without overwriting the reference.

Record the population CSV's original ABS download URL, release/table, reference date, and reshaping method. The supplied build guide describes 30 June populations and a Python reshaping script, but those original ABS files/script are not present in the inspected `Data/` directory. Retrieve that evidence from whoever prepared the population data. Until then, describe the rates as based on the supplied population CSVs, pending source verification.

## 4. Build this national KNIME branch first

Work one node at a time: add it, configure it, execute it, and inspect its output table before continuing. Use the configuration and execute controls or the node's context menu. In the modern interface, select an executed node to inspect its table in the node monitor. [KNIME user guide](https://docs.knime.com/ap/latest/analytics_platform_user_guide/index.html)

The intended structure is:

```text
Excel Reader → Row Filter → Missing Value → Math Formula → GroupBy
                                                            ↓
                                                     Column Renamer → Sorter ───┐
                                                                                ↓
CSV Reader → Row Filter(s) → Column Filter → Column Renamer → Sorter → Column Appender
                                                                                ↓
                                                                      Math Formula: rate
                                                                                ↓
                                                                   Math Formula: bed days/case
                                                                                ↓
                                                                      Column Filter → Round Double
                                                                                ↓
                                                                           CSV Writer

Separate validation branch:
National totals + Excel Reader on national T1 → match years → calculate difference
```

### A. Read and aggregate the hospitalisation counts

| Step | Node | Configure it like this | What to check |
| --- | --- | --- | --- |
| A1 | **Excel Reader** | Read `data/hospitalisation_injury_publication_sep2023.xlsx`; sheet `raw`; column names in Excel row **1**; data from row **2**. Read all 13 columns. | 118,047 data rows. `Calendar year`, `Hospitalisations`, `Bed days`, and `Died_bed_days` should be numeric. |
| A2 | **Row Filter** | Keep rows whose `Cause of injury` exactly equals `Traffic`. | 86,140 rows. Other injury causes must be excluded. |
| A3 | **Missing Value** | For **`Died_bed_days` only**, replace missing values with fixed numeric value `0`. Leave other missing values unchanged. | No missing `Died_bed_days`. This specific treatment reproduces the supplied national bed-day totals; it is not a general rule for suppressed counts. |
| A4 | **Math Formula** | Append `bed_days` using `$Bed days$ - $Died_bed_days$`. | Numeric `bed_days` column. |
| A5 | **GroupBy** | Group column: `Calendar year`. Manual aggregations: **Sum** of `Hospitalisations`, **Sum** of `bed_days`. Select “Keep original name(s)” if available. | Exactly **11 rows**, one per year. Do not group by month, road user, age, or sex for this national total. |
| A6 | **Column Renamer** | `Calendar year` → `year`; `Hospitalisations` → `hospitalisations`. If GroupBy used names such as `Sum(Hospitalisations)` or `Sum(bed_days)`, rename those to `hospitalisations` and `bed_days`. | Columns: `year`, `hospitalisations`, `bed_days`. |
| A7 | **Sorter** | `year`, ascending. | Years 2011–2021, each appearing once. |

`Hospitalisations` is already the workbook's non-fatal hospitalisation measure. Do not subtract `Died_cases` from it again. The bed-day subtraction aligns the accompanying bed days with this count measure.

At A7 you already have a useful first milestone. Save the workflow and capture the output table before continuing.

### B. Read the correct population denominator

Create a second branch:

1. **CSV Reader:** read `data/population_state_age_sex.csv`; comma delimiter; first row contains column names. Check `year` is an integer and `population` is numeric.
2. **Row Filter(s):** keep all three conditions: `state = Australia`, `sex = All`, and `age_group = All`. Use consecutive filters if the dialog accepts only one condition at a time.
3. Inspect the result: **11 rows**, one for each year. In 2011 population is **22,340,024**; in 2021 it is **25,685,412**.
4. **Column Filter:** keep only `year` and `population`.
5. **Column Renamer:** rename `year` to `population_year`. This makes the matching check easy to read.
6. **Sorter:** sort `population_year` ascending.

### C. Align the rows and calculate the rates

Use the supplied build guide's **Column Appender** method for this first branch:

1. Connect A7's annual count table to the first input and the sorted population table to the second input.
2. Confirm both inputs have 11 rows sorted from 2011 to 2021. Configure row-position concatenation, rather than any RowID matching option, if your dialog offers that choice.
3. Inspect the appended table. **Every `year` must equal `population_year`.** Having the same number of rows alone is insufficient.
4. Add a **Math Formula** node: `$year$ - $population_year$`, appended as `year_check`. All 11 values must be zero. Check for missing populations and values of zero or less; resolve them before calculating rates.
5. Add another **Math Formula** node: `$hospitalisations$ / $population$ * 100000`, appended as `rate_per_100k`.
6. Add another **Math Formula** node: `$bed_days$ / $hospitalisations$`, appended as `bed_days_per_case`.
7. Capture the matching-year evidence. Then use **Column Filter** to retain `year`, `hospitalisations`, `bed_days`, `population`, `rate_per_100k`, `bed_days_per_case`.
8. Use **Round Double** to round the two calculated measures to two decimal places. Keep the original count and population values.
9. Use **CSV Writer** to write `output/rates_national_year.csv`, with column headers and without an additional RowID column.

Column Appender combines rows by position, so a filter or sorting mistake can silently pair the wrong numerator and denominator. For later branches, a **Joiner** on explicit keys is an alternative; still check uniqueness and unmatched records. Never append or join unfiltered tables containing overlapping totals.

Your first output needs these six core columns. The prepared reference has extra columns such as `rate_3yr_avg` and `rate_index_2011`; you can add them later if the story uses them. Do not claim the full reference schema has been reproduced until you implement those calculations too.

### D. Validate against BITRE's published totals

Build a small side branch so the tutor can see the check:

1. Add an **Excel Reader** for the same national workbook, sheet **`T1`**.
2. Read columns **A:B**, with column names in Excel row **2** and data restricted to rows **3–13**. This gives 11 year/total rows without titles or footnotes.
3. Rename `Calendar year` → `published_year` and `Total` → `bitre_total`. Sort `published_year` ascending.
4. Append this table to a branch from A7. Confirm `year = published_year` on every row; a temporary Math Formula difference between the two year columns should be zero throughout.
5. Add **Math Formula**: `$hospitalisations$ - $bitre_total$`, appended as `difference`.
6. Confirm **all 11 differences equal zero** and save a screenshot showing the year, calculated total, published total, and difference.

### E. Spot-check the exported result

| Year | Hospitalisations | Population from supplied CSV | Rate per 100,000 | Bed days per case |
| --- | ---: | ---: | ---: | ---: |
| 2011 | 34,033 | 22,340,024 | 152.34 | 4.54 |
| 2020 | 37,966 | 25,649,248 | 148.02 | 4.93 |
| 2021 | 39,505 | 25,685,412 | 153.80 | 5.04 |

Use the supplied reference CSV to check the intermediate years too. If a value differs, inspect the filters, source file, types, aggregation, and year alignment before changing any data.

**Stop point:** once this branch executes, writes a CSV, and passes the published-total and year-matching checks, you have a substantial processing example for Stand Up 1.

## 5. Do a small amount of exploratory analysis

Branch from your calculated annual table to a **Line Plot** node, if available in your installation, or inspect the table and sketch the trend for the draft. Plot `year` against `rate_per_100k`; separately inspect the annual counts. Keep counts and rates on separate scales. This exploratory chart does not replace the later D3 website requirement.

Record these two observations after reproducing the values yourself:

| Preliminary observation | Evidence | Limitation to explain |
| --- | --- | --- |
| Counts rose substantially more than the population rate between the endpoints. | 34,033 → 39,505 hospitalisations, about **+16.1%**; 152.34 → 153.80 per 100,000, about **+1.0%**. | Depends on the supplied population denominators. National comparisons also span changes in recording criteria. |
| The annual series is not a steady increase. | Rate: 157.36 in 2019, 148.02 in 2020, then 153.80 in 2021. | This describes recorded changes. The data alone do not establish their causes. |

Suggested provisional direction for the story:

> The increase in recorded hospitalisations looks different after allowing for population growth. We will investigate the remaining changes and selected group differences while accounting for the dataset's reporting limitations.

Rates per resident measure recorded hospitalisation burden relative to population. They are **not** an individual's probability of crashing or a measure adjusted for distance travelled. These are also crude rates, not age-standardised rates.

## 6. What to build after the national branch

Choose the next branch because it answers a story question. A second complete branch is useful if time permits; it is not necessary to build all four streams before this standup.

| Priority | Branch | How to build it | Expected core output |
| --- | --- | --- | --- |
| Next, if comparing places | State × year | State workbook, `raw`, columns **A:F**, headers row **2**. Rename fields; remove rows with missing year; sum the two half-year records by `year, state`. Match population filtered to `state ≠ Australia`, `sex = All`, `age_group = All`, using exactly the same keys. Calculate the rate. | `rates_state_year.csv`, **88 rows**. For 2021: NT **286.12**, Qld **200.29**, NSW **111.19** per 100,000 with the supplied denominators. |
| Next, if comparing people | National age × sex × year | Branch from A4. Exclude `Age group = Missing`. Aggregate male/female records by year, age, sex. Separately aggregate **all sexes from before the sex filter** by year/age, add `sex = All`, and concatenate. Match Australia population where `age_group ≠ All`. | `rates_national_age_sex.csv`, **231 rows**. Male, 17–25, 2015: **341.03** per 100,000. |
| Later, if justified by the story | First Nations annual comparison | Use published annual counts from First Nations `T1` to avoid reconstructing totals from suppressed age cells. Unpivot the two status columns; standardise status labels; match the status population where `sex = All`, `age_group = All`. | **22 rows**. The existing annual CSV already has `rate_ratio_fn_vs_non_indigenous`; a separate ratio CSV would be a new output. |
| Later extension | First Nations remoteness | First Nations `raw`, columns **Y:AE**, headers row **2**. Group by year, status, remoteness after handling suppression; match the same keys in population data. | **66 rows**. Do not turn partially suppressed aggregates into complete totals. |

### Corrections and cautions for the supplied KNIME Build Guide

- **Filename:** your actual First Nations workbook is `First-Nations-hospitalised-injuries-2023.xlsx`, without the guide's `_1` suffix.
- **First Nations `T1` layout:** in your actual workbook, row 1 is a title, row 2 is blank, **row 3 contains headers**, and rows **4–14** contain 2011–2021. Read **A:C**, headers row 3, data rows 4–14. The guide's row 2/header instructions do not fit this file.
- **Suppression:** `n.p.` means not published. Preserve it as missing and retain a suppression flag. A GroupBy sum can ignore missing components and return a misleading partial total. If any component is suppressed, keep the aggregate flagged and its count/rate missing unless you have an appropriate official published total. Do not recover suppressed values by subtraction.
- **First Nations annual totals:** `T1` supports counts and derived rates; it does not provide annual bed days. Reproducing every column in the existing CSV needs additional documented processing. Do not invent bed days from the counts.
- **Outputs:** the build guide describes six target outputs. Your folder has 12 prepared rate CSVs and no separate `rates_first_nations_ratio.csv`. The existing annual First Nations CSV already contains a ratio column. Agree which files the story actually needs.
- **Smoothing and indexing:** a centred three-year average needs the previous, current, and next years, so endpoints should be missing. Do not smooth across state/group boundaries. Compute a base-year index only within each series, and keep it missing if the baseline is missing or zero. For Stand Up 1, unsmoothed values are sufficient.
- **Age bands:** national/state data split `65–74` and `75+`; the First Nations files use `65+`. Use matching denominators for each dataset.
- **Different totals:** do not assume national totals equal sums over selected states, statuses, ages, or remoteness categories. Check missing/unknown categories and the source notes before interpreting any discrepancy.

The official dictionary documents admission criteria changes in Victoria and NSW. Read the precise timing and wording before interpreting a change as an improvement in road safety. The guide's comparisons with other publications, including different age bands or financial years, are contextual checks and do not replace validation against matching definitions.

## 7. Put the evidence in a draft Design Book

Use the course's actual Design Book template when you obtain it; its contents are not included in the supplied PDFs. For now, prepare these sections and evidence so they can be moved into that template:

| Draft section | What to write or insert now |
| --- | --- |
| Introduction and purpose | Problem, audience, why hospitalised injuries matter, and the main national question. |
| Data sources and dictionary | BITRE filenames/sheets, 2011–2021 coverage, official source/dictionary links, population provenance, field definitions, and limitations. |
| Data processing | Node sequence, exact filters, sums, denominator matching, formulas, and treatment of missing values. |
| Preliminary exploration | Annual table, a simple chart, and the two observations from section 5. |
| Initial design direction | One rough storyboard: national counts → population rate → one selected comparison → methods/limitations. Explain why a line chart suits an annual trend. |
| Team progress and next steps | Named responsibilities, repository/communication arrangements, current blocker, and the next deliverable. |
| References and assistance | Actual source references in APA 7, and an accurate account of AI assistance where required. |

Capture these screenshots from your own KNIME execution:

1. Whole national branch with readable labels.
2. Traffic-only output/filter configuration.
3. GroupBy configuration and the 11-row annual result.
4. Count year and population year aligned, with `year_check = 0`.
5. Published `T1` comparison with `difference = 0` for every year.
6. Rate formula and final output table, plus the preliminary chart if created.

For governance, record that these are public aggregate tables; retain source suppression and definitions, describe reuse terms from the source, and explain what remains unverified. Use your actual team communication channel and repository evidence; a local project folder alone does not establish a shared Classroom team.

## 8. Build the five-minute standup around evidence

Use this five-slide outline. Replace “Member A/B” with your names and adjust responsibilities to reflect the work actually done.

| Slide | Time | Speaker | What to show |
| --- | ---: | --- | --- |
| 1. Purpose and teamwork | 40 sec | A | Audience, main question, team names, communication channel, Classroom repository. |
| 2. Data and definitions | 50 sec | B | Source files, years, dictionary, count/rate distinction, and population provenance status. |
| 3. Processing progress | 90 sec | A | The executed national workflow, aligned years, validation result, and output CSV. |
| 4. Preliminary findings | 70 sec | B | Annual chart/table and two observations with limitations. |
| 5. Blockers and next steps | 50 sec | Both | Remaining source verification, selected next branch, and named owners. |

### Short speaking notes to adapt after doing the work

> Our project examines hospitalised road crash injuries in Australia from 2011 to 2021. We are starting with the national trend and checking how it changes when we account for population size.
>
> We collected the BITRE workbooks and prepared population and rate tables. The previous workflow has missing node settings, so we are rebuilding the national branch and keeping the old files as references.
>
> [After executing the checks:] We filtered the national raw data to traffic injuries, summed hospitalisations by year, matched each year with its population, and calculated rates per 100,000. All 11 annual counts match the published BITRE totals.
>
> Our preliminary comparison shows counts rising by about 16.1% between 2011 and 2021, while the rate based on the supplied population data rises by about 1.0%. We also see a fall in 2020 followed by a rise in 2021. We need to account for changes in recording criteria and verify the population source before finalising the interpretation.
>
> Our next steps are to finish source documentation, build one selected comparison, and use the findings to refine the D3 story and Design Book.

These are preparation notes, not a statement that the rebuild or presentation is already complete. Practise explaining your own node choices without reading the guide aloud. If a step is unfinished, call it in progress and show the output you do have.

Be ready to answer:

- Why filter to `Traffic`? The national raw sheet includes other injury causes.
- Why use population rates? They account for differences in population size, with the limitations described above.
- Why not replace every missing value with zero? Suppressed/unknown values do not mean no cases.
- How did you check the processing? Published totals, matching-year checks, formula checks, and exported values.
- What did each member contribute? Give an actual task and evidence for each person.

## 9. Suggested division of the next work session

| Order | Task | Suggested owner | Completion evidence |
| --- | --- | --- | --- |
| 1 | Agree question, repository, and next-session goal | Both | Shared question and task list. |
| 2 | Rebuild and validate the national KNIME branch | A | Executed workflow, output CSV, comparison screenshot. |
| 3 | Read dictionary; trace population source; draft source table/introduction | B | Design Book draft with source status and limitations. |
| 4 | Review the output and write two preliminary findings | Both | Chart/table and evidence-based notes. |
| 5 | Prepare slides and demonstrate the workflow to each other | Both | Each person can explain the processing and findings. |
| 6 | Export, check portability, and submit before the required deadline | Both | Submission files and Classroom link. |

Both members need to understand the design and processing. Switch roles for the next branch rather than leaving one person responsible for all technical work.

## 10. Export and submission checklist

- [ ] Save the workflow with the team name in its name.
- [ ] Confirm input workbooks, population CSVs, and the exported CSV used in the visualisation are physically included inside the workflow directory/data area.
- [ ] Confirm readers and writers use the matching relative paths.
- [ ] Export through KNIME's workflow export command as `TEAMNAME_RoadHospitalisations.knwf`. For the standup, retain executed results where possible so the tutor can inspect them. The build guide suggests resetting on export to reduce size; use that only if inputs and generated CSV files remain included and the imported workflow reruns successfully.
- [ ] Import the exported `.knwf` into a different local location, check the included files, and rerun it to confirm it does not depend on the original Downloads folder. Verify this **before** uploading, because the standup PDF says no resubmissions.
- [ ] Prepare the PowerPoint and draft Project Design Book in the format accepted by the assignment; the final Week 13 Design Book must be PDF.
- [ ] Put the actual COS30045 GitHub Classroom repository URL in the Canvas submission comment.
- [ ] Upload the requested files directly. Do not wrap them in an ordinary ZIP file.
- [ ] Confirm both members can attend, present, and answer questions.

## 11. How this connects to the existing website

Your repository already contains an editorial story and a separate dashboard prototype. `README.md` documents their data as provisional. The story's `data/road-user-2017-2021.csv` has a 2021 total of **39,112**, while the assigned September 2023 workbook and your national rate CSV have **39,505**. Do not combine those figures as one consistent series without resolving the source/version difference.

For this standup, present the website as an initial design prototype and show the separate, validated KNIME processing progress. After that:

1. Choose one coherent story and the few comparisons that support it.
2. Complete KNIME exports for every dataset that story uses.
3. Adapt the D3 loaders, field names, chart units, labels, and narrative to those exports. A prepared `rates_*.csv` cannot simply replace the current wide-format road-user CSV without corresponding code changes.
4. Update source notes and remove claims based on the superseded prototype series.
5. Conduct and document usability evaluation, then publish the final site to Mercury.

The brief requires a structured data story with purposeful interactions. Prioritise explaining a supported finding over adding every possible filter or breakdown.

## Sources and scope of this guide

### Your local requirements

- [Project Stand Up 1 (Week 10), pp. 1–2](</Users/sammiele/Downloads/Requirements/Project Stand Up 1 (Week 10).pdf>) — immediate milestones, presentation, submission files, and timing.
- [2026 Data Visualisation Project Brief, pp. 1–4](</Users/sammiele/Downloads/Requirements/2026 Data Visualisation Project Brief_ 2026-HX09-COS30045-Data Visualisation (Swinburne Vietnam).pdf>) — analytical story, primary data, count limitations, and D3 requirement.
- [KNIME Build Guide – Road Crash Hospitalisation Rates](</Users/sammiele/Downloads/Requirements/KNIME Build Guide – Road Crash Hospitalisation Rates.pdf>) — detailed processing plan; use the file/layout corrections in section 6 above.
- [Project Design Book and Website (team), pp. 1–2](</Users/sammiele/Downloads/Requirements/Project Design Book and Website (team) (Week 13).pdf>) — final deliverables, included data, workflow naming, links, and acknowledgement requirements.

### Official references

- [BITRE Hospitalised Injury dataset](https://www.bitre.gov.au/resource/road-safety/hospitalised-injury) — original workbooks and dictionary.
- [BITRE September 2023 data dictionary](https://www.bitre.gov.au/sites/default/files/documents/hospitalised-injury-data-dictionary-september-2023.pdf) — definitions and comparability notes.
- [KNIME Analytics Platform user guide](https://docs.knime.com/ap/latest/analytics_platform_user_guide/index.html) — workflow editing, table inspection, and export controls.
- [KNIME file handling guide](https://docs.knime.com/ap/latest/analytics_platform_file_handling_guide/) — workflow-relative paths and the workflow data area.

The linked Power BI report was opened, but its interactive chart contents were not readable through the available web reader. Numerical checks in this guide come from your local workbook and CSV files. The guide does not claim that a new KNIME workflow, slides, Design Book, team repository, or submission has already been completed.
