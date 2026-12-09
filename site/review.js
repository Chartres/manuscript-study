// Family review (ported from the renyi site): with the study's review link (…/#review=<key>), a tap
// on a bar opens a sheet with ▶ this bar and ✓ / ✗ / ?; answers go to /api/review (server/functions).
// Without the link the page is unchanged, except that answers already given show on the bars.
(() => {
  const T = {
    en: { ok: '✓ Right', wrong: '✗ Wrong', unsure: '? Not sure', bar: 'Bar', page: 'page', line: 'line', play: '▶ This bar',
      note: 'What is wrong? (needed for ✗)', name: 'Your name (shown with your answer)', close: 'Close', sending: 'Sending…',
      saved: 'Saved. Thank you.', needNote: 'Write a word on what is wrong first.', failed: 'Could not send; try again.',
      badKey: 'This review link is not valid any more; ask for a new one.', someone: 'someone',
      on: 'Review link: tap a bar to answer whether the transcription is right.' },
    sk: { ok: '✓ Sedí', wrong: '✗ Nesedí', unsure: '? Neviem', bar: 'Takt', page: 'strana', line: 'riadok', play: '▶ Tento takt',
      note: 'Čo je zle? (pri ✗ treba vyplniť)', name: 'Vaše meno (zobrazí sa pri odpovedi)', close: 'Zavrieť', sending: 'Odosielam…',
      saved: 'Zapísané. Ďakujeme.', needNote: 'Najprv napíšte, čo je zle.', failed: 'Nepodarilo sa odoslať, skúste znova.',
      badKey: 'Tento odkaz na kontrolu už neplatí; vypýtajte si nový.', someone: 'niekto',
      on: 'Odkaz na kontrolu: ťuknite na takt a odpovedzte, či prepis sedí.' },
  };
  const KEY = 'ms-review-key';
  const h = location.hash.match(/review=([\w-]+)/);
  if (h) { localStorage.setItem(KEY, h[1]); history.replaceState(null, '', location.pathname + location.search); }
  const key = localStorage.getItem(KEY);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let t = T.en, data = null, log = [], open = null, stopAt = null;

  const doubtAt = (line, k) => data.doubts.findIndex(d => d.line === line && d.bars.includes(k));
  const targetOf = (line, k) => { const n = doubtAt(line, k); return n >= 0 ? `d${n}` : `b:${line}:${k}`; };
  const latest = target => [...log].reverse().find(e => e.target === target);
  const day = iso => new Date(iso).toLocaleDateString(document.documentElement.lang || 'en');
  const said = e => `${t[e.verdict]} · ${esc(e.name || t.someone)}, ${day(e.at)}${e.note ? ' — ' + esc(e.note) : ''}`;

  // the latest answer colours the bar: ✓ green, ✗ red; "?" leaves a doubt yellow
  function paint() {
    boxes.forEach((row, line) => row.forEach((b, k) => {
      const e = latest(targetOf(line, k));
      b.classList.toggle('overene', e?.verdict === 'ok');
      b.classList.toggle('opravit', e?.verdict === 'wrong');
      if (doubtAt(line, k) >= 0) b.classList.toggle('pochyba', !e || e.verdict === 'unsure');
    }));
    document.querySelectorAll('li[data-doubt] .stav').forEach(s => {
      const e = latest(s.parentElement.dataset.doubt);
      s.innerHTML = e ? ` — ${said(e)}` : '';
    });
  }

  const sheet = document.createElement('div'); sheet.id = 'harok'; sheet.hidden = true;
  sheet.innerHTML = '<div class="panel" role="dialog" aria-modal="false"></div>';
  document.body.appendChild(sheet);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !sheet.hidden) close(); });

  function close() {
    sheet.hidden = true; open = null; stopAt = null;
    document.querySelectorAll('.takt.vybrany').forEach(b => b.classList.remove('vybrany'));
  }

  function openSheet(line, k) {
    close();
    const sys = data.systems[line], target = targetOf(line, k), n = doubtAt(line, k);
    open = { line, k, target };
    const box = boxes[line][k]; box.classList.add('vybrany');
    const hist = log.filter(e => e.target === target);
    const p = sheet.querySelector('.panel');
    p.innerHTML = `
      <div class="hlav"><b>${t.bar} ${lineStart[line] + k + 1}</b><span>${t.page} ${sys.page}, ${t.line} ${sys.system}</span>
        <button class="zavriet" aria-label="${t.close}">×</button></div>
      ${n >= 0 ? `<p>${esc(data.doubts[n].note)}</p>` : ''}
      ${hist.length ? `<ul>${hist.map(e => `<li>${said(e)}</li>`).join('')}</ul>` : ''}
      <div class="volby"><button class="hraj-takt">${t.play}</button><button data-v="ok">${t.ok}</button><button data-v="wrong">${t.wrong}</button><button data-v="unsure">${t.unsure}</button></div>
      <input class="pozn" placeholder="${t.note}" maxlength="1000">
      <input class="meno" placeholder="${t.name}" maxlength="60" value="${esc(localStorage.getItem('ms-review-name') || '')}">
      <p class="sprava" role="status"></p>`;
    sheet.hidden = false;
    p.querySelector('.zavriet').onclick = close;
    p.querySelector('.hraj-takt').onclick = () => playBar(line, k);
    p.querySelectorAll('[data-v]').forEach(b => b.onclick = () => answer(b.dataset.v));
    // keep the bar visible above the sheet
    const r = box.getBoundingClientRect(), top = document.querySelector('.hlavicka').offsetHeight;
    if (r.top < top || r.bottom > innerHeight - sheet.offsetHeight) window.scrollTo({ top: scrollY + r.top - top - 40, behavior: 'smooth' });
  }

  function playBar(line, k) {
    const i = events.findIndex(e => e.line === line && e.k === k); if (i < 0) return;
    const next = events.slice(i).find(e => e.line !== line || e.k !== k);
    loaded.then(() => { audio.currentTime = events[i].ms / 1000 + 0.01; stopAt = next ? next.ms / 1000 : null; audio.play(); });
  }
  audio.addEventListener('timeupdate', () => { if (stopAt && audio.currentTime >= stopAt) { audio.pause(); stopAt = null; } });

  async function answer(verdict) {
    const p = sheet.querySelector('.panel'), msg = p.querySelector('.sprava');
    const note = p.querySelector('.pozn').value.trim(), name = p.querySelector('.meno').value.trim();
    if (verdict === 'wrong' && !note) { msg.textContent = t.needNote; p.querySelector('.pozn').focus(); return; }
    localStorage.setItem('ms-review-name', name);
    msg.textContent = t.sending;
    const r = await fetch('api/review', { method: 'POST', headers: { 'content-type': 'application/json', 'x-review-key': key },
      body: JSON.stringify({ k: slug, target: open.target, verdict, note, name }) }).catch(() => null);
    if (r?.status === 403) { localStorage.removeItem(KEY); msg.textContent = t.badKey; window.reviewBar = null; return; }
    if (!r?.ok) { msg.textContent = t.failed; return; }
    log.push(await r.json()); paint();
    msg.textContent = t.saved;
    setTimeout(() => { if (sheet.querySelector('.sprava') === msg) close(); }, 1200);
  }

  window.addEventListener('study-ready', async e => {
    data = e.detail.data; t = T[e.detail.lang] || T.en;
    log = await fetch(`api/review?k=${encodeURIComponent(slug)}`).then(r => r.ok ? r.json() : []).catch(() => []);
    if (!Array.isArray(log)) log = [];
    paint();
    if (key) {
      window.reviewBar = openSheet;
      const s = document.getElementById('revizia'); s.textContent = t.on; s.hidden = false;
    }
  });
})();
