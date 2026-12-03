import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import test from 'node:test'
import { BOOKABLE, COMING_SOON, GROCERY_CUTOFF, GROCERY_ITEMS, PRICES, REPAIR_TYPES, SERVICES, VEHICLES } from './config.ts'
import { TA, translate } from './i18n.ts'

const missing = (strings) => [...new Set(strings)].filter((s) => !TA[s])

test('every service, price list and time in config has Tamil', () => {
  const strings = [
    ...SERVICES.flatMap((s) => [s.name, ...('eta' in s ? [s.eta] : [])]),
    ...REPAIR_TYPES.flatMap((r) => [r.name, ...r.issues]),
    ...GROCERY_ITEMS.flatMap((i) => [i.name, i.unit, i.category]),
    GROCERY_CUTOFF,
    ...Object.values(PRICES).flatMap((c) => c.map((x) => x.label)),
    ...BOOKABLE.flatMap((b) => [b.name, b.intro, ...b.options.flatMap((o) => [o.name, ...o.packs.flatMap((p) => [p.name, p.time, ...p.includes])])]),
    ...VEHICLES.flatMap((v) => [v.key, v.note]),
    ...COMING_SOON.flatMap((g) => [g.group, ...g.items.map((i) => i.name)]),
  ]
  assert.deepEqual(missing(strings), [])
})

test("every t('…') on a resident screen has Tamil", () => {
  const files = ['app', 'components'].flatMap((dir) => readdirSync(dir, { recursive: true }).map((f) => `${dir}/${f}`)).filter((f) => f.endsWith('.tsx'))
  const used = files.flatMap((f) => [...readFileSync(f, 'utf8').matchAll(/\bt\(\s*'((?:[^'\\]|\\.)*)'/g)].map((m) => m[1]))
  assert.ok(used.length > 80, `only found ${used.length}`)
  assert.deepEqual(missing(used), [])
})

test('translate fills values and composed strings, and leaves English alone', () => {
  assert.equal(translate('en', 'From {p}', { p: '₹40' }), 'From ₹40')
  assert.equal(translate('ta', 'From {p}', { p: '₹40' }), '₹40 முதல்')
  assert.equal(translate('ta', 'Milk × 2'), 'பால் × 2')
  assert.equal(translate('ta', 'Milk (500 ml)'), 'பால் (500 மி.லி)')
  assert.equal(translate('ta', 'Sat 5 Dec, 8–10 AM'), 'சனி 5 டிச, காலை 8–10')
  assert.equal(translate('ta', 'Call my son (after 6)'), 'Call my son (after 6)')
})
