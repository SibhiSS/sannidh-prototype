import assert from 'node:assert/strict'
import test from 'node:test'
import { cleanPhone, toCsv } from './format.ts'

test('cleanPhone accepts Indian mobiles only', () => {
  assert.equal(cleanPhone('+91 98765 43210'), '9876543210')
  assert.equal(cleanPhone('098765-43210'), '9876543210')
  assert.equal(cleanPhone('9187654321'), '9187654321') // starts with 91 but is already 10 digits
  assert.equal(cleanPhone('12345'), '')
  assert.equal(cleanPhone('5876543210'), '')
})

test('toCsv quotes cells and defuses formulas', () => {
  assert.equal(toCsv([]), '')
  assert.equal(toCsv([{ a: 'x "y", z', b: '=HYPERLINK("evil")' }]), '"a","b"\r\n"x ""y"", z","\'=HYPERLINK(""evil"")"')
  assert.equal(toCsv([{ a: { k: 1 }, b: null }]), '"a","b"\r\n"{""k"":1}",""')
})
