# Chart validation

## Scope and revision

Checked the website at revision `95e414d` against the existing local website on 4 December 2026. The review covers the national, state and First Nations modules, their integration, exact-value tables and supporting CSVs.

## Results

| Check | Result |
| --- | --- |
| Repository and local files | HTML, styles, chart modules and all ten CSVs match. The dashboard uses the registered chart modules in the repository. |
| Output comparison | All 24 chapter snapshots match across Chromium and WebKit, at 1440 by 900 and 375 by 844. Snapshots include chart SVG markup and table values for each of the six questions. |
| Rendering | All 14 chart views render in both browsers and screen sizes. |
| Data and routes | All ten CSVs and all three supporting pages load through a nested HTTP path. JavaScript and CSS have the expected content types. |
| Browser errors | No page errors or failed local asset responses during the checks. |
| Responsive layout | Each question occupies the active stage and stays within the viewport width. |
| Accessible chart descriptions | Every chart SVG has a nonempty title and description, connected through aria-labelledby. |
| State keyboard interaction | The heatmap accepts focus and ArrowRight, Enter activates the linked timeline, and Escape dismisses the tooltip. |
| National controls | Switching to population rate renders the rate and centred-average series. |
| First Nations values | Ratio table includes 1.52 and 1.66. The remoteness group comparison includes 333.39 and 174.07. |
| Other chapters | The age and First Nations detail panels open, the NT road-user selection renders four facets, and the conclusion contains three recommendations. |

These checks cover browser behaviour and programmatic chart descriptions. Screen-reader testing, a complete contrast audit and participant usability sessions still require separate evidence. No participant findings were recorded during this review.

## Data review limits

The browser consumes the ten committed CSVs directly. The data definitions, formulas, population-source uncertainty, missing values and series breaks are documented in `data/README.md` and `pages/method.html`. The local-versus-repository comparison confirms identical outputs from those inputs.

The portable KNIME execution and an independent review of the Google Design Book remain unverified. A browser output comparison does not establish that the workflow can reproduce the supplied CSVs from source data.
