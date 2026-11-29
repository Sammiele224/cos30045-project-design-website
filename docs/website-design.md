# 3.1 Website Design

Beyond the Crash is a guided introduction to Australian road crash hospitalisation rates from 2011 to 2021. The intended reader is a member of the public, student or journalist who wants to understand the main comparisons without choosing among every variable in the source workbooks. The site begins with the national pattern, then compares places, age and sex, and First Nations status and remoteness. Each view answers a question introduced on the home page.

The shared repository now has four pages: Home, Explore data, Method & sources, and Team. This is the agreed structure for the next implementation. The earlier local dashboard is useful prototype evidence, but its sidebar layout is not the same as the current four-page starter. The chart placeholders in the starter do not represent finished integration.

| Page | Reader's task | Content and route |
| --- | --- | --- |
| Home | Understand the project and choose where to begin | A short introduction, one checked national comparison, and links to the five questions on Explore. |
| Explore data | Follow the story and compare selected groups | National trend first, followed by state bars, age/sex heatmap, ratio timeline and remoteness columns. One year selector controls the relevant comparisons. |
| Method & sources | Check what a number means | Dataset release, calculations, source links, missing-data rules, series breaks and limitations. |
| Team | Understand contributions | Member names and reviewed responsibilities. Contributions should describe actual work and assistance accurately. |

The national view establishes the difference between the number of admissions and a population rate. The state view shows why population size matters. Age and sex then reveal differences hidden in the national figure. The ratio and remoteness views consider another comparison while keeping identification and small-number limitations close to the charts. This order gives the reader context before asking them to interpret a more specialised measure.

Each chart section will have a question heading, a short finding, the chart, its unit and source, and an exact-value table. Sources remain reachable through the main navigation. The default year is 2021, the last year in the selected release. A table provides an alternative for readers who need precise values or cannot use the visual marks.

The desktop layout uses a consistent content width and places related controls next to their explanation. On phones, navigation wraps and the content becomes one column. Charts must be redrawn to fit their available width; shrinking an entire desktop graphic would also shrink its labels. Long tables may scroll within their own container, while the rest of the page should fit the screen.

The starter uses system fonts, a dark navy background (#0b1224), light text (#f4f7ff), and blue accents. Earlier chart prototypes use blue and a second contrasting series colour. The final palette must be checked on the actual page, including label contrast and colour-vision differences. A colour choice is a design proposal until it has been checked; it is not evidence that the site meets accessibility requirements.

The page sketch supplied with this section records the proposed layout on 28 November 2026. It is a design figure, not an earlier dated wireframe or a screenshot of a completed website. The saved local screenshots provide separate evidence of previous implementations. The distinction helps explain how the current design relates to the code in GitHub.

Files: `index.html`, `pages/explore.html`, `pages/method.html`, `pages/team.html`, and `assets/css/site.css`. Future chart modules belong in `assets/js/charts/`, shared loading and constants in `assets/js/`, and checked CSVs in `data/processed/`.

![Proposed desktop and phone layout, drawn 28 November 2026.](sketches/page-layout.png)
