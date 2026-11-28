# 1 Introduction

## 1.1 Background and motivation

Beyond the Crash explores Australian road crash hospitalisations from 2011 to 2021. The project uses BITRE's September 2023 release and prepared population tables to examine national change and differences between groups. The source counts hospitalised injuries under its admission criteria, rather than every crash or every unique person (BITRE, 2023a, 2023b).

Our starting observation is that admissions and population rates tell different stories. In the saved prepared data, admissions increase from 34,033 in 2011 to 39,505 in 2021, while the crude rate changes from 152.34 to 153.80 per 100,000. This motivates a story about the comparisons hidden by a national total. It does not establish why those changes happened.

The website is intended for interested members of the public, students and journalists, with road safety and public health readers as a secondary audience. Short explanations introduce each question; selected interactions let readers inspect a year or group. The population-based measure supports comparison, but it is not an age-standardised or travel-exposure-adjusted estimate of personal risk.

## 1.2 Purpose and questions

| Question | Reader's task | Planned view |
| --- | --- | --- |
| How did the national rate change? | Read a trend and distinguish rate from count | Annual and three-year-average lines |
| Which jurisdictions have higher recorded rates? | Rank and compare with a national reference | State and territory bars |
| How do rates differ by age and sex? | Compare categories and identify a pattern | Heatmap |
| How did the First Nations rate ratio change? | Interpret a relative comparison over time | Ratio timeline |
| How do the two rates compare by remoteness? | Compare groups within each area category | Grouped columns |

Road-user comparisons remain outside these five views because the current six-output pipeline does not include a separate chart-ready road-user export. The website should not carry findings from another prototype without checking their source, processing and denominator.

# 2.1 Data source and governance

The selected BITRE release covers 2011–2021 and provides national, state/territory and First Nations workbooks, plus a dictionary. It uses AIHW hospital data. The prepared source inputs also include population tables by state/age/sex, First Nations status, and remoteness. The workflow explanations document their use, but the original ABS extracts and reshaping method have not yet been traced. A link to a current ABS population webpage is not proof that it supplied these particular denominators.

The analysis uses aggregated records and introduces no person-level information. Preserve suppressed or unavailable values as missing and avoid reconstructing them. Treat First Nations and remoteness differences as descriptive comparisons, with the relevant source limitations and respectful wording. Do not add overlapping national, state and demographic totals together.

Keep the dataset release, source filename, sheet, filtering, grouping and matching keys in the processing notes. Record any revisions or licensing conditions before redistribution. ABS material is generally made available under an attribution licence subject to exceptions, but the exact source tables still need their own provenance check. The website's source note should distinguish official source figures from rates calculated in this project.

The national dictionary's change in admission inclusion affects Victoria from 2012 and NSW from June 2017. These changes limit straightforward comparisons across the break. The site should explain them when interpreting trends rather than assigning every movement to changing road safety.

## References

Australian Bureau of Statistics. (n.d.). *National, state and territory population*. Retrieved November 28, 2026, from https://www.abs.gov.au/statistics/people/population/national-state-and-territory-population

Australian Bureau of Statistics. (2026, April 13). *Website privacy, copyright and disclaimer*. https://www.abs.gov.au/website-privacy-copyright-and-disclaimer

Bureau of Infrastructure and Transport Research Economics. (2023a, September 22). *Hospitalised injury* [Data set]. https://www.bitre.gov.au/resource/road-safety/hospitalised-injury

Bureau of Infrastructure and Transport Research Economics. (2023b). *Hospitalised injury data dictionary: September 2023*. https://www.bitre.gov.au/sites/default/files/documents/hospitalised-injury-data-dictionary-september-2023.pdf

The ABS population webpage is a provenance lead, not a verified citation for the prepared population CSVs. Replace or supplement it with the exact extracts once traced.
