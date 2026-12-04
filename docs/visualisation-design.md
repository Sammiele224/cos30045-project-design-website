# 3.2 Visualisation Design

The complete design has 14 chart views across five chapters, with the four road user trend panels counted together as one view. A sixth question gives recommendations. The charts separate measured counts, population rates and relative changes because each comparison has a different denominator or scale.

| Chapter | Chart choices | Main design reason |
| --- | --- | --- |
| National burden | Indexed trend, endpoint changes and recorded bed days per admission | Compare relative growth on one scale and offer the original units separately |
| States and territories | State-to-national heatmap and linked rate timeline | Compare differences across years, then read the selected jurisdiction alongside Australia |
| Age and sex | Admission-share pictograms, all-sex age profile and optional paired rate bars | Show admission shares separately from population rates |
| Remoteness and First Nations | Remoteness dumbbells, annual rate lines, ratio and optional paired age bars | Separate within-area comparisons, annual rates and the relative gap |
| Road users | Admission-share bars and four indexed trend panels | Compare group shares and rate growth using separate views |

The current dashboard includes the national and state charts, age and sex charts, remoteness dumbbells and road user charts. The First Nations rate, ratio and age charts await integration.

## Details and limitations

- The age pictograms round to whole icons and show the more precise share in labels and the data table. The age profile uses the reported All-sex rows.
- Remoteness uses a common 0–400 rate scale. A toggle changes the endpoints from 2011 and 2021 to the two status groups in 2021.
- Road user trends use 2011 as an index of 100. The groups are ranked by reported admissions in the selected jurisdiction and year. Missing values and missing or zero baselines remain unavailable.
- Population rates use residents. They do not measure travel exposure or identify causes. The method page explains admission changes and data limitations.

Chart labels, line styles and exact-value tables support comparisons without relying on colour alone. The design follows Munzner's task and encoding framework and uses aligned position and length where they make the values easier to compare (Heer & Bostock, 2010; Munzner, 2014).

## References

Heer, J., & Bostock, M. (2010). Crowdsourcing graphical perception: Using Mechanical Turk to assess visualization design. In *Proceedings of the SIGCHI Conference on Human Factors in Computing Systems* (pp. 203–212). Association for Computing Machinery. https://doi.org/10.1145/1753326.1753357

Munzner, T. (2014). *Visualization analysis and design*. A K Peters/CRC Press. https://doi.org/10.1201/b17511

![Early chart design sketches, 28 November 2026](sketches/five-chart-designs.png)
