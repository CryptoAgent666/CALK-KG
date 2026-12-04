# CALK-KG (calk.kg) — project context

Kyrgyzstan tax/finance/utility calculator site. **Vite 5 + React 18 + TypeScript**, **bilingual
Russian (ru) / Kyrgyz (ky)**, **35 calculators**. Currency **сом (KGS)**. Git:
`github.com/CryptoAgent666/CALK-KG`. Build: `npm run build` (`vite build` → `vite build --ssr src/entry-server.tsx`
→ `generate-static-html.js` (real React render of every route into the static HTML) → `generate-sitemap.js`);
publish `dist/`. Render code must not touch `window`/`document` outside effects (SSR runs in Node).

## Regulatory constants (taxes, soc fund, pensions, benefits, fines, duties, utility tariffs…)

The site hard-codes hundreds of government-set values. They are inventoried + freshness-monitored.
**READ `CONSTANTS-PILOT-2026-06.md` before touching any constant.**

- **Inventory / ledger:** `src/data/regulatory-constants.canonical.json` — **428 constants** (281
  gov-regulated; **all 35/35 calculators covered**, incl. a 2026-06-17 completeness pass that added
  per-city utility tariffs + customs/tax table rows). ⚠️ An **audit ledger — NOT imported by the
  site.** Apply fixes to the live files, then reconcile the ledger.
- **THREE surfaces, one DEAD:**
  - **COMPUTE (authoritative):** `src/pages/*CalculatorPage.tsx` + `src/data/*.ts` (`sickLeaveData.ts`,
    `trafficFines.ts`, `scholarshipData.ts`, `constructionData.ts`, …). The real calculator math — fix here first.
  - **PROSE:** `src/i18n/translations-ru.ts` (active RU) + `src/i18n/translations-ky.ts` (active KY).
    Flat `"key": "value"`. Update **both languages** for any displayed value.
  - ⚠️ **`src/i18n/translations.ts`** (nested `{ru:{…},ky:{…}}`, ~13.8k keys) is **not imported at runtime**
    (the app uses only `translations-ru.ts` + `translations-ky.ts`), so don't edit it for **runtime prose**.
    BUT it is **NOT fully dead**: `scripts/generate-static-html.js` reads it for the static `<head>` **SEO meta**
    (`*_calc_title` / `*_calc_description`) and `scripts/check-translation-keys.js` treats it as the **key master**.
    So when a meta description / supported-city set changes, also update the matching `*_calc_description` here
    (both `ru:` and `ky:` blocks), and add any brand-new `t()` keys, or the static meta goes stale and the
    key-checker flags them. (Since 2026-09-28 the static body is a real SSR render from the active files; translations.ts feeds only `<head>` meta
    and FAQPage schema — FAQ items not visible on the page are dropped automatically.)

### State as of 2026-06-17 (pilot run from DATA_HUB)
- **428 constants** = **109 current · 9 stale (deferred) · 102 uncertain · 208 unverified**. 220 gov
  web-verified vs official 2026 KG sources; the 61 completeness-pass adds (per-city tariffs etc.) are
  unverified → Tier-2/calendar.
- **25 fixes APPLIED** to the working tree (COMPUTE + RU/KY prose), **NOT deployed**. Incl. **deposit
  guarantee 200k→1M сом**, **МЗП 2 500→3 280**, **pension base 3 000→3 170**, **family benefit
  1 200→1 500 + ГМД 1 700→1 500**, **7 electricity tariffs** (01.05.2026 grid), **gas commercial
  28→24.25**, **heating 1 950→1 560**, patent limit 10→30 млн, single-tax 12→8 млн, phone fine
  1 500→3 000, mortgage/alimony/housing/water prose.
- ⚠️ **Superseded later (re-verified by primary sources; ledger is authoritative):** heating stays
  **1 950** сом/Гкал (приказ №105 / №42, 17.08.2026), NOT 1 560; «үй-бүлөгө көмөк» stays **1 200**/child
  (1 500 is the ГМД threshold, 27.07.2026); traffic-fine статьи were re-checked verbatim in 07.2026 —
  only 7 items flagged in `trafficFines.ts` remain. **2026-10-20:** fines re-verified verbatim vs КоП ред. 09.10.2026
  (cbd.minjust GetEdition 60031): опьянение (алкоголь И наркотики) ст.193 ч.1 = **80 000** + 2 года, отказ = 100 000 + 3 года,
  оставление ДТП ст.192 ч.4 = **20 000** + 6 мес.; скидка 70% размечена по списку исключений ст.563 ч.5, не по «лишению прав».
  The June press figure «30 000» (rg.ru/economist.kg) was never in the law.
- **2026-11-03 heating:** only the ≤80 м² tariff (1950) is national (приказ №105); above-norm and hot water are per supplier. Bishkek has a
  supplier selector: Бишкектеплосеть 5998,17 / 141,89 / 681,08, Бишкектеплоэнерго 7514,2 / 102,7 / 492,8 (mayor's page only). Osh's own rates are
  unverified: it shows Бишкектеплосеть rates with an on-page caveat.
- **2026-11-09 patent:** rates are per territory, not per oblast — `src/data/patentRates.ts` (57 cities/districts × 8 ИТД
  activities, column «Сумма налога» of the GNS tables №512 от 12.09.2025; several numbers = zones inside a district, the page
  shows a range and computes on the upper one). Source: sti.gov.kg API `Documents/get-documents-by-theme-id` (base64 PDFs per
  oblast); old sti.gov.kg `/section/0/*` pages are dead SPA routes. The «Базовая сумма» column is NOT the rate (July 2026 mistake).
- **2026-12-04 growth pass** (report: claude.ai doc «calk.kg — разбор трафика и дохода, декабрь 2026»):
  14 of 40 calculators had never been crawled by Google. Fixed robots.txt (`Disallow: /assets/` blocked
  all CSS/JS), breadcrumb JSON-LD `@id` (GSC error on every page), schema URLs now end with `/` like
  canonical. «Что посчитать дальше» (`components/NextSteps.tsx` + `data/nextSteps.ts`) + one manual AdSense
  unit «KG-adapt» 5328089355 (`InContentAd.tsx`, web only) under results on 15 calculators; loan/auto-loan
  link to zanimaem.kg with UTM. Removed calculators → `data/removedRoutes.json` (Navigate in App.tsx +
  meta-refresh stubs from generate-static-html; crop-yield is noindex). Deposit banks = verified
  `data/depositOffers.ts` (old table had invented «ФКУР»/«Экономбанк»). IndexNow runs at the end of
  deploy-site.sh. DATA_HUB: weekly Telegram report `calk_kg_weekly_report.py` (Sun 19:20 UTC, includes
  «calculators without impressions») and `calk_kg_market_watch.py` (Mon 03:30 UTC: gas API, Kyrgyzaltyn
  gold, Kaktus fuel vs the site).
  ⚠️ Never write the literal object-route pattern (path + colon + quoted string) in App.tsx comments:
  the static/sitemap generators regex it into a page (a «/…/» URL leaked into the sitemap this way).
- **Hosting move prepared, not switched (2026-12-04):** calc-web on DATA_HUB serves
  `/opt/data_hub/calc-web/sites/calk.kg/` (fill with `scripts/deploy-datahub.sh`); datahub-caddy has a
  `https://calk.kg {` block with `tls internal`. To switch: owner adds calk.kg to Cloudflare, gives the API
  token access to the zone, changes NS at the .kg registrar (current NS das/dap.calk.kg; TXT google-site-
  verification + yandex-verification must be copied). Then: CF origin cert instead of `tls internal`, SSL
  Full (strict), CF_ZONE_KG for purge, deploy-datahub.sh becomes the main deploy.
- ⚠️ **Deferred (structural, NOT applied):** sick-leave bracket logic (3–5 yr must be 60% not 80%;
  5–8 yr 80% not 100%; first 10 working days; cap 10 000/mo), scholarship semantics (academic 800/mo,
  president 60 000 one-time — RESOLVED 2026-11-03: calculator rebuilt on ПП №261 ред. 02.08.2024, invented rates/coefficients removed; Указ №348 raises amounts from 01.09.2027, sums pending), ~19 traffic-fine **статья** relabels, gas/electricity narrative prose
  (dependent worked-example arithmetic), alimony minimum-floor implementation.
- Monitored by DATA_HUB: Tier-1 weekly (`calk-kg-monitor-config.json`, 281 gov / 56 pages, gov-only
  `*.gov.kg` whitelist) + Tier-2 quarterly. Dashboard «Полный пилот». Loop: alert → fix here
  (COMPUTE then RU+KY) → `npm run build` → deploy.

## Key KG context (2026)
- **Подоходный налог 10%** standard / **5%** for ПВТ (High-Tech Park) residents. Стандартные вычеты
  (НК ст.194, verified verbatim 2026-07-27): персональный **6,5 РП = 650 сом/мес**, на иждивенца
  **1 РП = 100 сом/мес** (1 расчётный показатель = 100 сом). «НМД 14 970» — в НК такого числа нет. Соцфонд **10%** employee (8% ПФ + 2% ГНПФ). Employer: **17,25%** (ПФ 15 + ФОМС 2 + ФОТ 0,25 —
  ст.2) либо **2,25%** (ПФ 1 + ФОМС 1 + ФОТ 0,25 — ст.2-2, с 01.08.2024). Сниженная ставка НЕ
  применяется (ст.2-2 ч.3) к бюджетным организациям, недропользователям, энерго/тепло/газоснабжению,
  производству/импорту алкоголя, табака и ГСМ, сотовой связи, интернет-провайдерам, банкам и
  фин-кредитным учреждениям. «27,25%» — это СОВОКУПНАЯ нагрузка (17,25 работодатель + 10 работник),
  а не ставка работодателя. Пределы базы (ст.13): не менее 60% СМЗ (ст.2) / 100% СМЗ (ст.2-2),
  совокупно не более 20×СМЗ за предыдущий год (СМЗ-2026 = 36 047 сом). Verified verbatim 2026-07-27.
- **МЗП (min wage) 3 280 сом** from 2026. Patent / single-tax (единый налог) are special regimes.
  Единый налог: **NO revenue cap** (ст.418 ч.5/6 НК repealed by Закон №185 от 31.07.2025; ограничения
  по виду деятельности — ст.419). Trade rates by turnover: **≤50 млн 0,5% flat** (нал+безнал),
  **>50 млн 4% нал / 2% безнал** (ст.423 ч.1); **ИП 0% ≤15 млн** (ст.423 ч.8). НК has **no numeric
  VAT-registration threshold** (ст.255 — по признаку общего режима). Verified verbatim 2026-07-20.
- Taxi aggregator income tax **1%** (ст.197 ч.3 НК, подоходный через агрегатор; до 31.12.2027,
  потом 2% 2028–29, 5% с 2030). Electric vehicles: 0% duty only **within the EEC quota** (ЕЭК №111, in
  force 22.01.2026, valid to 31.12.2026; quota 15 000 → 25 000 from 17.08.2026). **Quota exhausted 29.09.2026**
  (GTS counter on customs.kg: 25 000 / 25 000 / 0) → site computes **15%** via `EV_DUTY_FREE_QUOTA_LEFT=false`
  in `CustomsCalculatorPage.tsx`; flip back if EEC grants more quota. Deposit guarantee **1 000 000 сом** (НБКР).

## ⚠️ Working tree
The repo had ~150 **pre-existing uncommitted files** (a prior 2026-03 update, not from the pilot) +
this pilot's ~10. Triage/commit separately. Backups from the pilot: `*.bak-kgpilot`.
