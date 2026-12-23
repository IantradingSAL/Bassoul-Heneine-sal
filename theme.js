// ═══════════════════════════════════════════════════════════════
//  theme.js — companion of theme.css, BMW / MINI warranty pages only (load in <head>, no defer).
//  1) Takes decorative emojis out of the interface text on screen.
//     An emoji that is the ONLY content of a button or table cell is
//     replaced by a word, a symbol or a plain icon, never just lost.
//  2) Gives Chart.js charts the shared palette.
//  Display only: data, exports, emails and report windows are not
//  touched. Text inside [data-keep-emoji], chat bubbles, editable
//  fields and e-mail previews is left as people wrote it.
// ═══════════════════════════════════════════════════════════════
(function () {
  'use strict'

  // ── design switch: "View previous design" / "View new design" ──
  // The choice is kept in this browser only; everyone else keeps the new design.
  var KEY = 'bmw_design', OLD = false
  try { OLD = localStorage.getItem(KEY) === 'old' } catch (e) {}
  window.BMW_OLD_DESIGN = OLD
  if (OLD) { var css = document.querySelector('link[href^="theme.css"]'); if (css) css.remove() }
  function addSwitch () {
    var b = document.createElement('button'), help = document.querySelector('.help-btn')
    var st = document.createElement('style'); st.textContent = '@media print{#designSwitch{display:none!important}}'; document.head.appendChild(st)
    b.type = 'button'; b.id = 'designSwitch'; b.className = 'help-btn'
    b.textContent = OLD ? 'View new design' : 'View previous design'
    b.title = 'Compare the two designs. Only this browser changes; the numbers are the same in both.'
    b.onclick = function () {
      try {
        localStorage.setItem(KEY, OLD ? 'new' : 'old')
        var a = document.querySelector('.si.active[data-page]'); if (a) sessionStorage.setItem('bmw_design_page', a.dataset.page)
      } catch (e) {}
      location.reload()
    }
    if (help) help.insertAdjacentElement('afterend', b)
    else {
      b.className = ''
      b.style.cssText = 'position:fixed;right:18px;bottom:18px;z-index:150;padding:9px 14px;border:1px solid #c9d0d9;border-radius:6px;background:#fff;color:#1f4e8c;font:600 12px system-ui,sans-serif;cursor:pointer;box-shadow:0 3px 10px rgba(20,30,45,.15)'
      document.body.appendChild(b)
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addSwitch); else addSwitch()
  // come back to the tab that was open before the switch
  window.addEventListener('load', function () {
    try {
      var p = sessionStorage.getItem('bmw_design_page'); sessionStorage.removeItem('bmw_design_page')
if (!p) return
      // the page wires its menu only after sign-in is checked, so try until the tab opens
      var left = 50, t = setInterval(function () {
        var s = document.querySelector('.si[data-page="' + p + '"]')
        if (!s || s.classList.contains('active') || !left--) return clearInterval(t)
        s.click()
      }, 200)
    } catch (e) {}
  })
  if (OLD) return
  var ONE = '(?:[\\u{1F1E6}-\\u{1F1FF}]{2}|[\\u{1F300}-\\u{1FAFF}\\u2600-\\u2604\\u2607-\\u2712\\u2728\\u2705\\u274C\\u2753\\u2757\\u2795\\u2796\\u23E9-\\u23F3\\u231A\\u231B\\u2B50\\u26D4](?:[\\uFE0F\\u{1F3FB}-\\u{1F3FF}]|\\u200D[\\u{1F300}-\\u{1FAFF}\\u2600-\\u27BF])*)'
  // ink-only signs stay: ✓ ✔ ✕ ✗ ✎ ☰
  var HAS = new RegExp(ONE, 'u'), ALL = new RegExp(ONE + '\\s*', 'gu')
  var INK = /^[\u2713-\u2718\u270E\u2630]/
  var SKIP = 'script,style,noscript,textarea,[contenteditable="true"],[data-keep-emoji],.msg-bubble,[id^="email-preview"]'
  var ACT = 'button,a,summary,[role="button"],[onclick]'
  var svg = function (p) { return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>') + '")' }
  var ICON = {
    '🔔': svg('<path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7 2.5 7h-17S6 15 6 9M10 20a2.2 2.2 0 0 0 4 0"/>'),
    '💬': svg('<path d="M4 5h16v11H10l-5 4v-4H4z"/>'),
    '🔍': svg('<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>')
  }
  var WORD = { '✏': 'Edit', '🗑': 'Delete', '💾': 'Save', '👁': 'View', '🔄': 'Refresh', '❓': '?' }
  var SIGN = { '✅': '✓', '❌': '✕', '⚠': '!', '⏳': 'Pending', '⭐': '★' }
  var base = function (e) { return e.replace(/\uFE0F/g, '').trim() }
  var wrote = new WeakMap()

  function strip (s) {
    return s.replace(/\u2B07\uFE0F?/g, '↓').replace(/\u2B06\uFE0F?/g, '↑')
      .replace(/⭐(?=⭐|\s*\d)|(⭐)(?<=⭐⭐|\d\s*⭐)/gu, '★')
      .replace(ALL, function (m) { return INK.test(m) ? m : '' })
  }
  var changes = function (s) { return /[\u2B06\u2B07]/.test(s) || (HAS.test(s) && strip(s) !== s) }
  var words = function (el) { return /[\p{L}\p{N}]/u.test(strip(el.textContent)) }

  function setText (n, t) { wrote.set(n, t); n.data = t }

  function doText (n) {
    var p = n.parentElement
    if (!p || wrote.get(n) === n.data) return
    var s = n.data
    if (!changes(s)) {
      if (/\S/.test(s)) {                       // real text arrived: undo earlier hiding
        for (var h = p, i = 0; h && i < 3; h = h.parentElement, i++) h.classList.remove('th-hide')
        var lb = p.closest('[data-th-label]'); if (lb) lb.removeAttribute('data-th-label')
      }
      return
    }
    if (p.closest(SKIP)) return
    // access.js decides from the label what a view-only user may press:
    // keep the label exactly as the page wrote it.
    var b = p.closest('button'); if (b && !b.dataset.thLabel) b.dataset.thLabel = b.textContent
    if (p.tagName === 'OPTION') { if (!p.hasAttribute('value')) p.setAttribute('value', p.value); setText(n, strip(s).trim() || s); return }
    var out = strip(s)
    if (/\S/.test(out)) {
      p.classList.remove('th-hide')
      setText(n, /^\s/.test(s) || !n.previousSibling ? out : out.replace(/^\s*/, ' ')); return
    }
    var e = base(s), act = p.closest(ACT), cell = p.closest('td,th,.badge,.bdg')
    var bare = act && !/\p{L}/u.test(strip(act.textContent))
    if (bare || (cell && !words(cell))) {
      if (bare && ICON[e]) { var ic = document.createElement('span'); ic.className = 'th-ic'; ic.style.setProperty('--i', ICON[e]); setText(n, ''); p.insertBefore(ic, n); return }
      var w = (bare && WORD[e]) || SIGN[e] || WORD[e]
      if (w) { setText(n, w); return }
      var g = document.createElement('span'); g.className = 'th-g'; g.dataset.keepEmoji = ''; g.textContent = s; p.replaceChild(g, n); return
    }
    setText(n, '')
    // hide the now empty icon box (and an empty wrapper around it)
    for (var k = 0; k < 2 && p && p !== act && p !== cell && p !== document.body; k++, p = p.parentElement) {
      if (/\S/.test(p.textContent) || p.querySelector('img,svg,canvas,input,select,button,.th-ic')) break
      p.classList.add('th-hide')
    }
  }
  function doEl (root) {
    if (root.nodeType === 3) return doText(root)
    if (root.nodeType !== 1 || root.matches(SKIP)) return
    var w = document.createTreeWalker(root, 4), list = [], n
    while ((n = w.nextNode())) list.push(n)
    list.forEach(doText)
    var ph = root.querySelectorAll('[placeholder]')
    ;[root].concat([].slice.call(ph)).forEach(function (x) {
      var v = x.getAttribute('placeholder'); if (v && changes(v)) x.setAttribute('placeholder', strip(v).trim())
    })
  }

  // ── charts ──
  var MAP = { '2563eb': '1f4e8c', '1c69d4': '1f4e8c', '3b5fe2': '1f4e8c', '3b82f6': '1f4e8c', 'ff6b35': '1f4e8c', '0ea5e9': '8fa9c9', '06b6d4': '5b7fa8', '8b5cf6': '4a5a6e', '7c3aed': '4a5a6e', '6366f1': '4a5a6e', 'f59e0b': 'c3a25a', 'facc15': 'c3a25a', 'eab308': 'c3a25a', '10b981': '6f9a84', '16a34a': '6f9a84', '14b8a6': '6f9a84', 'f43f5e': 'a3262e', 'e11d48': 'a3262e', 'dc2626': 'a3262e', 'ef4444': 'a3262e' }
  function col (c) {
    if (Array.isArray(c)) return c.map(col)
    if (typeof c !== 'string') return c
    var m = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(c)
    if (m) { var t = MAP[m[1].toLowerCase()]; return t ? '#' + t + (m[2] || '') : c }
    m = /^rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)\s*(?:[,/]\s*([\d.]+)\s*)?\)$/.exec(c)
    if (m) {
      var hx = [1, 2, 3].map(function (i) { return (+m[i]).toString(16).padStart(2, '0') }).join(''), r = MAP[hx]
      if (r) return 'rgba(' + [0, 2, 4].map(function (i) { return parseInt(r.substr(i, 2), 16) }).join(',') + ',' + (m[4] || 1) + ')'
    }
    return c
  }
  var done = false
  function charts () {
    if (done || !window.Chart || !window.Chart.register) return
    done = true
    window.Chart.register({ id: 'thPalette', beforeUpdate: function (ch) {
      ch.data.datasets.forEach(function (d) {
        ['backgroundColor', 'borderColor', 'pointBackgroundColor', 'pointBorderColor', 'hoverBackgroundColor'].forEach(function (k) { if (d[k]) d[k] = col(d[k]) })
      })
    } })
  }

  new MutationObserver(function (ms) {
    charts()
    ms.forEach(function (m) {
      if (m.type === 'characterData') doText(m.target)
      else if (m.type === 'attributes') { var v = m.target.getAttribute('placeholder'); if (v && changes(v)) m.target.setAttribute('placeholder', strip(v).trim()) }
      else m.addedNodes.forEach(function (n) { if (n.isConnected) doEl(n) })
    })
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['placeholder'] })
})()
