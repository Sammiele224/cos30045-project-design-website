# Data summary, attributes and exploration

These tables document the saved inputs and exports inspected on 28 November 2026. They are file checks and exploratory observations, not a new execution of the workflow. Original population extracts and reshaping still need to be traced.

## Source summary

Counts refer to supplied population rows or processed output rows, not all records in a raw workbook. No fixed update schedule for the selected BITRE snapshot has been verified.

| Input source | Records used or produced | Key attributes | Coverage and update status |
| --- | --- | --- | --- |
| BITRE national workbook | 11 annual and 231 age/sex output rows | Year, cause, age, sex, admissions, bed days | 2011–2021; selected September 2023 snapshot |
| BITRE state/territory workbook | 88 annual jurisdiction output rows | Year, jurisdiction, half-year, admissions | 2011–2021; selected September 2023 snapshot |
| BITRE First Nations workbook | 22 annual, 11 ratio, 66 remoteness output rows | Year, status, remoteness, admissions | 2011–2021; selected September 2023 snapshot |
| population_state_age_sex.csv | 2,376 supplied rows | Year, state, age group, sex, population | Prepared input; original extract/revision still to trace |
| population_first_nations_age_sex.csv | 462 supplied rows | Year, age group, sex, status, population | Prepared input; original extract/revision still to trace |
| population_remoteness.csv | 99 supplied rows | Year, remoteness, status, population | Prepared input; original extract/revision still to trace |

## Attribute types

| Attribute | Measurement type | Use and check |
| --- | --- | --- |
| year | Temporal interval; integer | 2011–2021. Differences are meaningful; zero is not a meaningful absence of time. |
| state; sex; status; road_user | Nominal categories | Keep source labels. Road user is not used in the five-view website. |
| age_group | Ordered age-band category | Natural youngest-to-oldest ordering; unequal widths mean it is not a continuous numeric scale. |
| remoteness | Ordered categorical grouping | Retain Major Cities, Regional and Remote; no equal numeric distance between categories is assumed. |
| hospitalisations; bed_days | Ratio/quantitative counts | Non-negative counts; retain missing/suppressed values where present. |
| population | Ratio/quantitative denominator | Must be positive and matched on the same year and category keys. |
| rate_per_100k; rate_3yr_avg | Ratio/quantitative derived measures | Crude rate and centred three-year average; retain missing endpoint averages. |
| rate_ratio | Ratio/quantitative; unitless | First Nations rate divided by non-Indigenous rate; 1.00 means equal recorded rates. |
| bed_days_per_case | Ratio/quantitative derived measure | Bed days divided by admissions; it is not a population rate. |

## Summary statistics

| Comparison | Saved export result | Interpretation and design consequence |
| --- | --- | --- |
| National admissions, 2011–2021 | 34,033 → 39,505; approximately +16.1% | Counts provide scale but must be distinguished from population rates. |
| National rate, 2011–2021 | 152.34 → 153.80 per 100,000; approximately +1.0% | Use a clearly labelled rate timeline. |
| National rate extremes, 2011–2021 | Minimum 148.02 in 2020; maximum 161.06 in 2016 | Show the full period rather than only the endpoints. |
| State rate extremes across all years | Tas 96.39 in 2011; NT 336.71 in 2018 | The observed range fits the proposed 0–400 comparison domain; consider series breaks. |
| Highest age/sex cell across all years | Male, 17–25, 2011: 379.00 per 100,000 | A fixed heatmap domain supports comparison; do not imply this is the 2021 value. |
| Rate-ratio extremes, 2011–2021 | 0.97 in 2011; 1.66 in 2020 | Show a full timeline and explain the 1.00 reference; do not infer underlying personal risk. |
| 2021 Remote comparison | 333.39 First Nations; 174.07 non-Indigenous per 100,000 | Use labelled grouped columns and an exact-value table. |

## Workflow and exploration evidence

![Saved KNIME workflow overview](evidence/knime-workflow-overview.png)

![National exploratory view from the saved D3 prototype, 2021 selected](evidence/exploration-national-2021.png)

![State exploratory view from the saved D3 prototype, 2021 selected](evidence/exploration-states-2021.png)

These images show saved workflow and prototype evidence. They do not establish that the rebuilt main branch contains those charts. The actual .knwf is kept with the shared analysis/submission files, outside the website repo, and must be submitted directly with its data embedded.

## Processing checks

Filter national records to Traffic. Aggregate the legitimate state half-year records rather than deleting them as duplicates. Check uniqueness on the full output key and inspect matching count/population keys before Column Appender. No duplicate rows were removed in this collection check; the saved output keys were unique. Preserve suppressed and unavailable values as missing. The documented zero replacement is specific to missing Died_bed_days, not suppressed rates. Rates are crude population normalisation rather than age standardisation. The portable workflow run and denominator provenance remain open.
