(function () {
  const app = document.getElementById('app');
  const KEY = 'estudi:v1';
  const COUNTS = [5, 10, 15, 20, 30, 50, 0]; // 0 = totes
  let state = {};
  try { state = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };
  state.topics = state.topics || {};

  const topics = Estudi.topics;
  const subjects = [...new Set(topics.map(t => t.subject))];
  const full = q => q.before + (q.before.endsWith("'") ? '' : ' ') + q.answer;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const screen = html => { document.onkeydown = null; window.scrollTo(0, 0); app.innerHTML = html; };

  function cfg(t) {
    const c = state.topics[t.id] = state.topics[t.id] || {};
    if (!c.selected) {
      const def = t.items.filter(i => i.default).map(i => i.id);
      c.selected = def.length ? def : t.items.map(i => i.id);
    }
    if (c.count === undefined) c.count = 10;
    c.opts = c.opts || {};
    (t.settings || []).forEach(s => { if (c.opts[s.key] === undefined) c.opts[s.key] = s.default; });
    return c;
  }

  /* ---------- 1a pantalla: matèries ---------- */
  function home() {
    screen(`
      <div class="card">
        <h2>Què vols estudiar?</h2>
        <div class="subjects">${subjects.map((s, i) =>
          `<button class="subj" data-i="${i}"><span class="ico">${Estudi.icons[s] || '📚'}</span>${s}</button>`).join('')}
        </div>
      </div>`);
    app.querySelectorAll('.subj').forEach(b => b.onclick = () => subjectScreen(subjects[b.dataset.i]));
  }

  /* ---------- 2a pantalla: temes d'una matèria (Començar + configuració) ---------- */
  function subjectScreen(subject) {
    const list = topics.filter(t => t.subject === subject);
    screen(`
      <button class="back" id="back">← Matèries</button>
      <div class="card">
        <h2>${Estudi.icons[subject] || ''} ${subject}</h2>
        ${list.map(t => { const c = cfg(t); return `
          <div class="topic">
            <div class="info"><b>${t.title}</b><br>
              <span class="hint">${c.selected.length} de ${t.items.length} ${t.itemsLabel.toLowerCase()} · ${c.count ? c.count + ' preguntes' : 'totes les preguntes'}</span></div>
            <button data-go="${t.id}">Començar</button>
            <button class="sec" data-cfg="${t.id}" aria-label="Configuració">⚙</button>
          </div>`; }).join('')}
      </div>`);
    app.querySelector('#back').onclick = home;
    const byId = id => topics.find(t => t.id === id);
    app.querySelectorAll('[data-go]').forEach(b => b.onclick = () => start(byId(b.dataset.go)));
    app.querySelectorAll('[data-cfg]').forEach(b => b.onclick = () => settings(byId(b.dataset.cfg)));
  }

  /* ---------- Configuració d'un tema ---------- */
  function settings(t) {
    const c = cfg(t);
    const field = s => s.type === 'number'
      ? `<div><label>${s.label}</label><input type="number" data-opt="${s.key}" min="${s.min}" max="${s.max}" value="${c.opts[s.key]}"></div>`
      : `<label class="chk"><input type="checkbox" data-opt="${s.key}" ${c.opts[s.key] ? 'checked' : ''}>${s.label}</label>`;
    screen(`
      <button class="back" id="back">← ${t.subject}</button>
      <div class="card">
        <h2>Configuració · ${t.title}</h2>
        <label>${t.itemsLabel} a practicar</label>
        <div class="row" style="margin:0 0 10px">
          <button class="sec" id="all">Tots</button><button class="sec" id="none">Cap</button>
        </div>
        <div class="checks">${t.items.map(i => `
          <label><input type="checkbox" value="${i.id}" ${c.selected.includes(i.id) ? 'checked' : ''}>
          <span>${i.label}${i.hint ? `<br><small class="hint">${i.hint}</small>` : ''}</span></label>`).join('')}
        </div>
        <label for="cnt">Quantitat de preguntes</label>
        <select id="cnt">${COUNTS.map(n => `<option value="${n}" ${n === c.count ? 'selected' : ''}>${n || 'Totes'}</option>`).join('')}</select>
        ${(t.settings || []).length ? '<label>Opcions</label>' : ''}
        <div class="checks" style="grid-template-columns:1fr">${(t.settings || []).map(field).join('')}</div>
        <div class="row"><button id="ok">Desar</button></div>
      </div>`);
    const boxes = () => [...app.querySelectorAll('.checks input[value]')];
    app.querySelector('#back').onclick = () => subjectScreen(t.subject);
    app.querySelector('#all').onclick = () => boxes().forEach(b => b.checked = true);
    app.querySelector('#none').onclick = () => boxes().forEach(b => b.checked = false);
    app.querySelector('#ok').onclick = () => {
      c.selected = boxes().filter(b => b.checked).map(b => b.value);
      c.count = parseInt(app.querySelector('#cnt').value, 10);
      (t.settings || []).forEach(s => {
        const el = app.querySelector(`[data-opt="${s.key}"]`);
        if (s.type === 'number') {
          let v = parseInt(el.value, 10); if (isNaN(v)) v = s.default;
          c.opts[s.key] = Math.min(s.max, Math.max(s.min, v));
        } else c.opts[s.key] = el.checked;
      });
      save(); subjectScreen(t.subject);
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
      if (c.count > 0) qs = qs.slice(0, c.count);
    }
    quiz(t, qs, 0, 0, []);
  }
  function quiz(t, qs, i, score, wrong) {
    if (i >= qs.length) return result(t, qs, score, wrong);
    const c = cfg(t), q = qs[i];
    screen(`
      <div class="bar"><div style="width:${(i / qs.length) * 100}%"></div></div>
      <div class="card">
        <div class="hint">${i + 1} / ${qs.length} · <a href="#" id="quit">Sortir</a></div>
        <div class="verb">${q.title}</div><div class="hint">${q.hint || ''}</div>
        <div class="qline"><span class="pron">${q.before}</span><input type="text" id="ans" ${q.inputmode ? `inputmode="${q.inputmode}"` : ''} autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done"><span>${q.after}</span></div>
        <div class="fb" id="fb"></div>
        <div class="row"><button id="chk">Comprova</button></div>
      </div>`);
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
      checked = true; inp.readOnly = true;
      if (exact || (c.opts.ignoreAccents && loose)) { score++; fb.className = 'fb ok'; fb.textContent = '✔ Correcte!'; }
      else {
        wrong.push(q); fb.className = 'fb ko';
        fb.textContent = loose ? `Compte amb els accents: ${full(q)}` : `✘ La resposta és: ${full(q)}`;
      }
      btn.textContent = i + 1 >= qs.length ? 'Veure resultat' : 'Següent';
    };
    btn.onclick = act;
    // Intro valida la resposta i, un cop corregida, passa a la següent
    document.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); act(); } };
    app.querySelector('#quit').onclick = e => { e.preventDefault(); subjectScreen(t.subject); };
  }
  function result(t, qs, score, wrong) {
    screen(`
      <div class="card">
        <h2>Resultat</h2>
        <div class="score">${score} / ${qs.length}</div>
        ${wrong.length ? `<p>Per repassar:</p><ul class="err">${wrong.map(q => `<li>${q.title}: <b>${full(q)}</b></li>`).join('')}</ul>` : '<p>Cap error. Molt bé! 🎉</p>'}
        <div class="row">
          ${wrong.length ? '<button id="rep">Repetir els errors</button>' : ''}
          <button id="again" class="sec">Tornar a començar</button>
          <button id="home" class="sec">${t.subject}</button>
        </div>
      </div>`);
    if (wrong.length) app.querySelector('#rep').onclick = () => start(t, shuffle(wrong.slice()));
    app.querySelector('#again').onclick = () => start(t);
    app.querySelector('#home').onclick = () => subjectScreen(t.subject);
  }

  home();
})();
