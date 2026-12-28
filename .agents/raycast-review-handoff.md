# Raycast review handoff

## Changes on `main`

- Calendar View hides **Sync Holidays Online** for Iran, Saudi Arabia, Jordan, the UAE, Qatar, Kuwait, and **None**. The unsupported action previously left an animated toast running. Egypt, Iraq, the US, and the UK still have the action. The existing preference controls automatic refresh.
- Holiday sync tries Nager.Holidays Community v4 first and still tries the legacy endpoint if needed. Empty responses fall through, and a failed year retains its cached data when available.
- All six widget faces update their date at local midnight while mounted. **4-Day Tiles** still updates its clock at each minute boundary. The timer recalculates its next target after firing and is cleared when the widget unmounts or the face changes.

## Holiday sources checked

| Source | Finding and decision |
| --- | --- |
| [Nager.Holidays Community](https://github.com/nager/Nager.Date#readme) | Live v4 checks for 2026 and 2030 returned national public entries for `EG` (15, 8), `IQ` (7, 7), `US` (10, 10), and `GB` (5, 5). `IR`, `SA`, `JO`, `AE`, `QA`, and `KW` returned HTTP 204 in both years. The lower 2030 Egypt count is a reason to keep the built-in fallback. Counts measure provider coverage for those calls. |
| [OpenHolidays API](https://www.openholidaysapi.org/en/) | Its published country list offers no coverage for the project's six offline-only countries. |
| [Calendarific](https://calendarific.com/supported-countries) and [Holiday API](https://holidayapi.com/docs) | Both require account credentials. Calendarific lists Iran and the Arab countries in its coverage. Either would need separate verification of public holidays, observed dates, future-year access, and redistribution terms before use. [Calendarific authentication](https://calendarific.com/api-documentation) |
| [API Ninjas](https://api-ninjas.com/api/publicholidays) | Requires an API key, and future years are a premium feature. |
| [GOV.UK Bank Holidays API](https://www.api.gov.uk/gds/bank-holidays/) and [US OPM federal holidays](https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/) | Official references for the UK and US. GOV.UK groups its JSON by UK nation, and OPM publishes federal holiday schedules. These are useful for validating Nager or generating offline data later. |

### Offline data recommendation

- **Iran** already has bundled annual holiday data for Persian years **1403–1406**, with recurring Persian and Hijri rules outside that range. Import 1407 onward as each official annual calendar is published. [University of Tehran Calendar Center](https://calendar.ut.ac.ir/)
- **Saudi Arabia, Jordan, UAE, Qatar, and Kuwait** already have bundled recurring entries. For better coverage, add reviewed annual overrides from official announcements. As a starting window, backfill 2026 and add confirmed dates for 2027–2030 as they become available. Verify which sectors each announcement covers. Generate fixed and rule-based dates where a published law supports them, and keep estimated Hijri dates distinct from confirmed closures.
  - **Saudi Arabia** has separate rules for sector-specific Eid leave and Founding Day. [Saudi Ministry of Human Resources and Social Development](https://www.hrsd.gov.sa/sites/default/files/2023-02/The%20Implementing%20Regulations%20of%20Labor%20Law%20and%20its%20Annexes.pdf)
  - **Jordan** publishes observed holiday periods in Prime Ministry circulars. [Jordan News Agency Eid circular](https://petra.gov.jo/sm_forum/index.php/en/news/prime-minister-announces-eid-al-fitr-holiday-from-march-2023)
  - **UAE** publishes recurring holiday rules in Cabinet Resolution No. 27. Use annual announcements for confirmed observed dates. [UAE Government public holidays](https://u.ae/information-and-services/public-holidays-and-religious-affairs/public-holidays)
  - **Qatar** has a rule for the second Tuesday in February and publishes Eid periods separately. [Qatar Council of Ministers](https://www.cm.gov.qa/en/Pages/official_holidays.aspx) · [Amiri Diwan Eid announcement](https://www.diwan.gov.qa/en/briefing-room/news/general/statements/2026/march/15/amiri-diwan-announces-eid-al-fitr-holiday)
  - **Kuwait** publishes closure periods through the Cabinet and Civil Service Commission. [Kuwait News Agency Cabinet announcement](https://www.kuna.net.kw/en/News?newsId=3304369)

## Verification

- `npm run build`, `npm run lint`, `npx --no-install tsc --noEmit`, and `git diff --check` passed.
- Simulated clocks exercised all six widget faces across a local year boundary, timer cleanup, and 23- and 25-hour DST days. Mocked sync covered the country allowlist, national public filtering, empty-year failures, and cache retention. The offline fixture returned an Iran holiday for Nowruz 1406.
- `git apply --check` passed against the four source files from PR head `8a527eb`.
- Native Raycast Root Search and a visible widget crossing midnight still need a macOS check. The build was run on Windows.

## Remaining PR steps

1. Apply the four `src/` changes from this update to `extensions/multi-calendar-widget/` on the PR head (`Mop1398:ext/multi-calendar-widget`). This PR has a separate head from the standalone repository's `main`. Keep this `.agents` handoff and generated `dist/` output out of the extension submission. [Raycast PR #35988](https://github.com/raycast/extensions/pull/35988)
2. In Raycast on macOS, capture the installed widget in **Root Search** with dummy or redacted data. Show a few faces, for example 4-Day Tiles, Rows, and Week, with the three calendar systems visible across the screenshots. Attach the captures under **Screencast** in the PR description.
3. Use **Ready for review** after the code is on the PR head and the captures are attached. The PR was draft at the time of this handoff.
