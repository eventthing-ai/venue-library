# Status coverage · 2026-12-09 (public-layer definition · 12-10 recheck + BJ070)

**In one line: of the 3,549 China venues, 594 (17%) can be tied to a status source; the remaining 2,951 are marked unverified and are not counted as open.** (In the public file, 421 venues = 11.9% carry a `source_url`.)

## 1. Venues (venues.public.csv, 3,549 rows)

| status | status_source | Rows | What it means |
|---|---|---:|---|
| open | derived_from_hotels_asia | 441 | Back-filled through `venue_id_ref` from the hotel master table, whose evidence is the brand's live booking page |
| open | third_party_listing | 102 | Third-party listing pages (links withheld under policy; evidence kept internally) |
| open | official_site | 16 | The venue's own current website |
| open | public_2026_activity | 35 | Added in v1.0.2: a 2026 public activity page as evidence |
| closed | retired_list | 2 | Verified as closed |
| closed | public_2026_activity | 2 | Added in v1.0.2: 2026 public closure reports |
| unknown | not_verified | 2,918 | Not verified |
| unknown | no_source_link | 33 | Previously marked open but with no link at all — downgraded |
| **Total** | | **3,549** | open 594 / closed 4 / unknown 2,951 |

输入 40 open + 2 closed；5 家自有案例默认不计（SH073 / SH122 / SH154 / SH164 / CD025）；2026-12-10 联网闸全 40 行 PASS；SH065／SZ016 两行 12-10 重核补入；BJ070 以中国日报 2026-09-14／中国经济网 2026-09-13 公开报道补入（正文点名中国国际展览中心（静安庄馆），2026-11-05～08 举办）；实际写入 35 + 2 = 37 行。本件为 12-10 重核版（zip 名带 -recheck），批次号仍 v1.0.2-public-20261209；冻结现包不覆盖。

## 2. Hotels (hotels.public.csv, 3,038 rows = 4–5 star)

- `status=open`, `status_source=official_site_listed`, `status_asof=2026-10-26`;
- The evidence is the brand's live booking page (Marriott / Hilton / Accor / Wyndham / Shangri-La / IHG); **not verified on site**;
- The 1,246 three-star records (Wyndham 697 + Hilton Garden Inn 549) stay internal as a denominator and are not published.

## 3. Three rules

1. **unknown = unverified** and is never counted as open; README and copy use "status where we hold a source".
2. We never claim "all open", and never turn unknown into open.
2b. **The 102 `third_party_listing` rows carry no link in the public file** (commercial sources are withheld as a class); the evidence stays internal, and the README states this so readers do not see an "open" row without support.
3. Every open row carries `status_source`; there are only five source types: `derived_from_hotels_asia / third_party_listing / official_site / official_site_listed / public_2026_activity` (the last added in v1.0.2: a 2026 public activity or closure page as evidence).

## 4. Re-verification plan (summary)

- The 2,951 unverified rows = `not_verified` 2,918 + `no_source_link` 33; the table below covers the **not_verified 2,918** (the other 33 are not listed).
- Priority: the top 12 cities (Shanghai 402 / Shenzhen 282 / Guangzhou 249 / Beijing 241 / Chengdu 139 / Wuhan 130 / Nanjing 117 / Hangzhou 109 / Suzhou 96 / Changsha 93 / Chongqing 92 / Xi'an 90);
- Two cities per week, completed within November; coverage is recalculated and this file updated after each batch.

—— EVENTTHING
