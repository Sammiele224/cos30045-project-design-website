# 4 Iteration and Validation

## 4.1 Testing and refinements

The project has moved through several local prototypes and a clean shared starter. This section separates design feedback, checks on saved prototypes, and checks on the current repository. They answer different questions and should not be reported as one completed evaluation.

| Evidence | Problem or question | Change or finding | What remains |
| --- | --- | --- | --- |
| Recorded chart feedback | The first collection repeated line and horizontal-bar forms | Age/sex became a heatmap; the First Nations comparison used a ratio timeline; the national trend and state ranking kept their appropriate forms | Check whether the variety improves understanding through participant tasks. |
| Recorded remoteness feedback | The user found the dumbbell comparison hard to understand | Replaced it with side-by-side columns and an exact-value table | Compare reading accuracy in a usability session. This is stakeholder feedback, not a participant study. |
| Shared repo review, 28 November | Old drafts, screenshots, workflow packages and duplicate websites obscured the starting point | Kept one root home page, three pages under pages/, shared CSS under assets/css/, and a place for processed CSVs | Integrate the selected D3 modules and update documentation as code is merged. |
| Local starter browser checks | Do pages and navigation fit a phone and desktop? | All four pages loaded at 320px and 1280px, with a working stylesheet, correct navigation, keyboard skip link and no horizontal page overflow | Repeat checks after real charts and controls are added. |
| Saved export comparison | Do the handover CSVs match the files inside the packaged workflow? | All six outputs matched byte for byte; group/year keys were unique and expected row counts were present | A matching saved output is not an independent rerun or proof of population provenance. |
| Saved BITRE T1 screenshot | Do annual counts match the published national total? | All 11 annual differences are zero, including 39,505 in 2021 | Check denominators separately and complete the teammate-machine execution test. |
| Saved dashboard smoke check | Can the earlier D3 page load data and change the selected year? | The national readout changed from 153.80 in 2021 to 155.70 in 2015; national, state and ratio views rendered without a browser script error | This was a limited check of the saved dashboard, not the current starter or a full accessibility audit. |

The source dictionary confirms a Victoria comparability change from 2012 and an NSW change from June 2017. Some previous notes label Victoria's 2011 comparison point instead. The final explanation should distinguish the last pre-change observation from the date of the policy change rather than treating the labels as interchangeable (BITRE, 2023b).

The saved notes also describe earlier automated browser and accessibility checks. Raw reports were not located for every claimed check. Those notes are historical context; they should not become a new claim that the current shared website passes WCAG or all interaction tests.

The next technical review should compare the first year, last year and a middle year for every chart with its CSV, check the missing endpoint averages, and change the year while observing marks, headings and tables together. It should test keyboard focus, touch-readable details, table headings, contrast, resizing, downloads, and a failed data request. Record the browser, viewport, revision, expected result, actual result and any fix. Rerun affected checks after a change rather than copying old results.

## 4.2 Usability evaluation

Participant testing is planned but has not been evidenced as complete. No participant count, task success rate, timing, quotation or SUS result is reported here as an observed result. The earlier feedback about chart repetition and the remoteness plot is recorded separately above.

We plan moderated think-aloud sessions with four or five people who resemble the primary audience and do not need statistical training. One member facilitates while the other takes notes; roles can switch between sessions. Participation is voluntary. Explain the activity, obtain consent before recording, use participant codes, and avoid storing names or contact details in the public repository.

The tasks ask readers to interpret the national change, identify the highest state rate, compare male and female rates in one age band, explain a ratio above 1, compare the two Remote rates, and find a source or exact value. We will record whether each answer is correct, whether help was needed, where confusion occurred and the participant's explanation. Time can be recorded as supporting context, not as a universal usability score.

Findings should lead to concrete changes. For example, misunderstanding the ratio would prompt a clearer label or explanation; losing the selected year would prompt a heading or state-feedback change. Rank observed issues by their effect on completing a task and check important fixes again. Only add results to this section after sessions take place. Recruitment, sessions and scores remain open in Jira under CD-61, CD-62 and CD-70.

## 4.3 Current limits and release checks

The shared main branch currently contains the starter pages. A final Mercury URL, successful portable KNIME run, original population-source trace, participant results and final submission receipt have not been verified. These are remaining activities, not gaps to fill with assumed results. The final Design Book must be updated with the exact merged revision, hosted URL and actual evaluation evidence before final submission.

## Remoteness before and after

![Earlier 2021 dumbbell preview](evidence/remoteness-before-dumbbell-2021.png)

![Revised 2021 grouped columns and exact values](evidence/remoteness-after-columns-2021.png)

Both figures compare 2021 and document the response to reported difficulty understanding the dumbbell design. They are design-preview evidence, not a participant-study result or D3 implementation screenshots of current main.

Programming constraints included overlapping column labels on phones, so exact values moved to a table. Integration also requires one shared year state and missing values that stay missing. Each behaviour still needs checking in the rebuilt page.

The team confirmed on 28 November that usability sessions have not been completed. The template requires an actual evaluation; the method alone does not satisfy that requirement.
