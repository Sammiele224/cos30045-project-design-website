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
