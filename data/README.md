# Dashboard data

The dashboard reads ten CSV tables from `data/processed/` and never changes them.

From the final KNIME export set (not rerun for this update):

* `rates_national_year.csv`
* `rates_state_year.csv`
* `rates_national_age_sex.csv`
* `rates_first_nations_year.csv`
* `rates_first_nations_ratio.csv`
* `rates_first_nations_remoteness.csv`

From the supplied prepared data:

* `rates_national_remoteness.csv`
* `rates_first_nations_age.csv`
* `rates_national_road_user.csv`
* `rates_state_road_user.csv`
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

Hospitalisation counts come from BITRE's September 2023 release, based on AIHW records. BITRE names ABS as its population source; the exact extract and revision behind the supplied population figures is unconfirmed. Definitions and limitations are in `pages/method.html`.

## Shared definitions

Every table covers the years 2011–2021 (11 years).

| Column | Meaning |
| --- | --- |
| `hospitalisations` | Admissions for road-crash injuries |
| `bed_days` | Days in hospital for those admissions |
| `population` | Population of the group in that year |
| `rate_per_100k` | hospitalisations ÷ population × 100,000, rounded to 2 decimal places |
| `bed_days_per_case` | bed_days ÷ hospitalisations, rounded to 2 decimal places |
| `rate_3yr_avg` | Centred three-year average: the mean of the rates for the year before, the year itself and the year after. Blank for 2011 and 2021, which have no year on one side |
| `rate_index_2011` | The rate as an index, with 2011 = 100 |
| `suppressed` | `True` where the source withheld a small count. Those rows have blank counts and rates |

Every non-blank `rate_per_100k` and `bed_days_per_case` value in all ten tables matches these formulas.

Rates are crude population rates. They are not adjusted for age structure, distance travelled or time on the road, and they describe recorded admissions, not an individual's crash risk.

Blank cells mean the value is unavailable or suppressed. They are never converted to zero.

**Bed days:** bed-day counting rules changed in 2015–16, so `bed_days` and `bed_days_per_case` are not fully comparable across that change.

**Totals:** only some breakdowns add up to the national total. The age and sex `All` rows and the national road-user rows sum to `rates_national_year.csv`. The state, remoteness and First Nations status rows sum to less, so use `rates_national_year.csv` for Australia figures. The supplied data does not document the gap.

## KNIME exports

### rates_national_year.csv

* **Rows:** 11, one per year. Key: `year`. No missing cells except `rate_3yr_avg` in 2011 and 2021.
* **Columns:** `year`, `hospitalisations`, `bed_days`, `population`, `rate_per_100k`, `bed_days_per_case`, `rate_3yr_avg`.
* **Reference values:** 34,033 admissions in 2011 and 39,505 in 2021. The rate is 152.34 per 100,000 in 2011 and 153.80 in 2021. Days per admission are 4.54 in 2011 and 5.04 in 2021.
* **Use:** the national trend chart and the national context charts.

### rates_state_year.csv

* **Rows:** 88, one per jurisdiction and year: 8 jurisdictions (ACT, NSW, NT, Qld, SA, Tas, Vic, WA) × 11 years. Key: `state` + `year`. No missing or suppressed cells.
* **Columns:** `year`, `state`, `hospitalisations`, `bed_days`, `population`, `rate_per_100k`, `bed_days_per_case`.
* **2021 rates per 100,000:** NT 286.12 (highest), Qld 200.29, Vic 169.98, ACT 163.53, SA 146.01, Tas 141.92, WA 129.78, NSW 111.19 (lowest).
* **Totals:** the jurisdictions sum to 33,553 admissions in 2011 and 39,035 in 2021, against 34,033 and 39,505 nationally.
* **Series breaks** (flagged on the site, not adjusted in the data):
  * **Victoria:** admission criteria changed in 2012, so 2011 is not comparable with 2012 onward. The rate falls from 168.41 (2011) to 143.30 (2012).
  * **NSW:** series break from mid-2017, when emergency-department-only episodes were excluded, so 2017 onward is not comparable with earlier years. The rate falls from 148.38 (2016) to 123.13 (2018).
  * The state heatmap marks Victoria 2011 and NSW 2017–2021 with dashed cells. The wording follows the `series_note` column in `rates_state_road_user.csv` and `pages/method.html`.
* **Use:** the state heatmap and linked timeline.

### rates_national_age_sex.csv

* **Rows:** 231: 7 age groups × 3 sex values × 11 years. Key: `year` + `age_group` + `sex`. No missing cells.
* **Age groups:** 0-7, 8-16, 17-25, 26-39, 40-64, 65-74, 75+.
* **Sex:** Male, Female, All.
* **Columns:** `year`, `age_group`, `sex`, `hospitalisations`, `bed_days`, `population`, `rate_per_100k`, `bed_days_per_case`.
* **Totals:** the `All` rows sum to the national total in every year. Male plus Female is one admission short of `All` in 2021 (39,504 against 39,505).
* **Reference value:** the highest 2021 rate is males aged 17-25, at 356.37 per 100,000.
* **Use:** the age and sex charts.

### rates_first_nations_year.csv

* **Rows:** 22: 2 groups (First Nations people, Non-Indigenous) × 11 years. Key: `year` + `status`. No missing cells.
* **Columns:** `year`, `hospitalisations`, `status`, `population`, `rate_per_100k`.
* **2021 reference values:** First Nations people 2,220 admissions, 225.68 per 100,000; Non-Indigenous 36,755 admissions, 148.80 per 100,000.
* **Totals:** the two groups sum to less than the national total (38,975 against 39,505 in 2021).
* **Limitation:** First Nations identification in hospital records may be incomplete.
* **Use:** the First Nations annual rates panel.

### rates_first_nations_ratio.csv

* **Rows:** 11, one per year. Key: `year`. No missing cells.
* **Columns:** `year`, `fn_rate`, `nonind_rate`, `rate_ratio`.
* **Calculation:** `rate_ratio` = `fn_rate` ÷ `nonind_rate`. `fn_rate` and `nonind_rate` are the rates from `rates_first_nations_year.csv`. A ratio of 1.00 means equal rates.
* **Reference values:** 0.97 in 2011 and 1.52 in 2021.
* **Use:** the rate ratio panel with its 1.00 equality reference.

### rates_first_nations_remoteness.csv

* **Rows:** 66: 2 groups × 3 remoteness areas (Major Cities, Regional, Remote) × 11 years. Key: `year` + `status` + `remoteness`. No missing cells.
* **Columns:** `year`, `status`, `remoteness`, `hospitalisations`, `bed_days`, `population`, `rate_per_100k`, `bed_days_per_case`.
* **2021 rates per 100,000:**

  | Remoteness | First Nations people | Non-Indigenous |
  | --- | ---: | ---: |
  | Major Cities | 197.92 | 139.21 |
  | Regional | 205.26 | 166.22 |
  | Remote | 333.39 | 174.07 |

* **Use:** the remoteness comparison by First Nations status.

## Supplied prepared tables

### rates_national_remoteness.csv

* **Rows:** 33: 3 remoteness areas × 11 years. Key: `year` + `remoteness`.
* **Columns:** `year`, `remoteness`, `hospitalisations`, `bed_days`, `population`, `rate_per_100k`, `bed_days_per_case`, `rate_3yr_avg`, `rate_index_2011`.
* **Blanks:** `rate_3yr_avg` only, in 2011 and 2021.
* **Rates per 100,000, 2011 → 2021:** Major Cities 138.30 → 142.13, Regional 174.00 → 171.61, Remote 224.74 → 224.79.
* **Totals:** the three areas sum to less than the national total (38,876 against 39,505 in 2021).
* **Use:** the remoteness dumbbells.

### rates_first_nations_age.csv

* **Rows:** 132: 2 groups × 6 age groups × 11 years. Key: `year` + `status` + `age_group`.
* **Age groups:** 0-7, 8-16, 17-25, 26-39, 40-64, 65+. Older ages are combined into one 65+ band, unlike the national table.
* **Columns:** `year`, `status`, `age_group`, `hospitalisations`, `bed_days`, `suppressed`, `population`, `rate_per_100k`, `bed_days_per_case`, `rate_3yr_avg`, `rate_index_2011`.
* **Suppressed:** 4 rows, all in 2014: the 0-7 and 65+ groups for both statuses. Their counts and rates are blank, and the three-year averages next to them are blank too.
* **2021 pattern:** First Nations rates are higher in the five younger age groups, while the Non-Indigenous rate is higher for 65+ (125.82 against 84.35).
* **Use:** the optional paired First Nations age bars.

### rates_national_road_user.csv

* **Rows:** 132: 12 road-user groups × 11 years. Key: `year` + `road_user`.
* **Road-user groups:** Bus occupant, Car driver, Car passenger, Car unknown position, Heavy transport driver, Heavy transport passenger, Heavy transport unknown position, Motorcyclist, Other or unknown, Pedal cyclist, Pedestrian, Pick-up truck or van occupant.
* **Columns:** `year`, `road_user`, `hospitalisations`, `bed_days`, `population`, `rate_per_100k`, `bed_days_per_case`, `rate_3yr_avg`, `rate_index_2011`.
* **Blanks:** `rate_3yr_avg` only, in 2011 and 2021.
* **Totals:** the groups sum exactly to the national total in every year.
* **Largest groups in 2021:** car drivers 13,327, motorcyclists 8,883, pedal cyclists 8,163, car passengers 4,495.
* **Rate note:** `population` is the whole national population (the same figures as `rates_national_year.csv`, written with a trailing `.0`), so these rates are admissions per 100,000 people, not per road user or per distance travelled.
* **Use:** the road-user small multiples.

### rates_state_road_user.csv

* **Rows:** 696, by `year` + `state` + `road_user`: 8 jurisdictions × 11 years × 8 road-user groups, with 8 combinations absent (listed below).
* **Road-user groups:** Bus occupant; Car driver, passenger or unknown position; Heavy transport driver, passenger or unknown position; Motorcyclist; Other or unknown; Pedal cyclist; Pedestrian; Pick-up truck or van occupant. Car and heavy transport positions are combined here, unlike the national table.
* **Columns:** `year`, `state`, `road_user`, `hospitalisations`, `bed_days`, `suppressed`, `population`, `rate_per_100k`, `bed_days_per_case`, `rate_3yr_avg`, `rate_index_2011`, `series_note`.
* **Suppressed:** 129 rows (Tas 41, ACT 37, NT 36, SA 13, WA 2). Their counts and rates are blank. Averages and indexes that would need a suppressed or absent year are also blank.
* **Absent rows** (no row at all, so treat as unavailable, not zero): ACT pick-up truck or van occupant in 2012, 2014, 2015 and 2019; ACT bus occupant and ACT heavy transport in 2021; NT heavy transport in 2011; NT bus occupant in 2017.
* **Series notes:** `Vic series break: 2011 not comparable with 2012+` on Victoria 2011 rows, and `NSW series break from mid-2017 (ED-only episodes excluded)` on NSW rows from 2017 to 2021.
* **Use:** the road-user shares by jurisdiction.
