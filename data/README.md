# Dashboard data

The dashboard reads these ten supplied CSV tables without changing the source files:

- `rates_first_nations_age.csv`
- `rates_first_nations_ratio.csv`
- `rates_first_nations_remoteness.csv`
- `rates_first_nations_year.csv`
- `rates_national_age_sex.csv`
- `rates_national_remoteness.csv`
- `rates_national_road_user.csv`
- `rates_national_year.csv`
- `rates_state_road_user.csv`
- `rates_state_year.csv`

Six tables come from the saved final KNIME export set. The additional national remoteness, First Nations age, national road-user and state road-user tables come from the supplied prepared data. This update does not rerun KNIME.

Hospitalisation counts use BITRE’s September 2023 release, based on AIHW records. BITRE identifies ABS as its population source; the original extract and revision behind the supplied population tables remain unconfirmed. See `pages/method.html` for definitions and limitations. Missing and suppressed cells are not converted to zero.

## rates_state_year.csv
- 88 rows: 8 states and territories (ACT, NSW, NT, Qld, SA, Tas, Vic, WA) by 11 years. Key: `state` + `year`.
- Columns: year, state, hospitalisations, bed_days, population, rate_per_100k, bed_days_per_case.
- 2021 reference values: NT 286.12, Qld 200.29, NSW 111.19.
- Series-break notes (for example Victoria 2012 and NSW 2017) must be checked against the source before they appear on the site.
