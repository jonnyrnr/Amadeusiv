/* Demo mode / bring-your-own-key for the public GitHub Pages build.
   AI features call Google Gemini directly from the browser, so the public
   build ships with NO key. Visitors can paste their own key; it is kept only
   in this browser's localStorage and never sent anywhere except Google. */
(function () {
  var K = 'GEMINI_API_KEY';
  var key = '';
  try { key = localStorage.getItem(K) || ''; } catch (e) {}
  window.__GEMINI_KEY__ = key;
  window.__setGeminiKey__ = function () {
    var v = prompt('Paste a Google Gemini API key (free at aistudio.google.com/apikey).\nIt is stored only in this browser.', key || '');
    if (v === null) return;
    try { v.trim() ? localStorage.setItem(K, v.trim()) : localStorage.removeItem(K); } catch (e) {}
    location.reload();
  };
  if (key) return;
  function bar() {
    if (sessionStorage.getItem('byok-dismissed')) return;
    var d = document.createElement('div');
    d.setAttribute('role', 'status');
    d.style.cssText = 'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:2147483647;' +
      'display:flex;gap:12px;align-items:center;padding:10px 14px;border-radius:12px;' +
      'background:rgba(12,14,22,.92);color:#e6e8ef;border:1px solid rgba(255,255,255,.12);' +
      'font:13px/1.35 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.45);' +
      'backdrop-filter:blur(8px);max-width:calc(100vw - 32px)';
    d.innerHTML = '<span>⚡ <b>Live demo</b> · AI features run on your own Gemini key.</span>' +
      '<button style="all:unset;white-space:nowrap;cursor:pointer;padding:5px 10px;border-radius:8px;background:#7c5cff;color:#fff;font-weight:600">Add key</button>' +
      '<button aria-label="Dismiss" style="all:unset;cursor:pointer;opacity:.6;padding:0 4px">✕</button>';
    var b = d.querySelectorAll('button');
    b[0].onclick = window.__setGeminiKey__;
    b[1].onclick = function () { sessionStorage.setItem('byok-dismissed', '1'); d.remove(); };
    document.body.appendChild(d);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bar); else bar();
})();
