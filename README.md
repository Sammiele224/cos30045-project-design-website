# Road Injuries in Australia

**N3RDS · COS30045 Data Visualisation**

An interactive D3 website about Australian road traffic hospitalisations from 2011 to 2021. It is designed for readers who want to understand the national trend, compare places and population groups, and check the evidence behind each finding.

Recorded admissions rose from 34,033 to 39,505 over the period, an increase of 16.1%. The crude national rate rose from 152.34 to 153.80 per 100,000 residents, an increase of about 1.0%. The dashboard starts with that difference, then examines the variation behind the national figures.

## Run the website locally

You need Python 3 and a web browser. Clone this repository, open a terminal in its root directory, and run:

```sh
python3 -m http.server 8018 --bind 127.0.0.1
```

Open [the local dashboard](http://127.0.0.1:8018/). Serve the site over HTTP so the JavaScript modules can load and fetch the CSV files. The repository includes D3 and its [licence](assets/vendor/LICENSE-d3.txt), so there is no package installation or build step.

With Node.js and npm available, `npm start` is an alternative. It runs the Python server on port 8000. Open [the dashboard on port 8000](http://localhost:8000/) when using that command.

## Explore the dashboard

The Overview links to six questions. You can choose one from **Discover the story**, open the sidebar, or move through the questions using **Previous** and **Next question**. Chapter links point to URL fragments that you can bookmark or share.

| Question | What you can explore | Direct link suffix |
| --- | --- | --- |
| How did the national burden change? | Switch between indexed growth, admissions, population rates and recorded bed days. Compare endpoint changes and recorded days per admission. | `#national` |
| Which states sit above the national rate? | Select a state and year in the heatmap to compare that jurisdiction with Australia on the linked timeline. | `#states` |
| How do age and sex change the picture? | Change the year to compare admission-share pictograms and the all-sex age profile. Expand the paired bars to compare rates within each age band. | `#age` |
| How do place and First Nations status differ? | Compare remoteness rates, annual First Nations and non-Indigenous rates, the rate ratio, and the optional age breakdown. | `#first-nations` |
| Which road-user groups changed most? | Choose a jurisdiction and year to see admission shares and indexed rate trends for the four largest reported groups. | `#road-users` |
| What does the decade tell us? | Read the follow-up checks proposed for hospital planners, regional road safety teams and local transport teams. | `#conclusion` |

Open **Describe this chart** or **View data table** to check a chart interpretation or exact value. You can also download the underlying CSV. The **About the data** panel links to all ten exports. On desktop, move the pointer to the left edge or use the menu button to open the sidebar. On narrow screens the menu opens above the content. **Display options** lets readers reduce motion or add textures.

The [Explore data](pages/explore.html), [Method and sources](pages/method.html), and [Team](pages/team.html) pages are also available from the local server.

## Data and interpretation

The dashboard uses the traffic category from BITRE's September 2023 hospitalised injury release, which draws on Australian Institute of Health and Welfare records. The ten [prepared CSVs](data/processed/) include six checked exports from the saved KNIME workflow and four supplementary tables for national remoteness, First Nations age comparisons, national road users and road users by jurisdiction. See the [data inventory](data/README.md) for file names and provenance. [BITRE source workbooks](https://www.bitre.gov.au/resource/road-safety/hospitalised-injury)

- **Admissions** count recorded hospitalisations. A person can account for more than one admission.
- **Crude rates** are admissions divided by the matching resident population, multiplied by 100,000. They do not adjust for age structure or travel exposure. BITRE identifies the Australian Bureau of Statistics as its population source. The exact extract and revision behind the project's prepared population tables remain unconfirmed.
- **Indexed trends** set 2011 to 100. An index of 132 represents a 32% increase from that baseline. A missing or zero baseline leaves the index unavailable.
- **Admission shares** use recorded admissions as their denominator. Missing and suppressed values stay unavailable, so reported categories may sum to less than 100%.
- **Comparability breaks** affect Victoria from 2012, New South Wales from June 2017, and recorded bed days from 2015–16. Interpret changes across those periods with the relevant source definitions. [BITRE data dictionary](https://www.bitre.gov.au/sites/default/files/documents/hospitalised-injury-data-dictionary-september-2023.pdf)

## Repository guide

| Location | Purpose |
| --- | --- |
| [`index.html`](index.html) and [`pages/`](pages/) | Dashboard markup and supporting pages |
| [`assets/js/dashboard.js`](assets/js/dashboard.js) | Dashboard startup, controls and active chart rendering |
| [`assets/js/charts/`](assets/js/charts/) | D3 chart modules and the registry for companion renderers |
| [`assets/js/data.js`](assets/js/data.js) and [`config.js`](assets/js/config.js) | CSV loading, validation, labels and data definitions |
| [`assets/js/story.js`](assets/js/story.js) and [`navigation.js`](assets/js/navigation.js) | Chapter links, previous and next controls, sidebar and keyboard focus |
| [`assets/css/`](assets/css/) | Dashboard layout, typography, responsive styling and reduced motion |
| [`data/processed/`](data/processed/) | Prepared chart CSVs |
| [`docs/`](docs/) | Design rationale, storyboard and usability session materials |

For more detail, see the [website design](docs/website-design.md), [chart design](docs/visualisation-design.md), and [interaction design](docs/interaction-design.md) notes.

## Verification and release status

The redesign was checked locally in Chromium and WebKit at desktop and phone widths. The checks covered chapter links, national measure switches, the linked state heatmap, age and road-user controls, remoteness comparisons, CSV load recovery and the About dialog.

The Remoteness and First Nations chapter includes the endpoint comparisons, annual rates, the separate rate-ratio chart and the expandable age comparison. The national, state and First Nations chart modules are registered in [`extensions.js`](assets/js/charts/extensions.js).

The website deployed to COS30045 Mercury uses revision [`9178938`](../../commit/91789387da5d137e0a0bc08bea45b2f8bc1089cc). The live check confirmed that Mercury served all 39 release files and rendered all 14 chart views in desktop Chromium. The packaged release also passed desktop and mobile checks in Chromium and WebKit. Use the course submission link and sign in with an authorised Swinburne account.

The portable KNIME run and participant usability sessions remain open. [Mercury release](https://cos30049projectbook.atlassian.net/browse/CD-83) · [Portable workflow check](https://cos30049projectbook.atlassian.net/browse/CD-94) · [Usability sessions](https://cos30049projectbook.atlassian.net/browse/CD-62)

## Generative AI declaration

Generative AI tools, GitHub Copilot, were used during the development of this website's code. AI was used to produce the initial layout and structure of the dashboard and its chart modules, providing a starting framework for the page and the D3 chart code, and to help draft the data documentation in `data/README.md`. All final adjustments were made by team members Duc and Ngoc, who reviewed, tested and revised the generated material before it was committed, and checked the documentation against the CSV files. The visualisation and design choices, including the chart types, visual encodings, colours, interactions, accessibility features and the presentation of data caveats, together with the coding conventions and file organisation, were decided and implemented by Duc and Ngoc. The team takes full responsibility for the submitted code and its accuracy in accordance with Swinburne's academic requirements. 
