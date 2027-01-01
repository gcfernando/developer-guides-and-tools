const assert = require('node:assert/strict');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const {parseHTML} = require('linkedom');
const {entries, categories} = require('./data.js');
const {rank} = require('./app.js');
const {render, escape} = require('./generate-static.cjs');
execFileSync(process.execPath,[path.join(__dirname,'generate-static.cjs'),'--check']);
assert.equal(entries.length,429);
assert.equal(categories.length,20);
assert.equal(new Set(entries.map(e=>e.id)).size, entries.length);
assert.equal(escape('<img src=x onerror=alert(1)>'), '&lt;img src=x onerror=alert(1)&gt;');
assert.equal(escape("echo $'hello' && echo $&"),'echo $&#39;hello&#39; &amp;&amp; echo $&amp;');
for (const name of ['|','grep','ss','ip','jq','getent','namei','findmnt','zgrep','resolvectl','getenforce','sestatus','aa-status','command','help']) {
  assert.equal(entries.find(e=>rank(e,name)===10)?.name,name);
}
for (const query of ['pipe','pipe to grep','grep pipe','| grep','grep |','pipeline']) {
  const first = entries.slice().sort((a,b)=>rank(b,query)-rank(a,query))[0];
  assert.equal(first.id,'pipes',query);
}
for (const query of ['permission denied','command not found','df -i','systemctl list-timers','man -k','command -v']) {
  assert.ok(entries.some(e=>rank(e,query)>0),query);
}
assert.ok(entries.filter(e=>rank(e,'code')).length < 100);
for (const offline of [false,true]) {
  const {document}=parseHTML(render(offline));
  assert.equal(document.querySelectorAll('article').length,entries.length);
  assert.equal(document.querySelector('#totalCount').textContent,'383');
  for (const e of entries) {
    const card=document.getElementById(e.id);
    assert.ok(e.note && e.effect && card);
    assert.equal(card.querySelector('code')?.textContent || '',e.example);
    if (e.practice) assert.equal(card.querySelector('.practice code').textContent,e.practice.code);
    if (card.querySelector('.copy')) assert.equal(e.effect,'Local');
    if (e.result) assert.ok(e.exercise);
  }
  for(const a of document.querySelectorAll('a[href^="#"]')) assert.ok(document.getElementById(a.getAttribute('href').slice(1)));
  assert.equal(document.querySelectorAll('script[src]').length,offline?0:2);
}
console.log('PASS: offline parity, counts, examples, escaping, links, symbols and ranked search.');
