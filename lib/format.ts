// Pure helpers, kept import-free so `node --test` can load them directly.

/** Indian mobile number as 10 digits, or '' if it is not one. */
export function cleanPhone(raw: string) {
  let d = raw.replace(/\D/g, '')
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2)
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1)
  return /^[6-9]\d{9}$/.test(d) ? d : ''
}

/** CSV text. Cells that a spreadsheet would run as a formula get a leading apostrophe. */
export function toCsv(rows: Record<string, unknown>[]) {
  if (!rows.length) return ''
  const keys = Object.keys(rows[0])
  const cell = (v: unknown) => {
    let s = v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v)
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`
    return `"${s.replace(/"/g, '""')}"`
  }
  return [keys.map(cell), ...rows.map((r) => keys.map((k) => cell(r[k])))].map((r) => r.join(',')).join('\r\n')
}
