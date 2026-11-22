# Design draft — The road after the crash

## Purpose and audience

An editorial data story for Australian road safety students, policy readers, and the public. It answers three questions: How did hospitalised road crash injuries change from 2017 to 2021? Which road user groups shaped the change? What can and cannot be inferred from counts alone?

The Power BI dashboard is contextual reference. This site follows a guided story with a few purposeful controls, as requested by the project brief.

## First wireframe

```text
┌──────────────────────────────────────────────────────────────────────┐
│  ◉ ROAD / AFTER                  STORY   THE SHIFT   EXPLORE  METHOD │
├──────────────────────────────────────────────────────────────────────┤
│  01 / THE HUMAN STORY            [road-line graphic / 39,112]        │
│  The crash is only the beginning.                                    │
│  Short introduction + “Follow the story”                             │
├──────────────────────────────────────────────────────────────────────┤
│  02 / THE NATIONAL PICTURE        YEARLY D3 LINE CHART               │
│  Interpretation + chosen-year readout / source note                  │
├──────────────────────────────────────────────────────────────────────┤
│  03 / A CHANGING MIX              D3 DIVERGING CHANGE CHART          │
│  Compare 2017 or 2019 with 2021 / one clear analytical takeaway      │
├──────────────────────────────────────────────────────────────────────┤
│  04 / LOOK CLOSER                 D3 2021 ROAD-USER BAR CHART        │
│  Choose a year / hover or focus to reveal exact counts and share     │
├──────────────────────────────────────────────────────────────────────┤
│  05 / READ THE DATA CAREFULLY     LIMITATIONS + SOURCE + DOWNLOAD    │
└──────────────────────────────────────────────────────────────────────┘
```

On mobile the same sections stack vertically, the charts resize, and the navigation becomes a compact menu.

## Storyboard

1. Reader sees the 2021 total and immediately learns that hospitalisation is a different outcome from death.
2. Reader scrolls to the national line and focuses individual years. The label updates with the exact total; the 2020 dip and 2021 rebound are explained without claiming a cause.
3. Reader compares the 2019 and 2021 road user counts in a diverging chart. They can switch the baseline to 2017 to test whether the conclusion depends on the chosen year.
4. Reader selects a year in the road user bar chart to see the size of each group and reads the caveat that counts are not exposure adjusted risk.
5. Reader reaches methods, source links, and the warning about coding changes and population differences.

## Why these charts

| Element | Encoding and reason | Alternative considered |
| --- | --- | --- |
| National line | Position along a shared time axis makes the short trend and 2020 change easy to follow. Exact values appear on focus. | A large KPI alone hides the path; a filled area implies more precision and volume than needed. |
| Diverging change bars | A common zero line clearly separates increases from decreases in *counts* between selected years. Direct labels avoid legend lookup. | A pie chart cannot show change; stacked bars make small differences hard to compare. |
| Road user horizontal bars | Length from zero supports accurate ranking of the six categories and leaves room for full labels. | A map would imply place based analysis that these national figures cannot support. |

Coral indicates increases or emphasis, teal indicates decreases, and neither colour is used as the only carrier of meaning: signed values and direct labels accompany the marks. Large type, strong contrast, visible keyboard focus, descriptive chart summaries, and reduced motion support accessibility.

## Data and boundaries

The implemented design prototype uses BITRE *Road Trauma Australia 2024*, Table 11, for the overlapping 2017–2021 series. The assignment's primary dataset is BITRE's September 2023 Hospitalised Injury workbook (2011–2021); the team's final KNIME export should replace this prototype's CSV after checking definitions and any revisions. The visualised numbers below are not invented.

Counts compare the number of hospitalised injuries, not the probability of injury. Different population sizes, road use, and travel exposure make direct risk comparisons inappropriate. The data dictionary also documents breaks in admission criteria (Victoria in 2012, NSW in 2017), so the narrative avoids causal explanations for changes.

## Usability evaluation to complete with the team

Ask 3–5 participants to find the 2021 total, identify which group rose most from 2019 to 2021, explain the difference between count and risk, and locate the source. Record completion, errors, and comments; revise the site and add before/after evidence to the Design Book. This is a test plan, not a claim that testing has already happened.
