const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { cases, compare } = require('./docs/check.js');

test('fixtures match the source files and broken examples fail', () => {
  assert.deepEqual(cases.map(c => c.id), ['identifiers', 'lines', 'empty', 'quotes', 'unicode']);
  const pack = JSON.parse(fs.readFileSync(path.join(__dirname, 'docs', 'cases.json'), 'utf8'));
  assert.equal(pack.format_version, 1);
  assert.deepEqual(pack.cases, cases);
  for (const c of cases) {
    const file = ext => fs.readFileSync(path.join(__dirname, 'cases', c.id + ext), 'utf8').replace(/\r\n/g, '\n');
    assert.equal(c.csv, file('.csv'));
    assert.deepEqual(c.expected, JSON.parse(file('.json')));
    assert.equal(compare(c, JSON.stringify(c.expected)).ok, true);
    assert.equal(compare(c, JSON.stringify(c.broken)).ok, false);
    assert.equal(compare(c, '\uFEFF' + JSON.stringify(c.expected)).ok, true);
  }
});

test('checks shape, keys, order and types', () => {
  const c = cases[0];
  for (const value of [null, {}, [], [null], [[]], [42], [{}],
    [{ id: c.expected[0].id, sku: 42 }],
    [{ id: c.expected[0].id, sku: ['000042'] }],
    [{ id: c.expected[0].id, sku: '000042', extra: '' }],
    [...c.expected, ...c.expected]]) {
    assert.equal(compare(c, JSON.stringify(value)).ok, false);
  }
  assert.equal(compare(c, '[{"sku":"000042","id":"123456789012345678"}]').ok, true);
});

test('rejects duplicate keys including escaped aliases', () => {
  const c = cases[0];
  const duplicate = '[{"id":"x","\\u0069d":"123456789012345678","sku":"000042"}]';
  assert.match(compare(c, duplicate).message, /duplicate/i);
  assert.equal(compare(c, duplicate).ok, false);
  assert.equal(compare(cases[3], JSON.stringify(cases[3].expected)).ok, true);
});

test('bounds input and handles invalid JSON', () => {
  const c = cases[4];
  const valid = JSON.stringify(c.expected);
  assert.equal(compare(c, valid).ok, true);
  assert.equal(compare(c, valid.padEnd(8192)).ok, true);
  assert.equal(compare(c, valid.padEnd(8193)).ok, false);
  for (const text of ['', '  ', '{', '[', 'not json', null]) {
    assert.equal(compare(c, text).ok, false);
  }
});

test('keeps rows in order and handles potentially misleading output', () => {
  const sample = cases[2];
  const reversed = [...sample.expected].reverse();
  assert.equal(compare(sample, JSON.stringify(reversed)).ok, false);
  for (const quantity of [0, null, false, {}, [], '0']) {
    const changed = [sample.expected[0], {...sample.expected[1], quantity}];
    assert.equal(compare(sample, JSON.stringify(changed)).ok, false);
  }
  const raw = '<b>example</b>' + 'x'.repeat(4000);
  const out = compare(cases[0], JSON.stringify([{...cases[0].expected[0], sku: raw}]));
  assert.equal(out.ok, false);
  assert.ok(out.message.length < 170);
  assert.equal(compare(cases[0], '['.repeat(3000) + ']'.repeat(3000)).ok, false);
  assert.equal(compare(cases[0], '[{"id":123456789012345678,"sku":"000042"}]').ok, false);
  assert.equal(compare(cases[0], '[{"id":"123456789012345678","sku":"000042","__proto__":{}}]').ok, false);
});
