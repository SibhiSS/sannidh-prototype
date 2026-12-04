import assert from 'node:assert/strict'
import test from 'node:test'
import { GROCERY_ITEMS, RATES, applyRates, builtInRate } from './config.ts'

test('every rate has its own id', () => {
  assert.equal(new Set(RATES.map((r) => r.id)).size, RATES.length)
})

test('saved rates apply, and missing or bad ones fall back to the built-in price', () => {
  const tomato = GROCERY_ITEMS.find((i) => i.id === 'tomato')
  const built = builtInRate('grocery:tomato')
  applyRates({ 'grocery:tomato': 55 })
  assert.equal(tomato.price, 55)
  applyRates({ 'grocery:tomato': -3 })
  assert.equal(tomato.price, built)
  applyRates({})
  assert.equal(tomato.price, built)
})
