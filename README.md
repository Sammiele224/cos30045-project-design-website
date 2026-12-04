# Road Injuries in Australia

N3RDS · COS30045 Data Visualisation · Australian road traffic hospitalisations, 2011–2021.

The overview compares admissions, population rates and recorded bed days. It links to five chart chapters and a final question about what the findings mean for hospital planners and road safety teams.

## Run locally

```sh
python3 -m http.server 8018
```

Open [the local dashboard](http://127.0.0.1:8018/). Serve the repository over HTTP so the browser can load the chart CSVs. D3 is bundled with the website.

## Dashboard review

The age and sex, remoteness, and road user charts are available on this review branch. National, state, and First Nations chart modules are pending integration. The overview, question links, takeaways and CSV downloads are available during review. The [website design notes](docs/website-design.md) describe the full story.

| Location | Purpose |
| --- | --- |
| `index.html` | Dashboard, chart chapters and source dialogs |
| `assets/js/` | Data validation, navigation, shared chart controls and D3 modules |
| `assets/js/charts/extensions.js` | Registration of the companion chart renderers |
| `assets/css/` | Dashboard styling, responsive layout and reduced motion |
| `data/processed/` | Ten prepared CSV tables |
| `pages/` | Chart directory, method and team pages |

Available charts offer descriptions, exact values and CSV links. Missing and suppressed values remain unavailable. The [method page](pages/method.html) explains the source limits, population denominators and changes in admission criteria.

Mercury deployment, the portable KNIME run and participant usability sessions are pending.
