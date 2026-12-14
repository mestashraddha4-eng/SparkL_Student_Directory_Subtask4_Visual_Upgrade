# SparkL Student Directory — Task 2, Subtask 4

A browser-based prototype continuing the SparkL Student Directory from Subtasks 2 and 3. This update focuses on the multi-year student profile workflow and a restrained visual refinement.

## Subtask 4: Multi-year student profile.

- Selecting a directory result opens that learner's individual profile.
- The profile shows the available personal/directory fields: student name, UID, centre, centre ID, and school grade where recorded.
- Academic records are displayed as separate, clearly labelled academic-year sections.
- Each year keeps its own attendance summary (when present) and subject-wise Starting, Periodic, and Ending assessment fields.
- Missing values remain labelled **Not entered**. The prototype does not create marks, grades, learning levels, dates, observations, or progress values.
- The profile shows the number of academic years actually present in that student's sample record.

## Visual refinements

- Retained SparkL's teal identity and existing directory layout.
- Added a softer layered background, refined card surfaces, subtle hover motion, and a restrained animated sheen on main headings.
- Added a year-by-year visual timeline on the profile page to make separate academic years easier to scan.
- Respects the device's reduced-motion accessibility setting.

## Existing Subtask 3 features retained

- Centre Overview cards for All Centres and each centre in the sample data.
- Centre cards and the Centre dropdown stay synchronised.
- Name/UID search works together with the centre filter.
- Active-filter status and Clear Filters remain available.

## Run locally

1. Install Python 3 if it is not already installed.
2. Open a terminal in this folder.
3. Run `py -m http.server 8000` on Windows (or `python -m http.server 8000`).
4. Open `http://localhost:8000` in a browser.

No packages or build step are required. Stop the server with Ctrl+C.

## Data integrity

- The same four simulated student records and three centre IDs are retained.
- Existing academic-year records are displayed as supplied; no extra years or assessment results are invented.
- Student A's illustrative attendance summary remains unchanged.
- Demo sign-in is a visual prototype gate only, not real authentication.
