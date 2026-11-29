// Compare the built site with an explicitly captured set of existing public URLs/IDs.
// The input is evidence from before a change, not a regenerated expected result.
const fs = require('node:fs');
const path = require('node:path');
const {parseHTML} = require('linkedom');
const {ROOT} = require('./lib.cjs');
function checkNavigation(record, site, retirements = []) {
  site = path.resolve(site);
  const retired = new Set();
  for (const entry of retirements) {
    if (!entry.reason?.trim() || !record.pages.some(page => page.path === entry.path)) {
      throw new Error('Retired navigation must name an exact baseline page and a reason: ' + entry.path);
    }
    if (retired.has(entry.path)) throw new Error('Duplicate retired page: ' + entry.path);
    retired.add(entry.path);
  }
  const errors = [];
  let anchors = 0;
  let pages = 0;
  for (const page of record.pages) {
    if (retired.has(page.path)) continue;
    pages++;
    const name = page.path.replace(/^\//, '') + (page.path.endsWith('/') ? 'index.html' : '');
    const target = path.resolve(site, name);
    if (!target.startsWith(site + path.sep)) throw new Error('Baseline path escapes built site.');
    if (!fs.existsSync(target)) {errors.push('Existing public page missing: ' + page.path);continue;}
    const {document} = parseHTML(fs.readFileSync(target, 'utf8'));
    const ids = new Set([...document.querySelectorAll('[id], a[name]')].flatMap(element =>
      [element.getAttribute('id'), element.localName === 'a' && element.getAttribute('name')].filter(Boolean)));
    for (const id of page.ids) {
      anchors++;
      if (!ids.has(id)) errors.push(`Existing anchor missing: ${page.path}#${id}`);
    }
  }
  return {errors, anchors, pages, retired: retired.size};
}

if (require.main === module) {
  const baseline = process.argv[2];
  if (!baseline) throw new Error('Pass a pre-change public navigation baseline JSON file.');
  const record = JSON.parse(fs.readFileSync(path.resolve(ROOT, baseline), 'utf8'));
  const retirements = process.argv[3]
    ? JSON.parse(fs.readFileSync(path.resolve(ROOT, process.argv[3]), 'utf8')) : [];
  const result = checkNavigation(record, path.resolve(ROOT, '_site'), retirements);
  if (result.errors.length) {console.error(result.errors.join('\n'));process.exitCode = 1;}
  else console.log(`PASS: ${result.pages} pre-change public URLs and ${result.anchors} anchors preserved; ${result.retired} explicitly retired pages.`);
}
module.exports = {checkNavigation};
