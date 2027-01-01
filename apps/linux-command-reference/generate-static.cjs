const fs = require('node:fs');
const path = require('node:path');
const { entries, categories, paths } = require('./data.js');

function escape(text) {
  return String(text).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

const read = file => fs.readFileSync(path.join(__dirname, file), 'utf8');
const lessons = entries.filter(e => e.result);
const catalog = entries.filter(e => !e.result).sort((a,b) => a.name.localeCompare(b.name, 'en'));
const effects = {
  'Network request': 'Queries your configured DNS resolver. Use an approved network.',
  'File change': 'Writes or changes data. Use a disposable practice folder only.',
  'Review only': 'Defensive context • no command to run'
};
const copyIds = new Set(['pipes','op-pipe','cmd-grep','cmd-printf','cmd-awk','cmd-cut','cmd-sort','cmd-uniq','cmd-wc','cmd-tr','cmd-od','cmd-jq','cmd-sed','cmd-xargs']);
function relatedLinks(ids) {
  return ids.map(id => {
    const target = entries.find(e=>e.id===id);
    if (!target) throw Error('Missing related entry ' + id);
    return `<a href="#${id}">${escape(target.name)}</a>`;
  }).join(' · ');
}

function readingPaths() {
  return Object.entries(paths).map(([field,ids]) =>
    `<details class="track"><summary>${field}</summary><p>${relatedLinks(ids)}</p></details>`
  ).join('');
}

function article(e) {
  const {name, cat, id, note, example, result, exercise, effect} = e;
  const heading = escape(name);
  const links = {
    'cmd-grep':['pipes','op-pipe','cmd-zgrep','cmd-awk'],
    'op-pipe':['pipes','cmd-grep','cmd-tee'],
    'pipes':['op-pipe','cmd-grep','cmd-uniq'],
    'cmd-ss':['cmd-ip','lesson-networking-local-listener-or-public-service'],
    'cmd-systemctl':['cmd-journalctl','lesson-devops-a-scheduled-backup-did-not-run'],
    'cmd-journalctl':['cmd-systemctl','lesson-devops-service-restart-timeline'],
    'cmd-jq':['lesson-devops-a-deployment-broke-the-api'],
    'cmd-ssh':['cmd-ssh-keygen','cmd-sftp','cmd-scp'],
    'cmd-find':['cmd-xargs','cmd-namei'],
    'cmd-sha256sum':['lesson-security-verify-a-release']
  }[id];
  const level = ['Start here','Troubleshooting'].includes(cat) ? 'Beginner' :
    ['Security review','Audit & forensics'].includes(cat) ? 'Advanced' :
    ['pwd','cd','ls','ll','mkdir','cp','mv','cat','less','head','tail','grep','wc','man','help','printf','whoami','id','echo','date','type','command','|','>','>>','<'].includes(name)
      ? 'Beginner' : 'Intermediate';
  const extra = e.practice ? `<details class="practice"><summary>${escape(e.practice.title)}</summary>
<div class="snippet"><pre><code>${escape(e.practice.code)}</code></pre></div>
<p>${escape(e.practice.out)}</p></details>` : '';
  return `<article id="${id}" data-category="${escape(cat)}">
<div class="meta"><span>${escape(cat)} · ${level}</span><span class="${effects[effect] ? 'notice' : ''}">${escape(effects[effect] || effect)}</span></div>
<h3><a href="#${id}">${heading}</a></h3>
<p>${escape(note)}</p>
${example ? `<div class="snippet"><pre><code>${escape(example)}</code></pre>${copyIds.has(id) ? '<button hidden class="copy" type="button">Copy</button>' : ''}</div>` : ''}
${result ? `<div class="output"><strong>What to expect</strong><p>${escape(result)}</p></div><p class="try"><b>Try it</b> · ${escape(exercise)}</p>` : ''}
${extra}${links ? `<p class="related">Related · ${relatedLinks(links)}</p>` : ''}
</article>`;
}

function render(single = false) {
  const title = 'Linux Command Reference • Learn, practice and troubleshoot';
  const description = `${catalog.length} Linux reference entries and ${lessons.length} lessons and guides for daily use, DevOps, networking and defensive security. Search offline.`;
  const base = 'https://gcfernando.github.io/developer-guides-and-tools/';
  const url = base + 'apps/linux-command-reference/';
  const groups = categories.slice(0,4);
  const index = catalog.map(e=>`<a href="#${e.id}">${escape(e.name)}</a>`).join('');
  const links = [...groups, 'Commands A–Z'].map((cat,i) =>
    `<a href="#group-${i}">${escape(cat)}</a>`).join('');
  return `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${url}">
<meta property="og:url" content="${url}">
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'WebPage',name:title,url,description,inLanguage:'en'})}</script>
${single ? '<style>'+read('styles.css')+'</style>' : '<link rel="stylesheet" href="styles.css">'}
</head>
<body id="top">
<!-- Generated from data.js by generate-static.cjs. -->
<a class="skip" href="#content">Skip to content</a>
<header><div class="wrap"><a class="brand" href="#top"><span aria-hidden="true">&gt;_</span> Linux <b>/</b> Field guide</a>
<nav aria-label="Related guides"><a href="${base}documentation/">All project guides</a><a href="${url}guide/">Offline guide</a>
<a href="${base}">Developer tools and guides</a><a href="${base}apps/ai-coding-addons/">AI coding add-ons guide</a><a href="https://gcfernando.github.io/gcfernando/projects/">All developer projects</a></nav>
<label hidden id="appearance">Theme <select id="theme"><option>System</option><option>Light</option><option>Dark</option></select></label></div></header>
<main class="wrap" id="content">
<div class="intro"><h1>Linux Command Reference</h1>
<p>Learn the shell, look up a command or investigate a problem.</p>
<div class="stats"><strong id="totalCount">${catalog.length}</strong> reference entries · ${lessons.length} learning guides · Offline ready</div></div>
<div class="controls" hidden>
<label>Search the guide<input id="searchInput" type="search" placeholder="Try grep, | or permission denied" autocomplete="off" spellcheck="false"></label>
<label>Topic<select id="catFilter"><option value="">All topics</option>${categories.map(c=>'<option>'+escape(c)+'</option>').join('')}</select></label>
<button id="clear" type="button">Clear all</button>
</div>
<noscript>Use browser Find and the section links below. To search interactively enable JavaScript.</noscript>
<div class="layout"><aside>
<nav id="catPills" aria-label="Explore the guide">${links}</nav>
<details><summary>Quick links</summary><nav aria-label="Frequent tasks"><a href="#pipes">Pipe to grep</a><a href="#cmd-ss">Local sockets</a><a href="#cmd-journalctl">Service logs</a><a href="#cmd-jq">JSON filtering</a><a href="#resources">Glossary &amp; sources</a></nav></details>
<a class="return" href="#top">↑ Back to search</a></aside>
<div id="results"><section class="paths" aria-label="Learning paths">${readingPaths()}</section><div class="safety"><strong>Before you run a command</strong> · Use Bash on Linux as a regular user in an authorized environment. The page never runs commands. Use your own disposable files. Protect logs, account names and addresses. <a href="#resources">Setup &amp; terminology</a></div>
<h2 id="matches" hidden>Search results</h2><div id="resultCount" role="status" aria-live="polite"></div>
<div id="noResults" hidden>No matches. Check spelling or <button id="widen">search all topics</button>.</div>
<div id="tableBody">
${[...groups,'Commands A–Z'].map((group,i)=>`<h2 id="group-${i}">${escape(group)}</h2>${i===4 ? '<details id="compact"><summary>Compact A–Z index</summary><nav aria-label="All entries">'+index+'</nav></details>' : ''}\n${(i===4?catalog:lessons.filter(e=>e.cat===group)).map(article).join('\n')}`).join('\n')}
</div>
<section id="resources"><h2>Setup, glossary &amp; sources</h2>
<p>Start with the practice folder and sample log. Other sample paths like demo.pem and sample.pcap require your own trusted training data. Read each line before using it. Only a small set of self-contained examples offers Copy.</p>
<p>Examples assume Bash and GNU tools on Linux. Core commands usually come from coreutils, procps or util-linux. Networking uses iproute2 on Debian or iproute on Fedora. Optional packages include jq, acl, sysstat, ripgrep, dnsutils or bind-utils. Check your distribution’s package index and local manuals. A missing tool does not mean you need root.</p>
<p>PID means process identifier. UID and GID identify a user and group. TTY means terminal. An ACL is an access control list. A systemd unit describes a managed resource. DNS maps names to records. UTC provides a shared time reference. An indicator is a clue requiring corroboration.</p>
<p>Keep originals separate from working copies. Document host, scope, UTC interval, collection gaps, tool versions and redactions. Stop before making changes to a live system and follow the owner’s approval process.</p>
<nav aria-label="Manuals"><a href="https://man7.org/linux/man-pages/man1/bash.1.html">Bash</a><a href="https://man7.org/linux/man-pages/man1/grep.1.html">GNU grep</a><a href="https://man7.org/linux/man-pages/man1/systemctl.1.html">systemctl</a><a href="https://man7.org/linux/man-pages/man8/ss.8.html">ss</a><a href="https://jqlang.org/manual/">jq</a><a href="https://man7.org/linux/man-pages/">Linux manuals</a></nav>
<p>Verify examples against the manual for your installed version. Network queries and live inspection require permission. Try <code>man 1 grep</code> for a program, <code>man 5 passwd</code> for a file format or <code>help read</code> for a Bash builtin.</p>
<nav aria-label="More guides"><a href="${url}guide/">Offline guide</a><a href="${base}documentation/">All project guides</a><a href="#top">Back to search</a></nav></section></div></div></main>
<div role="status" id="feedback"></div>
${single ? '<script>'+read('data.js')+'<\/script><script>'+read('app.js')+'<\/script>' : '<script src="data.js"></script><script src="app.js"></script>'}
</body></html>\n`;
}

if (require.main === module) {
  const html = render();
  if (process.argv.includes('--check')) {
    if (read('index.html') !== html) throw Error('Run node generate-static.cjs to refresh index.html');
  } else fs.writeFileSync(path.join(__dirname, 'index.html'), html);
  if (process.argv.includes('--offline')) {
    const dir = path.resolve(__dirname, '../../artifacts/linux-reference-review');
    fs.mkdirSync(dir, {recursive:true});
    fs.writeFileSync(path.join(dir, 'linux-command-reference.html'), render(true));
  }
  console.log(catalog.length, 'reference entries and', lessons.length, 'guides');
}
module.exports = {render, escape};
