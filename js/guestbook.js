/* guestbook: la stessa bacheca del sito vecchio (supabase). la chiave è pubblica: cosa si può fare lo decide il database.
   chi scrive riceve un gettone che resta nel suo browser: con quello può correggere o cancellare solo i propri messaggi */
const GB = (() => {
  const API = 'https://tkpojxsvbzqkpvqunhch.supabase.co/rest/v1/', KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRrcG9qeHN2Ynpxa3B2cXVuaGNoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI2Mjk2MTEsImV4cCI6MjA5ODIwNTYxMX0.s5PWO15kt2qSm73jzGFq9G7AnIJ-sh_gaSa3ZCSVq74';
  const MAX = 1000, WAIT = 30000, head = { apikey: KEY, Authorization: 'Bearer ' + KEY };
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const mine = () => get('gb_mine', []).filter(m => m && m.token && m.id != null), token = id => mine().find(m => m.id === id)?.token, forget = id => set('gb_mine', mine().filter(m => m.id !== id));
  const uuid = () => crypto.randomUUID ? crypto.randomUUID() : ([1e7] + -1e3 + -4e3 + -8e3 + -1e11).replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));
  const call = async (path, body, pref) => { const r = await fetch(API + path, body ? { method: 'POST', headers: { ...head, 'Content-Type': 'application/json', ...(pref && { Prefer: pref }) }, body: JSON.stringify(body) } : { headers: head }); if (!r.ok) throw Error(r.status); return pref === 'return=minimal' ? null : r.json(); };
  const el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; return e; };
  const btn = (t, f) => { const b = el('button', 'ga', t); b.type = 'button'; b.onclick = f; return b; };
  const date = s => { const d = new Date(s), p = n => String(n).padStart(2, '0'); return isNaN(d) ? '' : `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())}`; };
  const html = () => `<div class="list gb"><form autocomplete="off" novalidate>
    <p><label for="gba">name</label><input id="gba" maxlength="32" placeholder="anon" spellcheck="false"></p>
    <p><label for="gbm">message</label><textarea id="gbm" rows="4" maxlength="${MAX}" spellcheck="false"></textarea></p>
    <input class="hp" tabindex="-1" aria-hidden="true" autocomplete="off">
    <p class="gf"><span role="status"></span><i>0/${MAX}</i><button class="ga">post →</button></p></form><div class="gl"><p class="gs">loading</p></div></div>`;

  function mount(root, snd, show, fx) {
    let shown = false;
    const q = s => root.querySelector(s), form = q('form'), name = q('#gba'), msg = q('#gbm'), list = q('.gl'), post = q('form .ga'), out = q('[role=status]'), say = t => { out.textContent = t; };
    const count = () => { q('.gf i').textContent = `${msg.value.length}/${MAX}`; }; msg.oninput = count;
    async function load(fresh) {   /* fresh: il messaggio appena scritto, che entra con la sua animazione */
      try { const L = await call('guestbook?select=id,alias,message,created_at&alias=neq.keepalive-bot&order=created_at.desc&limit=500'); if (root.isConnected) list.replaceChildren(...(L.length ? L.map(item) : [el('p', 'gs', 'nothing yet. be the first.')])); if (!shown && root.isConnected) { shown = true; show(list); } else if (fresh != null && root.isConnected) { const a = [...list.children].find(a => a._id === fresh); if (a) fx.born(a); } }
      catch (e) { if (root.isConnected) list.replaceChildren(el('p', 'gs', "couldn't load the messages."), btn('try again', load)); }
    }
    /* tutto ciò che scrivono gli altri entra come testo, mai come html */
    function item(r) {
      const a = el('article'); a._id = r.id; const h = el('p', 'gh'), t = el('p', 'gm', r.message); h.append(el('b', '', r.alias || 'anon'), el('i', '', date(r.created_at))); a.append(h, t); if (!token(r.id)) return a;
      const bar = el('p', 'gx'), act = async (fn, body) => { let ok = false; try { ok = await call('rpc/' + fn, { p_id: r.id, p_token: token(r.id), ...body }); } catch (e) { say("didn't work, try again."); return false; } if (!ok) say("couldn't change that message."); return ok; };
      const rest = () => { t.textContent = r.message; bar.replaceChildren(btn('edit', edit), btn('delete', ask)); };
      const edit = () => { const x = el('textarea'); x.rows = 4; x.maxLength = MAX; x.value = r.message; x.setAttribute('aria-label', 'edit message'); t.replaceChildren(x); x.focus(); bar.replaceChildren(btn('save', async () => { const v = x.value.trim(); if (!v) return; if (await act('gb_edit', { p_message: v })) { const was = r.message, h = a.offsetHeight; r.message = v; say('saved.'); rest(); if (was !== v) fx.over(a, t, was, h); } }), btn('cancel', rest)); };
      const ask = () => bar.replaceChildren(el('span', '', 'sure?'), btn('yes', async () => { if (await act('gb_delete')) { forget(r.id); say('deleted.'); fx.gone(a); } }), btn('no', rest));
      rest(); a.append(bar); return a;
    }
    form.onsubmit = async e => {
      e.preventDefault(); if (post.disabled) return; const message = msg.value.trim(), alias = name.value.replace(/\s+/g, ' ').replace(/^[ @]+/, '').slice(0, 32).trim() || 'anon';
      if (!message) { say('write something first.'); return msg.focus(); } if (q('.hp').value) return say('posted.');
      const left = WAIT - (Date.now() - get('gb_last', 0)); if (left > 0) return say(`wait ${Math.ceil(left / 1000)}s.`);
      post.disabled = true; say('posting');
      try {
        const edit_token = uuid(), [r] = await call('guestbook?select=id', { alias, message, edit_token }, 'return=representation'); if (r) set('gb_mine', [...mine(), { id: r.id, token: edit_token, ts: Date.now() }]);
        set('gb_last', Date.now()); form.reset(); count(); say('posted.'); snd(); await load(r?.id);
      } catch (x) { say("didn't post, try again."); } finally { post.disabled = false; }
    };
    load();
  }
  return { html, mount };
})();
