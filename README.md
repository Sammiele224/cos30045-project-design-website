# The road after the crash

Two responsive D3 website prototypes for the COS30045 hospitalised road crash injuries brief:

- `index.html` — a guided, editorial data story. `DESIGN-DRAFT.md` contains its wireframe, storyboard, design choices, and usability test plan.
- `dashboard/index.html` — a separate interactive dashboard with coordinated year and road user filters, additional charts, an exact-value table, and CSV download. `dashboard/DESIGN-NOTES.md` describes its layout and interactions.

## Run locally

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000/` for the story or `http://localhost:8000/dashboard/` for the dashboard. Both are static and can be copied to the university Mercury server after your team reviews them.

## Data provenance

`data/road-user-2017-2021.csv` transcribes the 2017–2021 rows of Table 11, *Road Trauma Australia 2024*, Bureau of Infrastructure and Transport Research Economics (BITRE): https://www.bitre.gov.au/sites/default/files/documents/road-trauma-australia-2024.pdf

`data/powerbi-dashboard-2011-2021.json` is a static snapshot of the public Power BI report linked in the assignment, read on 16 November 2026. It contains the 2011–2021 national totals and yearly road user, age, and remoteness chart values. These differ from some values in the later BITRE report used by the story page. Each site labels its own source; the figures should not be mixed without checking definitions and revisions.

The assigned primary dataset is BITRE's September 2023 Hospitalised Injury workbook: https://www.bitre.gov.au/resource/road-safety/hospitalised-injury. The workbook could not be downloaded in this environment. Before final submission, replace the prototype data with a verified export from your team's KNIME workflow, check revisions, and update the source notes. Submit the separate KNIME file and Design Book required by the assignment.

The source data are injury counts, not injury rates or individual risks. See the [BITRE data dictionary](https://www.bitre.gov.au/sites/default/files/documents/hospitalised-injury-data-dictionary-september-2023.pdf) for definitions and series breaks.

## Team submission checklist

- Add your team's names and verified analytical findings.
- Replace the prototype CSV with the KNIME processed primary dataset and include all used data in the KNIME workflow.
- Conduct usability testing and document iterations in the Design Book; the draft contains a proposed protocol only.
- Publish the final site on COS30045 Mercury and include its link plus the GitHub repository link in the submission comments.
- Check APA 7 citations in the Design Book.

## AI assistance disclosure

These prototypes were generated with OpenAI Codex from prompts to design a data story and then a separate interactive dashboard using the linked Power BI context and the COS30045 brief and rubric. Assistance covered the wireframes, copy, HTML/CSS, D3 chart code, data extraction from the public report, and documentation. The team should review, understand, and edit all code and verify the data before submission.
