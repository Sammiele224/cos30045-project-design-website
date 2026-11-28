# Beyond the Crash

N3RDS · COS30045 · Australian road crash hospitalisation rates, 2011–2021.

This is the starting structure for our website. The pages and chart placeholders are ready. The charts, filters, and final findings still need to be built.

## Run the website

From this folder, run:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000/`. You can also use `npm start` if Node.js is installed. No package installation is needed for the starter pages.

## Where things go

```text
.
├── index.html              Home page
├── pages/
│   ├── explore.html        Five chart placeholders
│   ├── method.html         Data source and method notes
│   └── team.html           Team members and responsibilities
├── assets/
│   └── css/
│       └── site.css        Shared styles for every page
├── data/
│   ├── README.md           Notes about the chart data
│   └── processed/          Checked CSV files will go here
├── .gitignore
├── package.json
└── README.md
```

When we add chart code, put it in `assets/js/`. Put website images in `assets/images/` when needed. Add folders as we use them.

## Planned charts

| Question | Chart |
| --- | --- |
| How did the national rate change? | Line chart with annual rates and a three-year average |
| Which states had higher rates? | Ranked horizontal bars with a national reference |
| How do rates differ by age and sex? | Heatmap with exact values |
| How did the First Nations rate ratio change? | Area chart with a reference at 1.00 |
| How do rates differ by remoteness? | Side-by-side columns with a table below |

Rates use hospitalisations per 100,000 people. The rate-ratio chart uses a ratio instead. Check every figure against the final KNIME exports before adding findings.

## Working together

Use a branch for each task and ask the other member to review the pull request before merging into `main`. Keep slides, screenshots of old designs, temporary files, and earlier website copies outside this website repo.
