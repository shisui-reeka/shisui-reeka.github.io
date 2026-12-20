/* れーかの研究ノート ランキング（Supabase RPC）。記録は各ゲームの「ベスト更新」のときだけ送る */
(function(){
  var SB = 'https://uglxilcwbgqoofnzngux.supabase.co/rest/v1/rpc/', KEY = 'sb_publishable_R83zSq90hslRd5jl04sIPg_hZlLxfRC';
  var LS; try { LS = window.localStorage; } catch (e) {} if (!LS) LS = { getItem: function(){ return null; }, setItem: function(){} };
  function g(k){ try { return LS.getItem(k); } catch (e) { return null; } }
  function s(k, v){ try { LS.setItem(k, v); } catch (e) {} }
  function rpc(fn, body){
    return fetch(SB + fn, { method: 'POST', headers: { 'apikey': KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) })
      .then(function(r){ return r.json().catch(function(){ return null; }).then(function(d){ if (!r.ok) throw new Error((d && d.message) || 'server'); return d; }); });
  }
  function uid(){
    var u = g('reeka_rank_uid');
    if (!u || u.length < 8){
      u = ''; for (var i = 0; i < 4; i++) u += ((Math.random() * 4294967296) >>> 0).toString(36);
      u = 'u' + u + Date.now().toString(36); s('reeka_rank_uid', u);
    }
    return u;
  }
  function name(){ return (g('reeka_rank_name') || '').slice(0, 12); }
  function setName(n){
    n = String(n || '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 12); s('reeka_rank_name', n);
    return rpc('reeka_rank_rename', { p_uid: uid(), p_name: n });
  }
  function submit(game, v, v2){
    v = Math.round(+v); if (!(v > 0)) return Promise.resolve(null);
    return rpc('reeka_rank_submit', { p_uid: uid(), p_game: game, p_name: name(), p_v: v, p_v2: Math.max(0, Math.round(+v2 || 0)) }).catch(function(){ return null; });
  }
  function get(game){ return rpc('reeka_rank_get', { p_game: game, p_uid: uid() }); }
  // 順位の一行（結果画面に出す）
  function note(el, res){
    if (!el || !res || !res.me) return;
    el.hidden = false; el.textContent = '';
    el.appendChild(document.createTextNode('いま ' + res.me.r + '位／' + res.total + '人中。 '));
    var a = document.createElement('a'); a.href = 'rank.html'; a.textContent = 'ランキングを見る'; el.appendChild(a);
  }
  // いままでのベストも、はじめてのときにランキングへ入れる（ベストが良いほうだけ残る）
  function syncAll(){
    try { if (window.sessionStorage.getItem('reeka_rank_sync') === '1') return; window.sessionStorage.setItem('reeka_rank_sync', '1'); } catch (e) {}
    function num(k){ return Math.max(0, Math.floor(+g(k) || 0)); }
    var q = [], t = num('reeka_tower_best'), m = num('reeka_gattai_best');
    if (t) q.push(['tower', t, 0]); if (m) q.push(['gattai', m, 0]);
    q.reduce(function(p, a){ return p.then(function(){ return submit(a[0], a[1], a[2]); }); }, Promise.resolve());
  }
  window.RKR = { submit: submit, get: get, name: name, setName: setName, note: note, syncAll: syncAll, uid: uid };
})();
