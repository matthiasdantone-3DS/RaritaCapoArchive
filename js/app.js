// app.js - UI logic.

(function () {
  'use strict';
  const D = window.RC_DATA;
  const R = window.RC_RARITY;
  const A = window.RC_AUTH;

  // ---- Helpers ----
  function $(sel) { return document.querySelector(sel); }
  function el(tag, attrs, children) {
    const e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(k => {
      if (k === 'class') e.className = attrs[k];
      else if (k === 'text') e.textContent = attrs[k];
      else e.setAttribute(k, attrs[k]);
    });
    if (children) children.forEach(c => e.appendChild(c));
    return e;
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }

  // ---- Navigation ----
  document.querySelectorAll('.navbtn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.navbtn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
      $('#view-' + btn.dataset.view).classList.add('active');
      if (btn.dataset.view === 'account') renderAccount();
      if (btn.dataset.view === 'catalog') renderCatalog();
    });
  });

  // ---- Populate selects ----
  function fillSelect(id, items, valKey, labelKey) {
    const s = $(id);
    s.innerHTML = '';
    items.forEach(it => {
      const o = document.createElement('option');
      o.value = it[valKey]; o.textContent = it[labelKey];
      s.appendChild(o);
    });
  }
  fillSelect('#brand', D.BRANDS, 'slug', 'name');
  fillSelect('#category', D.CATEGORIES, 'slug', 'name');
  fillSelect('#era', D.ERAS, 'slug', 'name');
  fillSelect('#condition', D.CONDITIONS, 'slug', 'name');

  // specials checkboxes
  const sb = $('#specialsBox');
  D.SPECIALS.forEach(sp => {
    const lbl = document.createElement('label');
    const cb = document.createElement('input');
    cb.type = 'checkbox'; cb.value = sp.slug;
    lbl.appendChild(cb);
    lbl.appendChild(document.createTextNode(' ' + sp.name));
    sb.appendChild(lbl);
  });

  // ---- Evaluate ----
  let lastResult = null;
  $('#evalForm').addEventListener('submit', e => {
    e.preventDefault();
    const specials = Array.from(document.querySelectorAll('#specialsBox input:checked')).map(c => c.value);
    const input = {
      brand: $('#brand').value,
      category: $('#category').value,
      era: $('#era').value,
      condition: $('#condition').value,
      keywords: $('#keywords').value,
      specials: specials
    };
    const res = R.compute(input);
    lastResult = res;
    renderResult(res);
  });

  function renderResult(res) {
    $('#result').classList.remove('hidden');
    const lvl = $('#rarityLevel');
    lvl.textContent = res.level.name;
    lvl.style.color = res.level.color;
    $('#rarityScore').textContent = res.score + ' / 100';
    $('#rarityBar').style.width = res.score + '%';
    $('#priceRange').textContent = res.priceMin + ' € – ' + res.priceMax + ' €';
    $('#priceMid').textContent = 'Stima centrale: ' + res.priceMid + ' €';

    const dl = $('#detailsList');
    dl.innerHTML = '';
    const details = [
      'Brand: ' + res.brand.name + ' (tier ' + res.brand.tier + '/5)',
      'Categoria: ' + res.category.name,
      'Era: ' + res.era.name,
      'Condizione: ' + res.condition.name,
      'Caratteristiche speciali: ' + (res.specials.length ? res.specials.map(s=>s.name).join(', ') : 'nessuna')
    ];
    details.forEach(d => { const li = document.createElement('li'); li.textContent = d; dl.appendChild(li); });

    const al = $('#adviceList');
    al.innerHTML = '';
    res.advice.forEach(a => { const li = document.createElement('li'); li.textContent = a; al.appendChild(li); });

    const mb = $('#matchesBox');
    mb.innerHTML = '';
    if (res.matches.length === 0) {
      mb.innerHTML = '<p class="muted">Nessun capo simile nel catalogo.</p>';
    } else {
      res.matches.forEach(m => mb.appendChild(makeMatchCard(m)));
    }
    $('#result').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function makeMatchCard(m) {
    const b = D.BRANDS.find(x => x.slug === m.brand);
    const c = D.CATEGORIES.find(x => x.slug === m.cat);
    const card = el('div', { class: 'matchcard' });
    card.innerHTML =
      '<div class="mc-brand">' + esc(b ? b.name : m.brand) + ' &middot; ' + esc(c ? c.name : m.cat) + '</div>' +
      '<div class="mc-name">' + esc(m.name) + '</div>' +
      '<div class="mc-meta">' + esc(m.era.toUpperCase()) + ' &middot; ' + esc(m.rarity) + '</div>' +
      '<div class="mc-price">' + m.price[0] + ' € – ' + m.price[1] + ' €</div>';
    return card;
  }

  $('#resetEval').addEventListener('click', () => {
    $('#result').classList.add('hidden');
    $('#evalForm').reset();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  $('#saveFav').addEventListener('click', () => {
    const u = A.current();
    if (!u) { alert('Fai login nell\'Account per salvare i preferiti.'); return; }
    if (!lastResult) return;
    const item = {
      id: Date.now(),
      name: (D.BRANDS.find(b=>b.slug===$('#brand').value).name) + ' ' + (D.CATEGORIES.find(c=>c.slug===$('#category').value).name),
      rarity: lastResult.level.name,
      price: [lastResult.priceMin, lastResult.priceMax]
    };
    A.addFavorite(item);
    alert('Salvato nei preferiti.');
  });

  // ---- Catalog ----
  function renderCatalog(q) {
    const grid = $('#catalogGrid');
    grid.innerHTML = '';
    const list = R.searchCatalog(q);
    list.forEach(m => grid.appendChild(makeMatchCard(m)));
    if (list.length === 0) grid.innerHTML = '<p>Nessun risultato.</p>';
  }
  $('#catalogSearch').addEventListener('input', e => renderCatalog(e.target.value));

  // ---- Account ----
  function renderAccount() {
    const area = $('#authArea');
    area.innerHTML = '';
    const u = A.current();
    if (u) {
      const div = el('div', { class: 'card' });
      div.innerHTML = '<p>Connesso come <strong>' + esc(u.username) + '</strong></p>';
      const btn = el('button', { class: 'secondary', text: 'Logout' });
      btn.addEventListener('click', () => { A.logout(); renderAccount(); });
      div.appendChild(btn);
      const exp = el('button', { class: 'ghost', text: 'Esporta i miei dati' });
      exp.style.marginLeft = '8px';
      exp.addEventListener('click', () => {
        const d = A.exportData(u.username);
        const blob = new Blob([JSON.stringify(d, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = 'rarita-capo-dati.json'; a.click();
        URL.revokeObjectURL(url);
      });
      div.appendChild(exp);
      const del = el('button', { class: 'ghost', text: 'Elimina account' });
      del.style.marginLeft = '8px';
      del.addEventListener('click', () => {
        const pw = prompt('Inserisci la password per confermare l\'eliminazione:');
        if (pw === null) return;
        const r = A.deleteAccount(u.username, pw);
        alert(r.msg);
        if (r.ok) renderAccount();
      });
      div.appendChild(del);
      area.appendChild(div);
      $('#favArea').classList.remove('hidden');
      renderFavs(u);
    } else {
      $('#favArea').classList.add('hidden');
      // login/register forms
      const card = el('div', { class: 'card' });
      card.innerHTML = '<h3>Login</h3>';
      const lbox = el('div', { class: 'authbox' });
      const lu = el('input', { type: 'text', placeholder: 'Username' });
      const lp = el('input', { type: 'password', placeholder: 'Password' });
      const lbtn = el('button', { class: 'primary', text: 'Entra' });
      const lmsg = el('div', { class: 'msg hidden' });
      lbtn.addEventListener('click', () => {
        const r = A.login(lu.value, lp.value);
        lmsg.className = 'msg ' + (r.ok ? 'ok' : 'err');
        lmsg.textContent = r.msg;
        lmsg.classList.remove('hidden');
        if (r.ok) renderAccount();
      });
      lbox.appendChild(lu); lbox.appendChild(lp); lbox.appendChild(lbtn); lbox.appendChild(lmsg);
      card.appendChild(lbox);

      const card2 = el('div', { class: 'card' });
      card2.innerHTML = '<h3>Registrati</h3>';
      const rbox = el('div', { class: 'authbox' });
      const ru = el('input', { type: 'text', placeholder: 'Username (min 3)' });
      const rp = el('input', { type: 'password', placeholder: 'Password (min 6)' });
      const rbtn = el('button', { class: 'primary', text: 'Crea account' });
      const rmsg = el('div', { class: 'msg hidden' });
      rbtn.addEventListener('click', () => {
        const r = A.register(ru.value, rp.value);
        rmsg.className = 'msg ' + (r.ok ? 'ok' : 'err');
        rmsg.textContent = r.msg;
        rmsg.classList.remove('hidden');
        if (r.ok) renderAccount();
      });
      rbox.appendChild(ru); rbox.appendChild(rp); rbox.appendChild(rbtn); rbox.appendChild(rmsg);
      card2.appendChild(rbox);

      area.appendChild(card);
      area.appendChild(card2);
    }
  }

  function renderFavs(u) {
    const grid = $('#favGrid');
    grid.innerHTML = '';
    const user = A.current();
    const favs = (user && user.favorites) || [];
    if (favs.length === 0) { grid.innerHTML = '<p>Nessun preferito salvato.</p>'; return; }
    favs.forEach(f => {
      const card = el('div', { class: 'matchcard' });
      card.innerHTML =
        '<div class="mc-name">' + esc(f.name) + '</div>' +
        '<div class="mc-meta">' + esc(f.rarity) + '</div>' +
        '<div class="mc-price">' + f.price[0] + ' € – ' + f.price[1] + ' €</div>';
      const del = el('button', { class: 'ghost', text: 'Rimuovi' });
      del.style.marginTop = '8px';
      del.addEventListener('click', () => { A.removeFavorite(f.id); renderFavs(A.current()); });
      card.appendChild(del);
      grid.appendChild(card);
    });
  }

  // init
  renderCatalog();
})();
