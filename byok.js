/* AI key bar (bring-your-own Gemini key) for the public GitHub Pages build.
   - The public build ships with NO key. A visitor can paste their own key;
     it is saved in this browser's localStorage only and sent only to Google.
   - "Save & test" checks the key against Google's models list and picks a
     current text model that key can use, so calls don't fail on retired names.
   - Every AI call reads the key at call time (window.getGeminiKey), so no reload is needed.
   - Without a key the apps fall back to built-in, clearly labelled demo output. */
(function () {
  var K = 'GEMINI_API_KEY', M = 'GEMINI_MODEL';
  var PREFERRED = ['gemini-3.5-flash-lite', 'gemini-flash-latest', 'gemini-3.6-flash', 'gemini-3.1-flash-lite', 'gemini-3-flash-preview', 'gemini-3.8-flash', 'gemini-2.5-flash-lite', 'gemini-2.5-flash'];
  function get(k) { try { return (localStorage.getItem(k) || '').trim(); } catch (e) { return ''; } }
  function set(k, v) { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) {} }
  window.getGeminiKey = function () { return get(K); };
  window.getGeminiModel = function () { return get(M) || PREFERRED[0]; };
  window.GEMINI_PREFERRED_MODELS = PREFERRED;
  window.__GEMINI_KEY__ = get(K); // legacy readers
  function emit() { window.__GEMINI_KEY__ = get(K); try { window.dispatchEvent(new CustomEvent('gemini-key-changed', { detail: { hasKey: !!get(K) } })); } catch (e) {} paint(); }

  async function testKey(key) {
    var r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200&key=' + encodeURIComponent(key));
    var j = {}; try { j = await r.json(); } catch (e) {}
    if (!r.ok) { var m = (j.error && j.error.message) || ('HTTP ' + r.status); throw new Error(m); }
    var names = (j.models || []).filter(function (x) { return (x.supportedGenerationMethods || []).indexOf('generateContent') >= 0; })
      .map(function (x) { return String(x.name).replace(/^models\//, ''); });
    for (var i = 0; i < PREFERRED.length; i++) if (names.indexOf(PREFERRED[i]) >= 0) return PREFERRED[i];
    var flash = names.filter(function (n) { return /flash/.test(n) && !/image|tts|live|audio|embed/.test(n); });
    return flash[0] || names[0] || PREFERRED[0];
  }

  var root, btn, panel;
  function paint() {
    if (!btn) return;
    var has = !!get(K);
    btn.textContent = has ? '🔑 AI: on' : '🔑 Add AI key';
    btn.style.background = has ? '#14532d' : '#4c1d95';
  }
  function ui() {
    if (root || !document.body) return;
    root = document.createElement('div');
    root.id = 'byok-root';
    root.style.cssText = 'position:fixed;right:12px;bottom:12px;z-index:2147483646;font:13px/1.4 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#e6e8ef';
    btn = document.createElement('button');
    btn.type = 'button'; btn.id = 'byok-btn'; btn.setAttribute('aria-label', 'AI key settings');
    btn.style.cssText = 'all:unset;cursor:pointer;padding:7px 11px;border-radius:999px;color:#fff;font-weight:600;box-shadow:0 4px 18px rgba(0,0,0,.4);border:1px solid rgba(255,255,255,.18)';
    panel = document.createElement('div');
    panel.id = 'byok-panel';
    panel.style.cssText = 'display:none;position:absolute;right:0;bottom:44px;width:min(340px,calc(100vw - 24px));padding:14px;border-radius:12px;background:rgba(12,14,22,.97);border:1px solid rgba(255,255,255,.15);box-shadow:0 10px 40px rgba(0,0,0,.55)';
    panel.innerHTML = '<b style="font-size:14px">Gemini API key</b>' +
      '<p style="margin:6px 0 8px;opacity:.8">Optional. Without a key, AI features use built-in demo output (labelled "demo"). Get a free key at <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener" style="color:#a78bfa">aistudio.google.com</a>. Saved only in this browser.</p>' +
      '<input id="byok-input" type="password" autocomplete="off" placeholder="Paste key (AIza...)" style="box-sizing:border-box;width:100%;padding:8px;border-radius:8px;border:1px solid #444;background:#0b0d14;color:#fff">' +
      '<div style="display:flex;gap:6px;margin-top:8px"><button id="byok-save" type="button" style="flex:1;padding:7px;border-radius:8px;border:0;background:#7c5cff;color:#fff;font-weight:600;cursor:pointer">Save &amp; test</button>' +
      '<button id="byok-clear" type="button" style="padding:7px 10px;border-radius:8px;border:1px solid #555;background:transparent;color:#ddd;cursor:pointer">Remove</button>' +
      '<button id="byok-close" type="button" aria-label="Close" style="padding:7px 10px;border-radius:8px;border:1px solid #555;background:transparent;color:#ddd;cursor:pointer">✕</button></div>' +
      '<div id="byok-status" role="status" style="margin-top:8px;min-height:18px;opacity:.9"></div>';
    root.appendChild(panel); root.appendChild(btn); document.body.appendChild(root);
    var input = panel.querySelector('#byok-input'), status = panel.querySelector('#byok-status');
    function show(msg, ok) { status.textContent = msg; status.style.color = ok === true ? '#86efac' : ok === false ? '#fca5a5' : '#e6e8ef'; }
    btn.onclick = function () {
      var open = panel.style.display !== 'none';
      panel.style.display = open ? 'none' : 'block';
      if (!open) { input.value = get(K); show(get(K) ? 'Key saved. Model: ' + window.getGeminiModel() : 'No key saved. Demo mode.'); input.focus(); }
    };
    panel.querySelector('#byok-close').onclick = function () { panel.style.display = 'none'; };
    panel.querySelector('#byok-clear').onclick = function () { set(K, ''); set(M, ''); input.value = ''; show('Key removed. Demo mode.'); emit(); };
    panel.querySelector('#byok-save').onclick = async function () {
      var v = input.value.trim();
      if (!v) { show('Paste a key first.', false); return; }
      show('Checking key with Google…');
      try { var model = await testKey(v); set(K, v); set(M, model); show('✓ Key works. Using ' + model + '.', true); emit(); }
      catch (e) {
        var msg = String(e && e.message || e);
        if (/Failed to fetch|NetworkError/i.test(msg)) { set(K, v); set(M, ''); show('Saved, but could not reach Google to test it (offline?).', null); emit(); }
        else show('Google rejected this key: ' + msg, false);
      }
    };
    paint();
  }
  window.__setGeminiKey__ = function () { ui(); panel.style.display = 'block'; };
  window.openGeminiKeyPanel = window.__setGeminiKey__;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ui); else ui();
})();
