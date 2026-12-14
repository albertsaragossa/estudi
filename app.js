(function () {
  const app = document.getElementById('app');
  const KEY = 'estudi:v1';
  let state = {};
  try { state = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };
  state.topics = state.topics || {};

  const topics = Estudi.topics;
  const subjects = [...new Set(topics.map(t => t.subject))];
  const byId = id => topics.find(t => t.id === id);
  const full = q => q.before + (q.before.endsWith("'") ? '' : ' ') + q.answer;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function cfg(t) {
    const c = state.topics[t.id] = state.topics[t.id] || {};
    if (!c.selected) {
      const def = t.items.filter(i => i.default).map(i => i.id);
      c.selected = def.length ? def : t.items.map(i => i.id);
    }
    c.opts = c.opts || {};
    (t.settings || []).forEach(s => { if (c.opts[s.key] === undefined) c.opts[s.key] = s.default; });
    if (c.ignoreAccents === undefined) c.ignoreAccents = false;
    return c;
  }
  function current() {
    if (!subjects.includes(state.subject)) state.subject = subjects[0];
    let t = byId(state.topic);
    if (!t || t.subject !== state.subject) t = topics.find(x => x.subject === state.subject);
    state.topic = t && t.id;
    return t;
  }

  /* ---------- Pantalla d'inici ---------- */
  function home() {
    const t = current();
    if (!t) { app.innerHTML = '<div class="card">Encara no hi ha continguts.</div>'; return; }
    const c = cfg(t);
    app.innerHTML = `
      <div class="card">
        <h2>Què vols practicar?</h2>
        <label for="sub">Matèria</label>
        <select id="sub">${subjects.map(s => `<option ${s === state.subject ? 'selected' : ''}>${s}</option>`).join('')}</select>
        <label for="top">Tema</label>
        <select id="top">${topics.filter(x => x.subject === state.subject).map(x => `<option value="${x.id}" ${x.id === t.id ? 'selected' : ''}>${x.title}</option>`).join('')}</select>
        <p class="hint">${c.selected.length} de ${t.items.length} ${t.itemsLabel.toLowerCase()} seleccionats</p>
        <div class="row">
          <button id="go">Començar</button>
          <button id="cfg" class="sec">⚙ Configuració</button>
        </div>
      </div>`;
    app.querySelector('#sub').onchange = e => { state.subject = e.target.value; state.topic = null; save(); home(); };
    app.querySelector('#top').onchange = e => { state.topic = e.target.value; save(); home(); };
    app.querySelector('#cfg').onclick = () => settings(t);
    app.querySelector('#go').onclick = () => start(t);
  }

  /* ---------- Configuració ---------- */
  function settings(t) {
    const c = cfg(t);
    app.innerHTML = `
      <div class="card">
        <h2>Configuració · ${t.title}</h2>
        <label>${t.itemsLabel} a practicar</label>
        <div class="row" style="margin:0 0 10px">
          <button class="sec" id="all">Tots</button><button class="sec" id="none">Cap</button>
        </div>
        <div class="checks">${t.items.map(i => `
          <label><input type="checkbox" value="${i.id}" ${c.selected.includes(i.id) ? 'checked' : ''}>
          <span>${i.label}<br><small class="hint">${i.hint || ''}</small></span></label>`).join('')}
        </div>
        <label>Opcions</label>
        <div class="checks" style="grid-template-columns:1fr">
          ${(t.settings || []).map(s => `<label><input type="checkbox" data-opt="${s.key}" ${c.opts[s.key] ? 'checked' : ''}>${s.label}</label>`).join('')}
          <label><input type="checkbox" id="acc" ${c.ignoreAccents ? 'checked' : ''}>Ignorar els accents</label>
        </div>
        <div class="row"><button id="ok">Desar</button></div>
      </div>`;
    const boxes = () => [...app.querySelectorAll('.checks input[value]')];
    app.querySelector('#all').onclick = () => boxes().forEach(b => b.checked = true);
    app.querySelector('#none').onclick = () => boxes().forEach(b => b.checked = false);
    app.querySelector('#ok').onclick = () => {
      c.selected = boxes().filter(b => b.checked).map(b => b.value);
      app.querySelectorAll('[data-opt]').forEach(b => c.opts[b.dataset.opt] = b.checked);
      c.ignoreAccents = app.querySelector('#acc').checked;
      save(); home();
    };
  }

  /* ---------- Pràctica ---------- */
  const norm = (s, loose) => {
    s = s.trim().toLowerCase().replace(/[’`´]/g, "'").replace(/\s+/g, ' ');
    return loose ? s.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : s;
  };
  function start(t, only) {
    const c = cfg(t);
    let qs = only;
    if (!qs) {
      const items = t.items.filter(i => c.selected.includes(i.id));
      if (!items.length) { alert('Selecciona almenys un element a la configuració.'); return settings(t); }
      qs = shuffle(items.flatMap(i => t.makeQuestions(i, c.opts)));
    }
    quiz(t, qs, 0, 0, []);
  }
  function quiz(t, qs, i, score, wrong) {
    if (i >= qs.length) return result(t, qs, score, wrong);
    const c = cfg(t), q = qs[i];
    app.innerHTML = `
      <div class="bar"><div style="width:${(i / qs.length) * 100}%"></div></div>
      <div class="card">
        <div class="hint">${i + 1} / ${qs.length}</div>
        <div class="verb">${q.title}</div><div class="hint">${q.hint || ''}</div>
        <div class="qline"><span class="pron">${q.before}</span><input type="text" id="ans" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"><span>${q.after}</span></div>
        <div class="fb" id="fb"></div>
        <div class="row"><button id="chk">Comprova</button></div>
      </div>`;
    const inp = app.querySelector('#ans'), fb = app.querySelector('#fb'), btn = app.querySelector('#chk');
    inp.focus();
    let checked = false;
    const act = () => {
      if (checked) return quiz(t, qs, i + 1, score, wrong);
      let v = norm(inp.value, false);
      (q.strip || []).slice().sort((a, b) => b.length - a.length).forEach(p => { if (v.startsWith(p + ' ')) v = v.slice(p.length + 1); });
      v = v.replace(/^j'/, '');
      const exact = v === norm(q.answer, false);
      const loose = norm(v, true) === norm(q.answer, true);
      checked = true; inp.disabled = true;
      if (exact || (c.ignoreAccents && loose)) { score++; fb.className = 'fb ok'; fb.textContent = '✔ Correcte!'; }
      else {
        wrong.push(q); fb.className = 'fb ko';
        fb.textContent = loose ? `Compte amb els accents: ${full(q)}` : `✘ La resposta és: ${full(q)}`;
      }
      btn.textContent = i + 1 >= qs.length ? 'Veure resultat' : 'Següent'; btn.focus();
    };
    btn.onclick = act;
    inp.onkeydown = e => { if (e.key === 'Enter') act(); };
  }
  function result(t, qs, score, wrong) {
    app.innerHTML = `
      <div class="card">
        <h2>Resultat</h2>
        <div class="score">${score} / ${qs.length}</div>
        ${wrong.length ? `<p>Per repassar:</p><ul class="err">${wrong.map(q => `<li>${q.title}: <b>${full(q)}</b></li>`).join('')}</ul>` : '<p>Cap error. Molt bé! 🎉</p>'}
        <div class="row">
          ${wrong.length ? '<button id="rep">Repetir els errors</button>' : ''}
          <button id="again" class="sec">Tornar a començar</button>
          <button id="home" class="sec">Inici</button>
        </div>
      </div>`;
    if (wrong.length) app.querySelector('#rep').onclick = () => start(t, shuffle(wrong.slice()));
    app.querySelector('#again').onclick = () => start(t);
    app.querySelector('#home').onclick = home;
  }

  home();
})();
