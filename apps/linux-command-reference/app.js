// Search authored text only. Keep punctuation literal and preserve flag case.
const readingPaths = typeof module !== 'undefined' ? require('./data.js').paths : paths;
function rank(entry, query) {
  const name = entry.name.toLowerCase();
  const q = query.trim().toLowerCase();
  if (!q) return 1;
  if (name === q) return 10;
  if (Object.entries(readingPaths).some(([field,ids]) =>
    (field.toLowerCase() === q || (q === 'security' && field === 'Cybersecurity')) && ids.includes(entry.id)
  )) return 9;
  if (entry.name === '* ? []' && ['*','?','[]','wildcards'].includes(q)) return 9;
  if (entry.id === 'pipes' && ['pipe','pipeline','grep pipe','| grep','grep |','how to use grep','pipe with grep'].includes(q)) return 9;
  if (entry.id === 'cmd-grep' && q === 'find text') return 9;
  if (entry.id === 'lesson-quotes-and-backslash' && ["'",'"','\\'].includes(q)) return 9;
  if (entry.id === 'lesson-and-home' && ['~','..','.','/'].includes(q)) return 9;
  if (entry.id === 'lesson-comment' && q === '#') return 9;
  const text = [entry.name,entry.cat,entry.note,entry.example,entry.result,entry.exercise,entry.practice?.title,entry.practice?.code,entry.practice?.out].join(' ');
  const lower = text.toLowerCase();
  if (/(^|\s)-[a-z]/i.test(query)) return text.includes(query.trim()) ? 5 : 0;
  if (name.startsWith(q)) return 8;
  if (name.includes(q)) return 7;
  if (lower.includes(q)) return 4;
  return q.split(/\s+/).every(word => lower.includes(word)) ? 2 : 0;
}

function highlight(root, query) {
  if (!query) return;
  const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp('(' + query.split(/\s+/).map(escape).join('|') + ')',
    /(^|\s)-[a-z]/i.test(query) ? 'g' : 'gi');
  for (const el of root.querySelectorAll('h3 a, summary, p, code, .meta span:first-child')) {
    if (el.children.length && !el.classList.contains('try')) continue;
    for (const node of [...el.childNodes]) {
      if (node.nodeType !== 3) continue;
      const parts = node.data.split(pattern);
      if (parts.length > 1) node.replaceWith(...parts.map((value,i) => {
        if (!(i % 2)) return value;
        const mark = document.createElement('mark');
        mark.textContent = value;
        return mark;
      }));
    }
  }
}

function init() {
  const byId = id => document.getElementById(id);
  const search = byId('searchInput'), topic = byId('catFilter'), body = byId('tableBody');
  const original = [...body.children];
  const cards = new Map(entries.map(entry => [entry,byId(entry.id)]));
  const controls = document.querySelector('.controls');
  const theme = byId('theme');
  function appearance() {
    document.documentElement.dataset.theme = theme.value;
    try { localStorage.setItem('linux-theme',theme.value); } catch {}
  }
  try { theme.value = localStorage.getItem('linux-theme') || 'System'; } catch {}
  appearance();
  theme.onchange = appearance;
  byId('appearance').hidden = controls.hidden = false;
  document.querySelectorAll('.copy').forEach(button => {
    button.hidden = false;
    button.onclick = async () => {
      const code = button.parentElement.querySelector('code');
      try {
        await navigator.clipboard.writeText(code.textContent);
        byId('feedback').textContent = 'Command copied';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(code);
        getSelection().removeAllRanges();
        getSelection().addRange(range);
        byId('feedback').textContent = 'Text selected. Copy using your device controls.';
      }
      setTimeout(() => byId('feedback').textContent = '',3000);
    };
  });

  function filter(update = true) {
    const q = search.value.trim(), cat = topic.value;
    for (const mark of body.querySelectorAll('mark')) {
      const parent = mark.parentElement;
      mark.replaceWith(mark.textContent);
      parent.normalize();
    }
    const matches = [];
    byId('matches').hidden = !(q || cat);
    document.body.classList.toggle('filtered',Boolean(q || cat));
    for (const [entry,card] of cards) {
      if (cat && entry.cat !== cat) continue;
      const score = rank(entry,q);
      if (score) matches.push({score,card});
    }
    if (q || cat) {
      matches.sort((a,b) => b.score - a.score);
      body.replaceChildren(...matches.map(match => match.card));
      highlight(body,q);
      if (q) {
        for (const extra of body.querySelectorAll('.practice')) {
          extra.open = Boolean(extra.querySelector('mark'));
        }
      }
    } else body.replaceChildren(...original);
    byId('resultCount').textContent = q || cat ? matches.length + ' matches' + (cat ? ' in ' + cat : '') : '';
    byId('noResults').hidden = matches.length > 0;
    byId('widen').hidden = !cat;
    if (update) {
      const params = new URLSearchParams({q,cat});
      history.replaceState(null,'',q || cat ? '#search?' + params : '#top');
    }
  }

  search.oninput = topic.onchange = () => filter();
  byId('clear').onclick = () => {
    search.value = topic.value = '';
    filter();
    search.focus();
  };
  byId('widen').onclick = () => {
    topic.value = '';
    filter();
    search.focus();
  };
  function route() {
    const hash = location.hash.slice(1);
    const params = new URLSearchParams(hash.startsWith('search?') ? hash.slice(7) : '');
    search.value = params.get('q') || '';
    topic.value = params.get('cat') || '';
    filter(false);
    if (hash.startsWith('search?')) controls.scrollIntoView();
    else if (hash) {
      const target = byId(hash);
      target?.scrollIntoView();
      if (target && target.matches('article,h2,section')) {
        target.tabIndex = -1;
        target.focus({preventScroll:true});
      }
    }
  }
  window.addEventListener('hashchange',route);
  route();
}
if (typeof document !== 'undefined') init();
if (typeof module !== 'undefined') module.exports = {rank};
