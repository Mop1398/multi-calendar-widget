# Multi-Calendar Widget release handoff

## Repository and PR

| Location | Verified state |
| --- | --- |
| `origin/release` | `790539b`, Store-ready tree with the US fix and expanded holiday sync |
| `origin/main` | `ad262c4`, same tree as `origin/release` |
| `origin/develop` | `7bebd37`, includes the updated roadmap |
| Local `develop` | `e0d4c7e` and `13fc521` add regression tests and their code. The handoff is committed after those. These local commits have not been pushed. |
| [Raycast PR #35988](https://github.com/raycast/extensions/pull/35988) | Open and Draft. Head `86f9391` on `Mop1398:ext/multi-calendar-widget` has the first review fixes and the Screencast captures. Its manifest still has the original country list and its sync code lacks the US observed-date repair and OpenWorkdays. |

## Work completed

- Offline countries and **None** have no **Sync Holidays Online** action. This fixes the review finding about an animated toast that never finished.
- All six widget faces refresh at local midnight. **4-Day Tiles** still updates its clock at minute boundaries.
- Nager v4 supplies nominal holidays. The US sync adds observed federal dates for fixed holidays on a weekend, including July 3, 2026 and December 31, 2027. The v3 fallback keeps its supplied dates. Old US Nager cache entries refresh on the next sync and still serve as offline fallback if the download fails. [Upstream issue](https://github.com/nager/Nager.Date/issues/1130) · [US federal holiday schedules](https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/)
- Added 40 country and region options plus **Holiday Data Source** in extension preferences. **Automatic** picks Nager where available and OpenWorkdays for India, Israel, Pakistan, Taiwan, and Thailand. Users can choose either source explicitly where supported. Both public sources work without a key or account. The Calendar, Today, and Widget entry points use the selected source. Automatic network sync remains opt-in, and View Calendar can sync on demand.
- Nager and OpenWorkdays caches stay separate by country and year. OpenWorkdays is checked for country, year, scope, and valid dates. Its estimated dates are labeled. Iran retains its bundled annual data and stays offline. The UK data from OpenWorkdays covers England and Wales. [Nager API](https://nagerholidays.com/api) · [OpenWorkdays API](https://openworkdays.com/api/)

## Verification and coverage limits

- All 23 tests passed, including Saturday and Sunday observed dates, the year boundary, US cache refresh and offline fallback, all 40 online selections, separate source caches, and OpenWorkdays estimated-date handling. The regression suite is `tests/holiday-cache.test.mjs` on local `develop`.
- `npm run lint`, `npm run build`, and `git diff --check` passed on the Windows release checkout. The settings dropdowns were not exercised manually inside the Raycast UI.
- Live samples returned 2026 data for every added country or region from at least one source. These checks verify response availability and shape. Nager v4 returned the nominal Boxing Day date for the UK and showed several observed-date differences versus its v3 Egypt data. GOV.UK lists Monday, December 28, 2026 as the Boxing Day substitute. Selecting OpenWorkdays provides that England-and-Wales result. [GOV.UK bank holidays](https://www.gov.uk/bank-holidays)
- OpenWorkdays' current dataset is 2024–2030. Downloads outside its range can fail, with cached or built-in data used when available.

## Next steps

1. Switch this checkout to `release` for Store publication. Check the directory itself for `.agents`, test files, `dist`, and ignored logs. A Windows Raycast log, `stream-20261229-162721204.log`, was present during this handoff. Archive it outside the checkout before republishing.
2. On Windows, run `npm run publish` from the cleaned release checkout using the GitHub account that owns the existing PR. Open the link printed by the CLI and confirm it is PR #35988.
3. In **Files changed**, confirm the observed-date repair, OpenWorkdays choice, and expanded countries are present. Verify the Screencast captures are still attached, then press **Ready for review**.
4. Keep internal roadmap and tests on `develop`. The [roadmap](alpha-roadmap.md) tracks System Region and primary calendar defaults, Hebrew/Chinese/Indian calendar options, offline `.ics` import, and local day memos.
