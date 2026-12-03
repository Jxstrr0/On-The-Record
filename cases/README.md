# Cases

One data file per case, read by the engine and editable without touching
code. The format is `docs/CASE-FORMAT.md`; `tests/cases.test.ts` runs the
validator on every case here. The play order of each path is the `PATHS`
list in `game/main.ts`.

| Case | Path, stage | Title | Charge |
| --- | --- | --- | --- |
| `d1-01-porch-light` | Defence, 1 | R. v. Dupuis | Mischief under $5,000 |
| `d1-02-bottom-rack` | Defence, 1 | R. v. Pelletier | Theft under $5,000 |
| `d1-03-last-call` | Defence, 1 | R. v. Thibodeau | Assault causing bodily harm (self-defence) |
| `d1-04-cold-snap` | Defence, 1 | Rennick Holdings v. Fairbairn | Civil: a landlord's small claim for a burst pipe |
| `d1-05-warm-car` | Defence, 1 | R. v. Arcand | Care or control over the limit |
| `d1-06-one-photo` | Defence, 1 | R. v. Brandvold | Fraud under $5,000 (forged cheques) |
| `c1-01-bike-rack` | Crown, 1 | R. v. Pruden | Theft under $5,000 (an e-bike) |
| `c1-02-bench-door` | Crown, 1 | R. v. Kostiuk | Assault (a minor hockey referee) |
| `c1-03-deposit` | Crown, 1 | R. v. Sandvik | Fraud under $5,000 (a renovation deposit) |
| `c1-04-snowbank` | Crown, 1 | R. v. Haugen | Uttering threats (burn, or bury?) |
| `c1-05-bus-shelter` | Crown, 1 | R. v. Strom | Impaired driving, cannabis (who was driving?) |
| `c1-06-night-clerk` | Crown, 1 | R. v. Vantassel | Robbery (a knife, and a question asked before the caution) |

Balance a case with `node tools/bots.ts cases/<id>/case.json --runs 400`.
Script sheets (line ID, character, text, emotion, voice file name) will live
beside each case.
