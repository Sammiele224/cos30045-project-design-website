# 3.2 Visualisation Design

The design uses five views because the questions require different comparisons. A line shows time, bars show rankings, a heatmap shows a small matrix, and the final two views explain a rate ratio and a remoteness comparison. Variety is useful when it follows the question. Exact values and consistent units are more important than choosing a different shape for every panel.

The design separates the data, the task and the visual encoding, following Munzner's (2014) framework. We favour aligned positions and lengths for precise comparisons and provide numbers where colour only gives an approximate impression. Perceptual accuracy is a reason to compare candidate encodings rather than assume that an attractive display is easy to read (Heer & Bostock, 2010).

## National trend: annual rate and three-year average

| Design decision | Reason |
| --- | --- |
| Question | How did the Australian hospitalisation rate change between 2011 and 2021? |
| Data | `rates_national_year.csv`: year, annual rate and centred three-year average; 11 annual rows. Hospitalisation counts are retained for context. |
| Marks and channels | Two lines use horizontal position for year and vertical position for rate. A distinct line style and label identify the average. |
| Scale and integrity | Use whole-year ticks. A clearly labelled nonzero rate axis can reveal the relatively small changes, but state its range and retain exact values. The first and last averages stay missing because a complete centred window is unavailable. |
| Alternatives | Columns put more emphasis on each annual magnitude and make the average harder to layer. An indexed line would answer a different question and require another explanation. |
| Details | Show both rates in point details and a table. Mark the selected year without removing the rest of the timeline. Explain the 2020 dip descriptively; do not assign a cause from this series alone. |

The annual rate changes from 152.34 to 153.80 per 100,000 in the saved exports, while admissions change from 34,033 to 39,505. This supports explaining why a change in counts is not the same as a change in population rate. Counts and rates must never share an unlabelled axis. Any count/rate toggle remains a separate enhancement with its own units.

## States and territories: ranked horizontal bars

| Design decision | Reason |
| --- | --- |
| Question | Which jurisdictions have higher recorded rates in the selected year? |
| Data | `rates_state_year.csv`: year, state, hospitalisations, population and rate; eight jurisdictions per year. |
| Marks and channels | Bars encode rate by length on one horizontal scale. Labels identify the jurisdictions. Sort the selected year's rates from highest to lowest. |
| Scale and integrity | Start bars at zero and keep a 0–400 rate scale across the planned years. Draw the national reference for the same year. Check the domain again if the dataset changes. |
| Alternatives | A map makes geography prominent but gives large areas more visual weight and does not order rates clearly. A pie chart would wrongly imply that separate rates are parts of a whole. |
| Details | Give each bar an exact rate and keep an accompanying table. Show source-based comparability notes, particularly for Victoria and NSW. |

In 2021, NT is 286.12, Queensland 200.29, and NSW 111.19 per 100,000 in the exports. These are crude population comparisons. They do not establish an individual's risk, adjust for travel exposure, or show that jurisdiction caused the difference.

## Age and sex: heatmap

| Design decision | Reason |
| --- | --- |
| Question | How do recorded rates differ between age groups and sexes? |
| Data | `rates_national_age_sex.csv`: year, age group, sex and rate. Select Male and Female from the 231-row export; do not add All-sex totals to those rows. |
| Marks and channels | Seven age rows and two sex columns form 14 cells. Position identifies the categories and sequential colour indicates magnitude. Print the exact rate in each cell. |
| Scale and integrity | Keep age groups in their natural order, youngest to oldest. Use a fixed 0–400 colour domain across years, a labelled colour key, and a distinct treatment for missing values. |
| Alternatives | Grouped bars would support more precise length comparisons but repeat another chart form and occupy more space. The heatmap gives an overview; numbers and the table compensate for its lower colour-reading precision. |
| Details | The selected year updates every cell and the table together. Cell labels must contrast with both light and dark fills. |

For ages 17–25 in 2021, the saved male rate is 356.37 and the female rate is 201.46 per 100,000. The design should make the comparison visible while avoiding the claim that age or sex alone explains it.

## First Nations comparison: rate-ratio area timeline

| Design decision | Reason |
| --- | --- |
| Question | How did the ratio of the two recorded population rates change? |
| Data | `rates_first_nations_ratio.csv`: year, First Nations rate, non-Indigenous rate and their ratio. Keep the annual-rate export available for checking. |
| Marks and channels | A line traces the ratio over time; a subtle area fill adds visual emphasis. Height, rather than the area itself, represents the value. |
| Scale and integrity | Use a zero baseline and proposed 0–1.8 domain for this release. Mark 1.00 as equal recorded rates. A ratio is unitless and must not be labelled per 100,000. |
| Alternatives | Two rate lines reveal the original measures more directly but repeat the national chart and require mentally comparing two heights. A ratio line without fill is a simpler fallback if the fill distracts. |
| Details | Explain the calculation beside the plot. Give the underlying rates and ratio in a table. Do not interpret the 2011 ratio as proof of lower underlying risk. |

The saved 2021 ratio is 1.52. That means the First Nations crude rate in these prepared files is about 1.52 times the non-Indigenous rate. Differences in population structure and identification limit the interpretation. The display describes the records; it does not make identity a causal explanation.

## Remoteness: side-by-side columns

| Design decision | Reason |
| --- | --- |
| Question | How do the two recorded rates compare within Major Cities, Regional and Remote areas? |
| Data | `rates_first_nations_remoteness.csv`: year, status, remoteness, hospitalisations, population and rate. |
| Marks and channels | Two columns per area use height for rate and consistent series colours for group. Text labels and the table also identify the groups. |
| Scale and integrity | Start at zero and use the same 0–400 rate scale for both series and all planned years. Preserve the source's remoteness categories. |
| Alternatives | The initial dumbbell design made the gaps compact, but the user found it difficult to understand. Grouped columns use a more familiar comparison. Stacked columns would suggest adding the two population rates, which is not meaningful. |
| Details | Use a table below the chart for exact rates, especially where labels would overlap on a phone. A year change must update both groups together. |

The saved 2021 Remote values are 333.39 for First Nations people and 174.07 for non-Indigenous people per 100,000. Small populations can produce unstable annual rates, so these values need counts and source limitations rather than a dramatic causal headline.

## Shared visual rules

Every chart needs a question, selected-year or period label, unit, source, missing-data treatment, and exact-value alternative. Use blue for the First Nations series and a second contrasting colour for non-Indigenous in both relevant charts. Male/Female labels are explicit in the heatmap, so its sequential colour represents rate rather than sex. Do not give every state a different colour without an analytical reason.

The design aims for readable text, visible focus and information that does not depend on colour alone. Contrast, keyboard behaviour and reflow need to be checked against the relevant WCAG 2.2 criteria on the implemented page (World Wide Web Consortium, 2024). The current design is not a claim of full conformance.

The five-chart figure accompanying this section is a current design sketch based on the saved exports. It is not evidence that the five views have been merged into the rebuilt website.

## References for this section

Heer, J., & Bostock, M. (2010). Crowdsourcing graphical perception: Using Mechanical Turk to assess visualization design. In *Proceedings of the SIGCHI Conference on Human Factors in Computing Systems* (pp. 203–212). https://hci.stanford.edu/publications/2010/crowd-perception/heer-chi2010.pdf

Munzner, T. (2014). *Visualization analysis and design*. A K Peters/CRC Press. https://www.cs.ubc.ca/~tmm/vadbook/

World Wide Web Consortium. (2024). *Web content accessibility guidelines (WCAG) 2.2*. https://www.w3.org/TR/2024/REC-WCAG22-20241212/

![Current design sketches using saved exports, drawn 28 November 2026.](sketches/five-chart-designs.png)
