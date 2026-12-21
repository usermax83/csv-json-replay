'use strict';

const ReplayChecks = (() => {
  const cases = [
    {
      id: 'identifiers', title: 'IDs and leading zeros',
      csv: "id,sku\n123456789012345678,000042\n",
      expected: [{"id":"123456789012345678","sku":"000042"}],
      broken: [{"id":"123456789012345678","sku":42}],
      hint: 'Keep long IDs and leading zeros as text.'
    },
    {
      id: 'lines', title: 'Line breaks',
      csv: "id,note\nA1,\"First line\nSecond line\"\n",
      expected: [{"id":"A1","note":"First line\nSecond line"}],
      broken: [{"id":"A1","note":"First line"},{"id":"","note":"Second line"}],
      hint: 'A quoted line break belongs inside one field.'
    },
    {
      id: 'empty', title: 'Blank vs. zero',
      csv: "id,quantity,note\nA,0,\nB,,pending\n",
      expected: [{"id":"A","quantity":"0","note":""},{"id":"B","quantity":"","note":"pending"}],
      broken: [{"id":"A","quantity":"0","note":""},{"id":"B","quantity":"0","note":"pending"}],
      hint: 'A blank field and zero have different values.'
    },
    {
      id: 'quotes', title: 'Commas and quotes',
      csv: "item,note\n\"Tea, green\",\"Label says \"\"fresh\"\"\"\n",
      expected: [{"item":"Tea, green","note":"Label says \"fresh\""}],
      broken: [{"item":"Tea, green","note":"Label says fresh"}],
      hint: 'Quoted commas and doubled quotes are part of the field.'
    },
    {
      id: 'unicode', title: 'Unicode',
      csv: "name,note\nשלום,مرحبا\n東京,Καλημέρα\n",
      expected: [{"name":"שלום","note":"مرحبا"},{"name":"東京","note":"Καλημέρα"}],
      broken: [{"name":"שלום","note":"مرحبا"},{"name":"東京","note":"Greek"}],
      hint: 'Preserve Unicode text in every script.'
    }
  ];

  function describe(value) {
    if (typeof value === 'string') {
      return JSON.stringify(value.length > 80 ? value.slice(0, 80) + '…' : value);
    }
    if (value === null) return 'null';
    if (Array.isArray(value)) return 'an array';
    if (typeof value === 'object') return 'an object';
    if (typeof value === 'number' && Math.abs(value) > Number.MAX_SAFE_INTEGER) {
      return 'a number outside the safe integer range';
    }
    return String(value);
  }

  function compare(testCase, sourceText) {
    const fail = message => ({ ok: false, message });
    if (typeof sourceText !== 'string') return fail('Paste a JSON array first.');
    if (sourceText.length > 8192) return fail('This sample checker accepts up to 8,192 UTF-16 code units.');
    if (!sourceText.trim()) return fail('Paste a JSON array first.');
    const text = sourceText.replace(/^\uFEFF/, '');
    let actual;
    try { actual = JSON.parse(text); } catch { return fail('Invalid JSON. Check quotes, commas and brackets.'); }
    if (!Array.isArray(actual)) return fail('Expected an array of records.');
    const expected = testCase.expected;
    const count = expected.length === 1 ? '1 row' : expected.length + ' rows';
    if (actual.length !== expected.length) return fail(`Expected ${count}, got ${actual.length}.`);
    let fields = 0;
    for (let i = 0; i < expected.length; i++) {
      const row = actual[i], want = expected[i];
      if (row === null || typeof row !== 'object' || Array.isArray(row)) return fail(`Row ${i + 1} must be an object.`);
      const keys = Object.keys(want);
      const actualKeys = Object.keys(row);
      const missing = keys.find(key => !Object.prototype.hasOwnProperty.call(row, key));
      if (missing !== undefined) return fail(`Row ${i + 1} is missing ${missing}.`);
      if (actualKeys.length !== keys.length) return fail(`Row ${i + 1} has unexpected fields.`);
      for (const key of keys) {
        fields++;
        if (row[key] !== want[key]) {
          return fail(`Row ${i + 1}, field “${key}” expected ${describe(want[key])}, got ${describe(row[key])}.`);
        }
      }
    }
    // JSON.parse discards duplicate keys. Count property separators outside strings.
    let quoted = false, escaped = false, colons = 0;
    for (const ch of text) {
      if (quoted) {
        if (escaped) escaped = false;
        else if (ch === '\\') escaped = true;
        else if (ch === '"') quoted = false;
      } else if (ch === '"') quoted = true;
      else if (ch === ':') colons++;
    }
    if (colons !== fields) return fail('Duplicate JSON keys are not allowed.');
    return { ok: true, message: `Exact match. Checked ${count} and ${fields} values.` };
  }

  return { cases, compare };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = ReplayChecks;
