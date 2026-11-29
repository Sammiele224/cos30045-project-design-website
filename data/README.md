# Chart data

Put the checked CSV exports from KNIME in `processed/`. The folder is empty for now; `.gitkeep` lets Git keep the empty folder.

Expected files:

- `rates_national_year.csv`
- `rates_state_year.csv`
- `rates_national_age_sex.csv`
- `rates_first_nations_year.csv`
- `rates_first_nations_ratio.csv`
- `rates_first_nations_remoteness.csv`

Before adding a file, check its years, groups, column names, missing values, and rate units. Keep these names so the website and the method page refer to the same files.

Record the source release and the KNIME steps on `pages/method.html`. Raw workbooks and the KNIME workflow belong with the team's analysis files outside this website repo.

## rates_state_year.csv
- 88 rows: 8 states and territories (ACT, NSW, NT, Qld, SA, Tas, Vic, WA) by 11 years. Key: `state` + `year`.
- Columns: year, state, hospitalisations, bed_days, population, rate_per_100k, bed_days_per_case.
- 2021 reference values: NT 286.12, Qld 200.29, NSW 111.19.
- Series-break notes (for example Victoria 2012 and NSW 2017) must be checked against the source before they appear on the site.
