const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {checkNavigation} = require('../scripts/check-navigation-compatibility.cjs');

test('explicit page retirements preserve checks for other pages and anchors', t => {
  const site = fs.mkdtempSync(path.join(os.tmpdir(), 'navigation-compatibility-'));
  t.after(() => fs.rmSync(site, {recursive: true, force: true}));
  fs.mkdirSync(path.join(site, 'documentation'));
  fs.writeFileSync(path.join(site, 'documentation/index.html'), '<a id="kept"></a>');
  const baseline = {pages: [
    {path: '/removed/', ids: ['old']},
    {path: '/documentation/', ids: ['kept', 'missing']},
    {path: '/required/', ids: []}
  ]};
  const retirements = [{path: '/removed/', reason: 'Intentional course removal.'}];
  assert.equal(checkNavigation(baseline, site).errors.length, 3);
  const result = checkNavigation(baseline, site, retirements);
  assert.deepEqual(result.errors, [
    'Existing anchor missing: /documentation/#missing',
    'Existing public page missing: /required/'
  ]);
  assert.equal(result.pages, 2);
  assert.equal(result.retired, 1);
  fs.appendFileSync(path.join(site, 'documentation/index.html'), '<a id="missing"></a>');
  fs.mkdirSync(path.join(site, 'required'));
  fs.writeFileSync(path.join(site, 'required/index.html'), '<h1>Required page</h1>');
  assert.deepEqual(checkNavigation(baseline, site, retirements).errors, []);
  assert.throws(() => checkNavigation(baseline, site, [{path: '/unknown/', reason: 'Removal'}]), /exact baseline page/);
  assert.throws(() => checkNavigation(baseline, site, [{path: '/removed/', reason: ''}]), /reason/);
  assert.throws(() => checkNavigation(baseline, site, [...retirements, ...retirements]), /Duplicate/);
});

test('the retirement list names only the intentionally removed course pages', () => {
  const retirements = require('./fixtures/retired-navigation.json');
  const baseline = require('./fixtures/public-navigation.json');
  const expected = baseline.pages.filter(page => page.path.startsWith('/examples/machine-learning/ml-practical-lessons/'));
  assert.equal(retirements.length, 11);
  assert.deepEqual(retirements.map(entry => entry.path), expected.map(page => page.path));
});

test('the catalog retains the former course topic fragment', () => {
  const catalog = fs.readFileSync(path.join(__dirname, '../documentation.md'), 'utf8');
  assert.match(catalog, /<a id="data-science-and-machine-learning"><\/a>/);
});
