# Be the Algorithm

A classroom game for teaching algorithmic bias and data ethics. Students play on their phones: they shortlist 3 of 15 fictional applicants for a "Prompt Engineer" job at a fictional company, then face a cookie banner and an offer from a fictional data buyer. The teacher dashboard shows the class results live.

All applicants, companies and the data buyer are **fictional**.

## Screenshots

**Student view (phone):** applicant profile, data offer, "tell me more" pop-up, delivery choice.

![Student screens](docs/fig_mobile.png)

**Teacher dashboard:** live class charts, alarms and KPIs.

![Teacher dashboard](docs/fig_dash.png)

**Architecture:** students write one submission each to Firebase; the dashboard listens live and exports a CSV; reveal pages read the class distribution.

![Architecture](docs/architecture.png)

**Example outputs** (four pilot sessions, illustrative only):

![Example results](docs/results_row.png)

## Files

| Path | What it is |
|---|---|
| `index.html` | The whole app (single file: student game + teacher portal) |
| `analysis/` | Scripts that turn the exported CSV into the paper figures |
| `tests/` | Playwright test scripts (stub Firebase, play through the game) |
| `docs/` | Architecture figure, example figures, the Software Impacts manuscript |

## Run your own copy

1. Create a Firebase project and add a **Realtime Database** (not Firestore).
2. In `index.html`, replace the `firebaseConfig` object with your project's web config.
3. Set the database rules (open, for a short-lived classroom exercise only):
   ```json
   { "rules": { ".read": true, ".write": true } }
   ```
   Do not store anything sensitive; delete the data after class.
4. Host the file anywhere static (Netlify, GitHub Pages, any web server).
5. Students open the URL; the teacher opens it and chooses the teacher portal.

## Data

Submissions are stored at `algo3/submissions`; an optional generated applicant pool at `algo3/pool`. The teacher portal exports a long-format CSV (23 columns, one row per applicant per student). `analysis/make_figs.py data.csv` redraws the figures.

## Teacher features

Live charts, alarms and KPIs, CSV export, reset, and an optional random character generator (Characters tab) that keeps the teaching structure of the default pool.

## Credits

UI pixel frames: Kenney UI Pack (CC0). Charts: Chart.js (MIT). Font: DM Sans (OFL).

## Licence

MIT (see `LICENSE`).

## Citation

Hurst, W. *Be the Algorithm: A Classroom Game for Teaching Algorithmic Bias and Data Ethics.* Software Impacts (submitted).
