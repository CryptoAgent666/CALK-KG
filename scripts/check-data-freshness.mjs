#!/usr/bin/env node
/**
 * Гард плашки «Данные актуальны на …»: месяц в src/data/dataFreshness.ts не должен
 * расходиться с реестром src/data/regulatory-constants.canonical.json.
 *
 * Зачем. DATA_VERIFIED двигается руками, реестр — вместе со сверкой. На 21.12.2026
 * плашка газа показывала «август» при ежемесячных сверках по декабрь, алиментов —
 * «август» при сверке ст.86 СК 20.10, пособий — «август» при повышении ГМД 28.09.
 * Обратная ошибка хуже: плашка, обещающая сверку, которой в реестре нет.
 *
 * Правило (то же, что в шапке dataFreshness.ts). Подтверждающая сверка — запись:
 *   • status = current;
 *   • verify_confidence = high | medium;
 *   • verify_method ≠ tier2-uncertain-burndown (это «подтвердить не удалось»);
 *   • месяц её verified_date назван в verify_note / fix_note / official_checked
 *     (YYYY-MM… или ДД.ММ.ГГГГ) — голая дата без записи считается переаннотацией.
 *
 * Ошибки (код 1):
 *   1. плашка СТАРШЕ последней подтверждающей сверки — отстаёт;
 *   2. плашка НОВЕЕ любой даты живых записей калькулятора (verified_date и
 *      last_updated) — обещает сверку, которой нет;
 *   3. месяц плашки в будущем;
 *   4. страница зовёт formatVerifiedMonth с ключом, которого нет в DATA_VERIFIED
 *      (тогда плашка молча показывает текущий месяц — та самая старая ошибка);
 *   5. ключ DATA_VERIFIED не сопоставлен ни с одним калькулятором реестра.
 * Калькуляторы без единой подтверждающей сверки (швейный, свадьба, жильё,
 * паспорта) не блокируются: дата у них ставится руками, гард лишь проверяет,
 * что она не новее реестра.
 *
 * Запуск: node scripts/check-data-freshness.mjs
 */
import { readFileSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const FRESHNESS = join(root, 'src/data/dataFreshness.ts')
const LEDGER = join(root, 'src/data/regulatory-constants.canonical.json')
const PAGES = join(root, 'src/pages')

// Ключи плашки, которые относятся к ЧАСТИ калькулятора. Их записи не считаются
// у «родителя» (alimony), иначе сверка ст.86 СК подняла бы дату справки о
// зарплатах, которую в октябре никто не проверял.
const SUBSETS = {
  'alimony-salaries': { calculator: 'alimony-calculator', keys: ['alimony_regional_avg_salary'] },
}

// ---------------------------------------------------------------------------
// DATA_VERIFIED из TS без сборки: блок объекта, строки вида  key: 'YYYY-MM',
const src = readFileSync(FRESHNESS, 'utf8')
const block = src.match(/DATA_VERIFIED[^=]*=\s*\{([\s\S]*?)\n\};/)
if (!block) {
  console.log('✗ не нашёл объект DATA_VERIFIED в src/data/dataFreshness.ts')
  process.exit(1)
}
const labels = {}
for (const m of block[1].matchAll(/^\s*(?:'([^']+)'|([A-Za-z_][\w]*))\s*:\s*'([^']*)'/gm)) {
  labels[m[1] ?? m[2]] = m[3]
}

const ledger = JSON.parse(readFileSync(LEDGER, 'utf8'))
const items = ledger.constants
const calculators = new Set(items.map((c) => c.calculator))

const month = (d) => (typeof d === 'string' && /^\d{4}-\d{2}/.test(d) ? d.slice(0, 7) : null)
const today = new Date()
const thisMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`

const namesMonth = (c) => {
  const m = month(c.verified_date)
  if (!m) return false
  const [y, mm] = m.split('-')
  const text = [c.verify_note, c.fix_note, c.official_checked].filter(Boolean).join(' ')
  return text.includes(m) || new RegExp(`\\b\\d{1,2}\\.${mm}\\.${y}\\b`).test(text)
}
const confirms = (c) =>
  c.status === 'current' &&
  (c.verify_confidence === 'high' || c.verify_confidence === 'medium') &&
  c.verify_method !== 'tier2-uncertain-burndown' &&
  namesMonth(c)

const subsetKeys = (calc) =>
  new Set(Object.values(SUBSETS).filter((s) => s.calculator === calc).flatMap((s) => s.keys))

function recordsFor(route) {
  if (SUBSETS[route]) {
    const { calculator, keys } = SUBSETS[route]
    return items.filter((c) => c.calculator === calculator && keys.includes(c.key))
  }
  const calc = calculators.has(`${route}-calculator`) ? `${route}-calculator` : calculators.has(route) ? route : null
  if (!calc) return null
  const skip = subsetKeys(calc)
  return items.filter((c) => c.calculator === calc && !skip.has(c.key))
}

// ---------------------------------------------------------------------------
let errors = 0
const fail = (msg) => { errors++; console.log(`✗ ${msg}`) }
const manual = []
const rows = []

for (const [route, label] of Object.entries(labels)) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(label)) { fail(`${route}: «${label}» — нужен формат YYYY-MM`); continue }
  if (label > thisMonth) fail(`${route}: ${label} — месяц в будущем`)

  const recs = recordsFor(route)
  if (!recs) { fail(`${route}: в реестре нет калькулятора «${route}-calculator» / «${route}» — добавь в SUBSETS или поправь ключ`); continue }

  const live = recs.filter((c) => c.status !== 'removed')
  const best = live.filter(confirms).sort((a, b) => (a.verified_date < b.verified_date ? 1 : -1))[0]
  const evidence = best ? month(best.verified_date) : null
  const ceiling = live.flatMap((c) => [month(c.verified_date), month(c.last_updated)]).filter(Boolean).sort().pop() ?? null

  if (evidence && label < evidence) {
    fail(`${route}: плашка ${label}, а последняя подтверждающая сверка — ${best.verified_date} (${best.key}). Подними строку в src/data/dataFreshness.ts`)
  }
  if (ceiling && label > ceiling) {
    fail(`${route}: плашка ${label} новее любой даты в реестре (максимум ${ceiling}) — обещает сверку, которой нет`)
  }
  if (!evidence) manual.push(route)
  rows.push(`  ${route.padEnd(17)} ${label}   сверка ${evidence ?? '—      '}   потолок ${ceiling ?? '—'}`)
}

// Страницы с плашкой, у которых нет строки в DATA_VERIFIED.
const used = new Set()
for (const f of readdirSync(PAGES).filter((n) => /\.tsx?$/.test(n))) {
  const text = readFileSync(join(PAGES, f), 'utf8')
  for (const m of text.matchAll(/formatVerifiedMonth\(\s*[^,]+,\s*'([^']+)'\s*\)/g)) {
    used.add(m[1])
    if (!(m[1] in labels)) fail(`src/pages/${f}: formatVerifiedMonth(…, '${m[1]}') — ключа нет в DATA_VERIFIED, плашка покажет текущий месяц`)
  }
}
const unused = Object.keys(labels).filter((k) => !used.has(k))

console.log('плашка «Данные актуальны на …» vs реестр:')
console.log(rows.join('\n'))
if (manual.length) console.log(`ℹ без подтверждающих сверок, дата ставится руками: ${manual.join(', ')}`)
if (unused.length) console.log(`⚠ ключи DATA_VERIFIED, которые ни одна страница не использует: ${unused.join(', ')}`)

if (errors) {
  console.log(`\n✗ плашка расходится с реестром: ${errors}`)
  process.exit(1)
}
console.log(`\n✓ плашка согласована с реестром: ${Object.keys(labels).length} ключей`)
