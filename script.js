// ══════════════════════════════════════════════════════════
//  Teasy Website Editor — Main Script
//  Key fixes vs previous version:
//  1. Undo/redo: synchronous DOM-snapshot approach (no race conditions)
//  2. Image replacement: works with any <img>, stores as data URL
//  3. propertiesForm: single display toggle, no class conflict
//  4. Element tree: clicks actually trigger full selection
//  5. iframe sandbox removed (blocked postMessage in some browsers)
// ══════════════════════════════════════════════════════════

// ────────────────────────────────────────────────────────
//  DEMO HTML
// ────────────────────────────────────────────────────────
const DEMO_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:'Segoe UI',system-ui,sans-serif;color:#1f2937;line-height:1.6}
nav{background:#fff;padding:16px 40px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #e5e7eb;position:sticky;top:0;z-index:10}
.logo{font-size:22px;font-weight:800;color:#6366f1}
.nav-links a{color:#6b7280;text-decoration:none;margin-left:24px;font-size:15px;font-weight:500}
.nav-cta{background:#6366f1;color:#fff;padding:9px 22px;border-radius:8px;font-size:14px;font-weight:600;text-decoration:none}
.hero{background:linear-gradient(135deg,#6366f1 0%,#8b5cf6 100%);color:#fff;padding:100px 40px;text-align:center}
.hero h1{font-size:52px;font-weight:800;margin-bottom:18px;letter-spacing:-1.5px}
.hero p{font-size:20px;opacity:0.9;margin-bottom:36px;max-width:560px;margin-left:auto;margin-right:auto}
.btn-white{background:#fff;color:#6366f1;padding:15px 40px;border-radius:50px;font-size:17px;font-weight:700;border:none;cursor:pointer;display:inline-block;text-decoration:none;box-shadow:0 4px 14px rgba(0,0,0,0.15)}
.btn-outline{background:transparent;color:#fff;padding:15px 32px;border-radius:50px;font-size:17px;font-weight:600;border:2px solid rgba(255,255,255,0.5);cursor:pointer;display:inline-block;margin-left:12px;text-decoration:none}
.hero-btns{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}
.features{padding:90px 40px;background:#fff;text-align:center}
.features h2{font-size:38px;font-weight:700;margin-bottom:54px;color:#111827}
.feature-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:28px;max-width:1100px;margin:0 auto}
.card{padding:36px 28px;border-radius:16px;background:#f9fafb;border:1px solid #e5e7eb;transition:transform 0.2s,box-shadow 0.2s}
.card:hover{transform:translateY(-4px);box-shadow:0 12px 32px rgba(0,0,0,0.08)}
.card-icon{font-size:36px;margin-bottom:18px;display:block}
.card h3{font-size:20px;font-weight:700;margin-bottom:10px;color:#111827}
.card p{color:#6b7280;font-size:15px;line-height:1.7}
.testimonials{padding:90px 40px;background:#f9fafb;text-align:center}
.testimonials h2{font-size:38px;font-weight:700;margin-bottom:54px;color:#111827}
.tgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;max-width:1100px;margin:0 auto}
.tcard{background:#fff;padding:32px;border-radius:16px;box-shadow:0 2px 16px rgba(0,0,0,0.05);text-align:left}
.tcard blockquote{font-style:italic;color:#4b5563;margin-bottom:20px;font-size:15px;line-height:1.7}
.tcard .name{font-weight:700;color:#111827;font-size:14px}
.tcard .role{color:#9ca3af;font-size:13px;margin-top:2px}
.cta-section{padding:90px 40px;text-align:center;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff}
.cta-section h2{font-size:40px;font-weight:700;margin-bottom:16px}
.cta-section p{font-size:18px;opacity:0.9;margin-bottom:32px;max-width:500px;margin-left:auto;margin-right:auto}
footer{padding:32px 40px;text-align:center;background:#111827;color:#9ca3af}
footer a{color:#d1d5db;text-decoration:none;margin:0 14px;font-size:14px}
footer p{font-size:13px;margin-top:12px}
img.hero-img{width:100%;max-width:700px;border-radius:16px;margin-top:40px;box-shadow:0 20px 60px rgba(0,0,0,0.3)}
@media(max-width:760px){
nav{padding:12px 16px;flex-wrap:wrap;gap:8px 12px}
.nav-links{order:3;width:100%}
.nav-links a{margin:0 16px 0 0;font-size:14px}
.nav-cta{padding:8px 16px;font-size:13px}
.hero{padding:56px 20px}
.hero h1{font-size:34px;letter-spacing:-1px}
.hero p{font-size:17px;margin-bottom:28px}
.btn-white,.btn-outline{padding:13px 26px;font-size:16px}
.features,.testimonials,.cta-section{padding:56px 20px}
.features h2,.testimonials h2{font-size:28px;margin-bottom:32px}
.cta-section h2{font-size:30px}
.feature-grid,.tgrid{grid-template-columns:1fr}
footer{padding:28px 16px}
footer a{display:inline-block;margin:4px 10px}
}
</style>
</head>
<body>
<nav>
  <span class="logo">Launchly</span>
  <div class="nav-links">
    <a href="#">Features</a>
    <a href="#">Pricing</a>
    <a href="#">About</a>
  </div>
  <a href="#" class="nav-cta">Get Started Free</a>
</nav>
<section class="hero">
  <h1>Build Something Amazing</h1>
  <p>Create beautiful, professional websites in minutes. No coding, no confusion — just results.</p>
  <div class="hero-btns">
    <a href="#" class="btn-white">Start for Free</a>
    <a href="#" class="btn-outline">Watch Demo</a>
  </div>
  <img class="hero-img" src="https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?w=1200&q=80" alt="Website builder preview">
</section>
<section class="features">
  <h2>Everything You Need to Succeed</h2>
  <div class="feature-grid">
    <div class="card"><span class="card-icon">⚡</span><h3>Lightning Fast</h3><p>Optimized infrastructure that makes your website load instantly, keeping every visitor engaged.</p></div>
    <div class="card"><span class="card-icon">🎨</span><h3>Beautiful Design</h3><p>Professionally designed templates that make your brand shine and stand out from competitors.</p></div>
    <div class="card"><span class="card-icon">🛡️</span><h3>Secure & Reliable</h3><p>Enterprise-grade security with a 99.9% uptime guarantee. Your website is always safe and live.</p></div>
  </div>
</section>
<section class="testimonials">
  <h2>What Our Customers Say</h2>
  <div class="tgrid">
    <div class="tcard"><blockquote>"This completely transformed our online presence. We went from zero to a stunning website in just one afternoon!"</blockquote><div class="name">Sarah Johnson</div><div class="role">CEO, TechStart Inc.</div></div>
    <div class="tcard"><blockquote>"I'm not technical at all but I built a gorgeous website for my bakery. My customers absolutely love it!"</blockquote><div class="name">Maria Garcia</div><div class="role">Owner, Sweet Delights</div></div>
    <div class="tcard"><blockquote>"The best tool I've ever used. Intuitive, fast, and results that look like a professional agency made them."</blockquote><div class="name">David Chen</div><div class="role">Freelance Designer</div></div>
  </div>
</section>
<section class="cta-section">
  <h2>Ready to Get Started?</h2>
  <p>Join thousands of happy users who have already built their dream websites.</p>
  <a href="#" class="btn-white">Start Your Free Trial Today</a>
</section>
<footer>
  <div><a href="#">About</a><a href="#">Privacy</a><a href="#">Terms</a><a href="#">Contact</a></div>
  <p>© 2024 Launchly. All rights reserved.</p>
</footer>
</body>
</html>`;

// ────────────────────────────────────────────────────────
//  FONTS
// ────────────────────────────────────────────────────────
const FONT_OPTIONS = [
    { value: '', label: 'Keep Current Font' },
    { value: 'Arial, sans-serif', label: 'Arial' },
    { value: 'Helvetica, sans-serif', label: 'Helvetica' },
    { value: 'Verdana, sans-serif', label: 'Verdana' },
    { value: 'Tahoma, sans-serif', label: 'Tahoma' },
    { value: 'Georgia, serif', label: 'Georgia' },
    { value: "'Times New Roman', serif", label: 'Times New Roman' },
    { value: "'Courier New', monospace", label: 'Courier New (Code)' },
    { value: 'Inter, sans-serif', label: 'Inter (Modern)' },
    { value: 'Roboto, sans-serif', label: 'Roboto' },
    { value: "'Open Sans', sans-serif", label: 'Open Sans' },
    { value: 'Lato, sans-serif', label: 'Lato' },
    { value: 'Poppins, sans-serif', label: 'Poppins' },
    { value: 'Montserrat, sans-serif', label: 'Montserrat' },
    { value: "'Playfair Display', serif", label: 'Playfair Display (Elegant)' },
    { value: 'Merriweather, serif', label: 'Merriweather' },
    { value: "'Nunito', sans-serif", label: 'Nunito (Friendly)' },
];

// ────────────────────────────────────────────────────────
//  SCRIPT INJECTED INTO IFRAME
//  Fix: no e.preventDefault() on click so links/buttons still work visually
//  Fix: image click is detected and sent as type 'img' separately
// ────────────────────────────────────────────────────────
const IFRAME_SCRIPT = `
(function(){
  var VEID = 'data-ve-id';
  var sel  = null; // selected ve-id string
  var editing = false;
  var lastTouch = 0, lastTapAt = 0, lastTapId = null;

  // Tooltip label
  var tip = document.createElement('div');
  tip.setAttribute('data-ve-inject','true');
  tip.style.cssText = [
    'position:fixed','z-index:2147483647',
    'background:#6366f1','color:#fff',
    'font-size:10px','font-weight:700',
    'padding:2px 8px','border-radius:5px',
    'pointer-events:none','display:none',
    'font-family:system-ui,sans-serif',
    'white-space:nowrap',
    'box-shadow:0 2px 8px rgba(99,102,241,0.4)',
    'letter-spacing:0.03em'
  ].join(';');
  document.body.appendChild(tip);

  // Assign unique IDs to every element
  var counter = 0;
  document.body.querySelectorAll('*').forEach(function(el){
    if(!el.hasAttribute(VEID) && !el.hasAttribute('data-ve-inject') && el !== tip){
      el.setAttribute(VEID, String(counter++));
    }
  });

  // Give a freshly cloned element (and everything inside it) brand-new ids
  function reid(el){
    el.setAttribute(VEID, String(counter++));
    el.querySelectorAll('*').forEach(function(c){
      if(!c.hasAttribute('data-ve-inject')) c.setAttribute(VEID, String(counter++));
    });
  }

  function closest(el){
    while(el && el !== document.documentElement){
      if(el.hasAttribute && el.hasAttribute(VEID)) return el;
      el = el.parentElement;
    }
    return null;
  }

  function deselect(){
    if(sel !== null){
      var prev = document.querySelector('['+VEID+'="'+sel+'"]');
      if(prev){ prev.classList.remove('ve-sel','ve-hov'); }
    }
    sel = null;
  }

  function getCleanClass(el){
    if(typeof el.className !== 'string') return '';
    return el.className.replace(/\\bve-sel\\b|\\bve-hov\\b/g,'').trim().split(/\\s+/).filter(Boolean)[0]||'';
  }

  function collectInfo(el){
    var cs  = window.getComputedStyle(el);
    var cls = getCleanClass(el);
    var isImg  = el.tagName === 'IMG';
    var isLink = el.tagName === 'A';
    // Text: only if element has a single text node
    var txt = '';
    var kids = Array.from(el.childNodes).filter(function(n){ return n.nodeType === 3 && n.textContent.trim(); });
    if(!isImg){
      if(el.childNodes.length === 1 && kids.length === 1) txt = el.textContent.trim();
      else if(el.children.length === 0) txt = el.textContent.trim();
    }
    // Can the text be safely replaced from the side panel?  Only when the element holds no child elements.
    var textEditable = !isImg && (el.children.length === 0 || (el.childNodes.length === 1 && kids.length === 1));
    var r = el.getBoundingClientRect();
    return {
      veId: el.getAttribute(VEID),
      tagName: el.tagName,
      className: cls,
      textContent: txt,
      textEditable: textEditable,
      isImage: isImg,
      imageSrc: isImg ? el.getAttribute('src')||'' : '',
      isLink: isLink,
      linkHref: isLink ? (el.getAttribute('href')||'') : '',
      rect: { top: r.top, bottom: r.bottom, height: r.height },
      styles:{
        fontFamily: cs.fontFamily,
        fontSize: cs.fontSize,
        fontWeight: cs.fontWeight,
        lineHeight: cs.lineHeight,
        textAlign: cs.textAlign,
        color: cs.color,
        backgroundColor: cs.backgroundColor,
        paddingTop: cs.paddingTop, paddingRight: cs.paddingRight,
        paddingBottom: cs.paddingBottom, paddingLeft: cs.paddingLeft,
        marginTop: cs.marginTop, marginRight: cs.marginRight,
        marginBottom: cs.marginBottom, marginLeft: cs.marginLeft,
        borderRadius: cs.borderRadius,
        borderColor: cs.borderColor,
        borderWidth: cs.borderWidth,
        opacity: cs.opacity,
        width: cs.width, height: cs.height
      }
    };
  }

  function selectEl(el, scroll){
    deselect();
    sel = el.getAttribute(VEID);
    el.classList.add('ve-sel');
    el.classList.remove('ve-hov');
    tip.style.display = 'none';
    if(scroll) el.scrollIntoView({ behavior:'smooth', block:'center' });
    window.parent.postMessage({ type:'elementSelected', data: collectInfo(el) }, '*');
  }

  // Inline text editing (double-click on a computer, double-tap on a phone)
  function startEdit(el){
    if(editing || !el) return;
    if(['IMG','INPUT','SELECT','TEXTAREA','BR','HR','IFRAME'].includes(el.tagName)) return;
    editing = true;
    var had = el.getAttribute('contenteditable');
    el.contentEditable = 'true';
    el.focus();
    try {
      var range = document.createRange();
      range.selectNodeContents(el);
      var s = window.getSelection();
      s.removeAllRanges();
      s.addRange(range);
    } catch(err){}
    function done(){
      if(had === null) el.removeAttribute('contenteditable'); else el.setAttribute('contenteditable', had);
      editing = false;
      el.removeEventListener('blur', done);
      window.parent.postMessage({ type:'textEdited', data:{ veId: el.getAttribute(VEID), html: el.innerHTML }}, '*');
    }
    el.addEventListener('blur', done);
    el.addEventListener('keydown', function ek(ev){
      if(ev.key === 'Escape'){ el.blur(); el.removeEventListener('keydown',ek); }
    });
  }

  function skipNode(n){
    return !!n && (n.hasAttribute('data-ve-inject') || n.tagName === 'SCRIPT' || n.tagName === 'STYLE');
  }

  function replaceText(text, find, rep, matchCase){
    var hay = matchCase ? text : text.toLowerCase();
    var needle = matchCase ? find : find.toLowerCase();
    var out = '', i = 0, count = 0, j;
    if(!needle) return { text: text, count: 0 };
    while((j = hay.indexOf(needle, i)) !== -1){
      out += text.slice(i, j) + rep;
      i = j + needle.length;
      count++;
    }
    out += text.slice(i);
    return { text: out, count: count };
  }

  // Hover
  document.addEventListener('mouseover', function(e){
    if(editing) return;
    var el = closest(e.target);
    if(!el || el === tip) return;
    if(el.getAttribute(VEID) !== sel) el.classList.add('ve-hov');
    var r = el.getBoundingClientRect();
    tip.textContent = el.tagName.toLowerCase() + (getCleanClass(el) ? '.'+getCleanClass(el) : '');
    tip.style.display = 'block';
    tip.style.left = Math.max(4, r.left) + 'px';
    tip.style.top  = Math.max(4, r.top - 22) + 'px';
  }, true);

  document.addEventListener('mouseout', function(e){
    if(editing) return;
    var el = closest(e.target);
    if(el) el.classList.remove('ve-hov');
    tip.style.display = 'none';
  }, true);

  document.addEventListener('touchend', function(){ lastTouch = Date.now(); }, true);

  // Click / tap = select.  Two quick taps on the same element = edit its text.
  document.addEventListener('click', function(e){
    if(editing) return;
    e.preventDefault();
    e.stopPropagation();
    var el = closest(e.target);
    if(!el) return;
    var now = Date.now();
    var id = el.getAttribute(VEID);
    var isTouch = (now - lastTouch) < 700;
    if(isTouch && lastTapId === id && (now - lastTapAt) < 450){
      lastTapId = null;
      startEdit(el);
      return;
    }
    lastTapId = id;
    lastTapAt = now;
    selectEl(el, false);
  }, true);

  // Double-click = inline text edit
  document.addEventListener('dblclick', function(e){
    e.preventDefault(); e.stopPropagation();
    startEdit(closest(e.target));
  }, true);

  // Commands from parent
  window.addEventListener('message', function(e){
    var msg = e.data;
    if(!msg || !msg.type) return;
    function getEl(id){ return document.querySelector('['+VEID+'="'+id+'"]'); }
    var el;

    if(msg.type === 'applyStyle'){
      el = getEl(msg.veId);
      if(el){ el.style[msg.property] = msg.value; }
    }
    if(msg.type === 'setTextContent'){
      el = getEl(msg.veId);
      if(el) el.textContent = msg.textContent;
    }
    if(msg.type === 'setImageSrc'){
      el = getEl(msg.veId);
      if(el && el.tagName === 'IMG'){ el.src = msg.src; el.removeAttribute('srcset'); }
    }
    if(msg.type === 'setLinkHref'){
      el = getEl(msg.veId);
      if(el && el.tagName === 'A') el.setAttribute('href', msg.href);
    }
    if(msg.type === 'removeElement'){
      el = getEl(msg.veId);
      if(el){ el.style.transition='opacity 0.25s'; el.style.opacity='0'; setTimeout(function(){ el.remove(); }, 280); }
    }
    if(msg.type === 'deselectAll'){
      deselect();
    }
    if(msg.type === 'requestHTML'){
      window.parent.postMessage({ type:'htmlResponse', html: document.documentElement.outerHTML }, '*');
    }
    if(msg.type === 'scrollTo'){
      el = getEl(msg.veId);
      if(el) el.scrollIntoView({ behavior:'smooth', block:'center' });
    }
    if(msg.type === 'triggerSelect'){
      el = getEl(msg.veId);
      if(el) selectEl(el, true);
    }
    if(msg.type === 'selectParent'){
      el = getEl(msg.veId);
      var p = el ? closest(el.parentElement) : null;
      if(p) selectEl(p, false);
      else window.parent.postMessage({ type:'notice', text:'This is already the outermost block' }, '*');
    }
    if(msg.type === 'duplicateElement'){
      el = getEl(msg.veId);
      if(el && el.parentNode){
        var clone = el.cloneNode(true);
        clone.classList.remove('ve-sel','ve-hov');
        clone.querySelectorAll('.ve-sel,.ve-hov').forEach(function(c){ c.classList.remove('ve-sel','ve-hov'); });
        el.parentNode.insertBefore(clone, el.nextSibling);
        reid(clone);
        selectEl(clone, false);
        window.parent.postMessage({ type:'structureChanged', label:'Duplicate element' }, '*');
      }
    }
    if(msg.type === 'moveElement'){
      el = getEl(msg.veId);
      if(el && el.parentNode){
        var up = msg.dir < 0;
        var sib = up ? el.previousElementSibling : el.nextElementSibling;
        while(skipNode(sib)) sib = up ? sib.previousElementSibling : sib.nextElementSibling;
        if(!sib){
          window.parent.postMessage({ type:'notice', text: up ? 'Already the first item in this section' : 'Already the last item in this section' }, '*');
        } else {
          if(up) sib.parentNode.insertBefore(el, sib);
          else sib.parentNode.insertBefore(el, sib.nextSibling);
          selectEl(el, false);
          window.parent.postMessage({ type:'structureChanged', label: up ? 'Move earlier' : 'Move later' }, '*');
        }
      }
    }
    if(msg.type === 'findReplace'){
      var total = 0, nodes = [], n;
      var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
      while((n = walker.nextNode())){
        var par = n.parentNode;
        if(!par || (par.closest && par.closest('[data-ve-inject]'))) continue;
        if(['SCRIPT','STYLE','NOSCRIPT','TEXTAREA'].includes(par.tagName)) continue;
        nodes.push(n);
      }
      nodes.forEach(function(node){
        var r = replaceText(node.nodeValue, msg.find, msg.replace, msg.matchCase);
        if(r.count){ node.nodeValue = r.text; total += r.count; }
      });
      window.parent.postMessage({ type:'findReplaceDone', count: total }, '*');
    }
  });

  window.parent.postMessage({ type:'iframeReady' }, '*');
})();
`;

// ────────────────────────────────────────────────────────
//  APPLICATION STATE
// ────────────────────────────────────────────────────────
const state = {
    loaded: false,
    selectedVeId: null,
    // Undo/redo: store full clean HTML strings synchronously
    undoStack: [],   // array of strings
    redoStack: [],
    device: 'desktop',  // desktop | tablet | phone
    sheet: null,        // phone layout: which sheet is open
    itab: 'content',    // inspector tab
    fileName: '',
    offerShown: false,  // the after-download offer appears at most once per visit
    changeCount: 0,
    filling: false,  // true while filling property inputs (suppress listeners)
};

// ────────────────────────────────────────────────────────
//  DOM REFERENCES
// ────────────────────────────────────────────────────────
const $ = id => document.getElementById(id);
const dom = {
    iframe:           $('preview-iframe'),
    previewWrapper:   $('preview-wrapper'),
    emptyState:       $('empty-state'),
    dropZone:         $('drop-zone'),
    fileInput:        $('file-input'),
    pasteHtml:        $('paste-html'),
    btnLoadPasted:    $('btn-load-pasted'),
    btnLoadDemo:      $('btn-load-demo'),
    elementTree:      $('element-tree'),
    historyList:      $('history-list'),
    btnUndo:          $('btn-undo'),
    btnRedo:          $('btn-redo'),
    btnPreview:       $('btn-preview'),
    btnDownload:      $('btn-download'),
    changeBadge:      $('change-badge'),
    changeCount:      $('change-count'),
    noSelection:      $('no-selection'),
    propsForm:        $('properties-form'),
    selectedTag:      $('selected-tag'),
    selectedClasses:  $('selected-classes'),
    propsHint:        $('props-hint'),
    btnDeselect:      $('btn-deselect'),
    contentSection:   $('content-section'),
    imageSection:     $('image-section'),
    linkSection:      $('link-section'),
    propText:         $('prop-text'),
    imgPreviewWrap:   $('image-preview-wrap'),
    imgPreviewThumb:  $('image-preview-thumb'),
    btnUploadImage:   $('btn-upload-image'),
    imageInput:       $('image-input'),
    propLinkHref:     $('prop-link-href'),
    propFontFamily:   $('prop-font-family'),
    propFontSize:     $('prop-font-size'),
    propFontWeight:   $('prop-font-weight'),
    propColor:        $('prop-color'),
    propColorHex:     $('prop-color-hex'),
    swatchText:       $('color-swatch-text'),
    propBgColor:      $('prop-bg-color'),
    propBgColorHex:   $('prop-bg-color-hex'),
    swatchBg:         $('color-swatch-bg'),
    btnBgClear:       $('btn-bg-clear'),
    propPt: $('prop-pt'), propPr: $('prop-pr'), propPb: $('prop-pb'), propPl: $('prop-pl'),
    propMt: $('prop-mt'), propMr: $('prop-mr'), propMb: $('prop-mb'), propMl: $('prop-ml'),
    propBorderRadius: $('prop-border-radius'),
    propBorderWidth:  $('prop-border-width'),
    propBorderColor:  $('prop-border-color'),
    propBorderColorHex: $('prop-border-color-hex'),
    swatchBorder:     $('color-swatch-border'),
    propOpacity:      $('prop-opacity'),
    opacityVal:       $('opacity-val'),
    btnDeleteElement: $('btn-delete-element'),
    statusDot:        $('status-dot'),
    statusMsg:        $('status-msg'),
    statusTag:        $('status-tag'),
    toastContainer:   $('toast-container'),
    deviceChrome:     $('device-chrome'),
    app: $('app'), panelLeft: $('panel-left'), panelRight: $('panel-right'), previewContainer: $('preview-container'),
    btnCopy: $('btn-copy'), btnSelectParent: $('btn-select-parent'), btnDuplicate: $('btn-duplicate'),
    btnMoveUp: $('btn-move-up'), btnMoveDown: $('btn-move-down'),
    frFind: $('fr-find'), frReplace: $('fr-replace'), frCase: $('fr-case'), btnReplaceAll: $('btn-replace-all'),
    btnRestore: $('btn-restore'), btnClearSaved: $('btn-clear-saved'), restoreWrap: $('restore-wrap'), restoreMeta: $('restore-meta'),
    btnEmptyOpen: $('btn-empty-open'), btnEmptyPaste: $('btn-empty-paste'), contentNote: $('content-note'), dockDot: $('dock-dot'),
};

// ────────────────────────────────────────────────────────
//  UTILITIES
// ────────────────────────────────────────────────────────
function showToast(msg, type = 'info') {
    const icons = { success:'✓', error:'✕', info:'i' };
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `<div class="toast-icon">${icons[type]}</div><span>${msg}</span>`;
    dom.toastContainer.appendChild(el);
    setTimeout(() => {
        el.classList.add('removing');
        setTimeout(() => el.remove(), 220);
    }, 3500);
}

function setStatus(msg, active = false) {
    dom.statusMsg.textContent = msg;
    dom.statusDot.classList.toggle('active', active);
}

function rgbToHex(rgb) {
    if (!rgb || rgb === 'transparent') return '';
    if (rgb.startsWith('#')) return rgb;
    if (rgb.includes('rgba')) {
        const m = rgb.match(/rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)/);
        if (m && parseFloat(m[4]) === 0) return ''; // fully transparent
    }
    const m = rgb.match(/\d+/g);
    if (!m || m.length < 3) return '';
    return '#' + [m[0],m[1],m[2]].map(n => parseInt(n).toString(16).padStart(2,'0')).join('');
}

function stripUnit(val) {
    if (!val) return '';
    return val.replace(/px|em|rem|%/g,'').trim();
}

function toIframe(msg) {
    try { dom.iframe.contentWindow.postMessage(msg, '*'); } catch(e) {}
}

function resizeIframe() {
    try {
        const doc = dom.iframe.contentDocument;
        if (!doc || !doc.body) return;
        const sc = dom.previewContainer;
        const top = sc.scrollTop;
        dom.iframe.style.height = '500px';
        const h = Math.max(doc.documentElement.scrollHeight, doc.body.scrollHeight, 500);
        dom.iframe.style.height = h + 'px';
        sc.scrollTop = top;
    } catch(e) {}
}

function setSwatch(el, hex) {
    if (!el) return;
    el.style.background = hex || 'linear-gradient(135deg,#f3f4f6 40%,#e5e7eb 60%)';
    el.style.border = hex ? '2px solid rgba(0,0,0,0.08)' : '2px dashed #d1d5db';
}

// ────────────────────────────────────────────────────────
//  HTML INJECT / CLEAN
// ────────────────────────────────────────────────────────
function injectOverlay(html) {
    const style = `<style data-ve-inject="true">
.ve-hov{outline:2px dashed rgba(99,102,241,0.5)!important;outline-offset:2px!important;cursor:pointer!important}
.ve-sel{outline:2px solid #6366f1!important;outline-offset:2px!important}
*{-webkit-tap-highlight-color:transparent;touch-action:manipulation}
</style>`;
    const script = `<script data-ve-inject="true">${IFRAME_SCRIPT}<\/script>`;
    let out = html;
    out = out.includes('</head>') ? out.replace('</head>', style + '</head>') : style + out;
    out = out.includes('</body>') ? out.replace('</body>', script + '</body>') : out + script;
    return out;
}

function cleanHTML(html) {
    return html
        .replace(/<style data-ve-inject="true">[\s\S]*?<\/style>/g, '')
        .replace(/<script data-ve-inject="true">[\s\S]*?<\/script>/g, '')
        .replace(/<div data-ve-inject="true"[^>]*>[\s\S]*?<\/div>/g, '')
        .replace(/ data-ve-id="[^"]*"/g, '')
        .replace(/\bve-sel\b/g, '').replace(/\bve-hov\b/g, '')
        .replace(/\s+class="\s*"/g, '')
        .trim();
}

// Current page as clean HTML, including the <!DOCTYPE> (without it browsers fall back to quirks mode)
function getCleanHTML() {
    const doc = dom.iframe.contentDocument;
    if (!doc || !doc.documentElement) return '';
    const dt = doc.doctype ? new XMLSerializer().serializeToString(doc.doctype) + '\n' : '';
    return cleanHTML(dt + doc.documentElement.outerHTML);
}

// ────────────────────────────────────────────────────────
//  UNDO / REDO  — synchronous snapshot from iframe DOM
//  FIX: we directly read iframe.contentDocument.documentElement.outerHTML
//  instead of doing an async postMessage round-trip, which was the main bug.
// ────────────────────────────────────────────────────────
function takeSnapshot(label) {
    try {
        const clean = getCleanHTML();
        if (!clean) return;
        // Avoid duplicate consecutive snapshots
        if (state.undoStack.length > 0 && state.undoStack[state.undoStack.length-1].html === clean) return;
        if (state.undoStack.length > 0) state.changeCount++;   // the first snapshot is the file as loaded, not an edit
        state.undoStack.push({ html: clean, label: label || 'Change' });
        state.redoStack = [];
        if (state.undoStack.length > 60) state.undoStack.shift();
        updateUndoRedoUI();
        updateChangeBadge();
        addHistoryItem(label || 'Change');
        resizeIframe();
        autosave();
    } catch(e) {}
}

function undo() {
    if (state.undoStack.length < 2) return;
    const current = state.undoStack.pop();
    state.redoStack.push(current);
    const prev = state.undoStack[state.undoStack.length - 1];
    applySnapshot(prev.html);
    updateUndoRedoUI();
    showToast('Undone: ' + current.label, 'info');
    setStatus('Undo: ' + current.label, true);
}

function redo() {
    if (state.redoStack.length === 0) return;
    const next = state.redoStack.pop();
    state.undoStack.push(next);
    applySnapshot(next.html);
    updateUndoRedoUI();
    showToast('Redone: ' + next.label, 'info');
    setStatus('Redo: ' + next.label, true);
}

function applySnapshot(html) {
    clearSelection();
    dom.iframe.srcdoc = injectOverlay(html);
    // Tree will rebuild on iframeReady
}

function updateUndoRedoUI() {
    dom.btnUndo.disabled = state.undoStack.length < 2;
    dom.btnRedo.disabled = state.redoStack.length === 0;
}

function updateChangeBadge() {
    if (state.changeCount > 0) {
        dom.changeBadge.classList.remove('hidden');
        dom.changeCount.textContent = state.changeCount + (state.changeCount === 1 ? ' edit' : ' edits');
    } else {
        dom.changeBadge.classList.add('hidden');
    }
}

function addHistoryItem(label) {
    const p = dom.historyList.querySelector('p');
    if (p) p.remove();
    const el = document.createElement('div');
    el.className = 'history-item';
    el.innerHTML = `<span class="history-dot"></span>${label}`;
    dom.historyList.insertBefore(el, dom.historyList.firstChild);
    while (dom.historyList.children.length > 12) dom.historyList.lastChild.remove();
}

// Debounced snapshot — used after each style change
let _snapTimer = null;
function scheduleSnapshot(label) {
    clearTimeout(_snapTimer);
    _snapTimer = setTimeout(() => takeSnapshot(label), 700);
}

// ────────────────────────────────────────────────────────
//  LOADING HTML
// ────────────────────────────────────────────────────────
function loadHTML(html, name) {
    if (!html || !html.trim()) {
        showToast('The HTML appears to be empty. Please try again.', 'error');
        return;
    }
    // Reset state
    state.selectedVeId = null;
    state.undoStack = [];
    state.redoStack = [];
    state.changeCount = 0;
    state.loaded = true;
    state.fileName = name || '';
    document.documentElement.classList.add('editor-active');
    document.body.classList.add('editor-active');
    if (isMobileLayout()) closeSheets();
    updateUndoRedoUI();
    updateChangeBadge();
    clearSelection();
    dom.historyList.innerHTML = '<p class="tree-empty">No changes yet</p>';

    dom.emptyState.style.display = 'none';
    dom.previewWrapper.classList.remove('hidden');
    dom.iframe.srcdoc = injectOverlay(html);
    setStatus('Loading your website…');
}

// ────────────────────────────────────────────────────────
//  ELEMENT TREE
// ────────────────────────────────────────────────────────
const TREE_TAGS = 'h1,h2,h3,h4,h5,h6,p,a,button,section,div,header,footer,nav,main,article,aside,ul,ol,li,img,span,label,blockquote';

function buildTree() {
    try {
        const doc = dom.iframe.contentDocument;
        if (!doc || !doc.body) return;
        const els = Array.from(doc.body.querySelectorAll(TREE_TAGS));
        dom.elementTree.innerHTML = '';
        if (!els.length) {
            dom.elementTree.innerHTML = '<p class="tree-empty">No elements found</p>';
            return;
        }
        const frag = document.createDocumentFragment();
        els.slice(0, 80).forEach(el => {
            const veId = el.getAttribute('data-ve-id');
            if (!veId) return;
            const tag = el.tagName.toLowerCase();
            const isImg = tag === 'img';
            const text = isImg
                ? (el.getAttribute('alt') || '[image]')
                : el.textContent.trim().slice(0, 30) || '(empty)';
            const item = document.createElement('div');
            item.className = 'tree-item';
            item.dataset.veId = veId;
            item.innerHTML = `<span class="tree-tag">${tag}</span><span class="tree-text">${text}</span>`;
            item.addEventListener('click', () => {
                // Trigger full selection via iframe
                toIframe({ type: 'triggerSelect', veId });
            });
            frag.appendChild(item);
        });
        dom.elementTree.appendChild(frag);
        if (els.length > 80) {
            const note = document.createElement('p');
            note.style.cssText = 'font-size:11px;color:#9ca3af;font-style:italic;padding:4px 2px;margin-top:4px';
            note.textContent = `+ ${els.length - 80} more elements`;
            dom.elementTree.appendChild(note);
        }
    } catch(e) {}
}

function highlightTreeItem(veId) {
    dom.elementTree.querySelectorAll('.tree-item').forEach(item => {
        item.classList.toggle('selected', item.dataset.veId === String(veId));
    });
    const active = dom.elementTree.querySelector('.tree-item.selected');
    if (active) active.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

// ────────────────────────────────────────────────────────
//  SELECTION & PROPERTIES PANEL
// ────────────────────────────────────────────────────────
function clearSelection() {
    state.selectedVeId = null;
    dom.noSelection.style.display = '';
    dom.propsForm.classList.add('hidden');
    dom.statusTag.textContent = '';
    dom.dockDot.classList.add('hidden');
    if (isMobileLayout() && state.sheet === 'edit') closeSheets();
    toIframe({ type: 'deselectAll' });
    dom.elementTree.querySelectorAll('.tree-item').forEach(i => i.classList.remove('selected'));
}

function showProps() {
    dom.noSelection.style.display = 'none';
    dom.propsForm.classList.remove('hidden');
}

function fillProps(data) {
    state.filling = true;
    const s = data.styles;
    const isImg  = data.isImage;
    const isLink = data.isLink;

    // Header
    dom.selectedTag.textContent = data.tagName.toLowerCase();
    dom.selectedClasses.textContent = data.className ? '.' + data.className : '';

    // Show/hide sections
    dom.contentSection.classList.toggle('hidden', isImg);
    dom.imageSection.classList.toggle('hidden', !isImg);
    dom.linkSection.classList.toggle('hidden', !isLink);

    // Hint
    if (isImg) dom.propsHint.textContent = 'Use “Replace this image” to swap it';
    else if (isLink) dom.propsHint.textContent = 'Edit the link destination below';
    else dom.propsHint.textContent = 'Changes show on your page straight away';

    // Content
    if (!isImg) {
        dom.propText.value = data.textContent || '';
        dom.propText.disabled = !data.textEditable;   // never let a container's children be wiped by typing here
        dom.propText.placeholder = data.textEditable ? 'Type the text you want here' : '';
        dom.contentNote.classList.toggle('hidden', !!data.textEditable);
    }
    if (isImg) {
        if (data.imageSrc) {
            dom.imgPreviewWrap.classList.remove('hidden');
            dom.imgPreviewThumb.src = data.imageSrc;
            dom.imgPreviewThumb.onerror = () => dom.imgPreviewWrap.classList.add('hidden');
        } else {
            dom.imgPreviewWrap.classList.add('hidden');
        }
    }
    if (isLink) dom.propLinkHref.value = data.linkHref || '';

    // Typography
    dom.propFontSize.value = stripUnit(s.fontSize);
    dom.propFontWeight.value = (/^\d+$/.test(s.fontWeight) ? s.fontWeight : '') || '';

    // Match font family
    const fam = (s.fontFamily || '').toLowerCase().replace(/['"]/g,'');
    const matched = FONT_OPTIONS.find(f => f.value && fam.includes(f.value.split(',')[0].replace(/['"]/g,'').toLowerCase().trim()));
    dom.propFontFamily.value = matched ? matched.value : '';

    // Text align
    document.querySelectorAll('.align-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.align === s.textAlign);
    });

    // Colors
    const tc = rgbToHex(s.color) || '#000000';
    dom.propColor.value = tc;
    dom.propColorHex.value = tc;
    setSwatch(dom.swatchText, tc);

    const bc = rgbToHex(s.backgroundColor);
    dom.propBgColor.value = bc || '#ffffff';
    dom.propBgColorHex.value = bc || '';
    setSwatch(dom.swatchBg, bc);

    // Spacing
    dom.propPt.value = stripUnit(s.paddingTop);
    dom.propPr.value = stripUnit(s.paddingRight);
    dom.propPb.value = stripUnit(s.paddingBottom);
    dom.propPl.value = stripUnit(s.paddingLeft);
    dom.propMt.value = stripUnit(s.marginTop);
    dom.propMr.value = stripUnit(s.marginRight);
    dom.propMb.value = stripUnit(s.marginBottom);
    dom.propMl.value = stripUnit(s.marginLeft);

    // Border
    dom.propBorderRadius.value = stripUnit(s.borderRadius);
    dom.propBorderWidth.value = stripUnit(s.borderWidth);
    const brc = rgbToHex(s.borderColor) || '';
    dom.propBorderColor.value = brc || '#000000';
    dom.propBorderColorHex.value = brc || '';
    setSwatch(dom.swatchBorder, brc);

    // Opacity
    const op = parseFloat(s.opacity ?? '1');
    dom.propOpacity.value = op;
    dom.opacityVal.textContent = Math.round(op * 100) + '%';

    state.filling = false;
}

function handleSelected(data) {
    state.selectedVeId = data.veId;
    showProps();
    fillProps(data);
    highlightTreeItem(data.veId);
    dom.statusTag.textContent = '<' + data.tagName.toLowerCase() + '>';
    setStatus('Editing ' + data.tagName.toLowerCase() + ' — use the panel to change it', true);
    dom.dockDot.classList.remove('hidden');
    if (isMobileLayout()) { openSheet('edit'); revealSelection(data.rect); }
}

// ────────────────────────────────────────────────────────
//  APPLY STYLES
// ────────────────────────────────────────────────────────
function applyStyle(prop, value, label) {
    if (state.selectedVeId === null) return;
    toIframe({ type: 'applyStyle', veId: state.selectedVeId, property: prop, value });
    scheduleSnapshot(label || prop);
}

// ────────────────────────────────────────────────────────
//  PROPERTY LISTENERS
// ────────────────────────────────────────────────────────
function initListeners() {

    // Text
    let txtTimer;
    dom.propText.addEventListener('input', () => {
        if (state.filling || state.selectedVeId === null) return;
        clearTimeout(txtTimer);
        txtTimer = setTimeout(() => {
            toIframe({ type:'setTextContent', veId: state.selectedVeId, textContent: dom.propText.value });
            scheduleSnapshot('Text edit');
        }, 400);
    });

    // Link
    dom.propLinkHref.addEventListener('change', () => {
        if (state.filling || state.selectedVeId === null) return;
        toIframe({ type:'setLinkHref', veId: state.selectedVeId, href: dom.propLinkHref.value });
        scheduleSnapshot('Link URL');
    });

    // Font family
    dom.propFontFamily.addEventListener('change', () => {
        if (state.filling) return;
        applyStyle('fontFamily', dom.propFontFamily.value, 'Font family');
    });

    // Font size
    dom.propFontSize.addEventListener('change', () => {
        if (state.filling) return;
        const v = dom.propFontSize.value.trim();
        applyStyle('fontSize', v ? v + 'px' : '', 'Font size');
    });

    // Font weight
    dom.propFontWeight.addEventListener('change', () => {
        if (state.filling) return;
        applyStyle('fontWeight', dom.propFontWeight.value, 'Font weight');
    });

    // Text align
    document.querySelectorAll('.align-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            if (state.selectedVeId === null) return;
            document.querySelectorAll('.align-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            applyStyle('textAlign', btn.dataset.align, 'Text align');
        });
    });

    // Text color
    dom.propColor.addEventListener('input', () => {
        if (state.filling) return;
        dom.propColorHex.value = dom.propColor.value;
        setSwatch(dom.swatchText, dom.propColor.value);
        applyStyle('color', dom.propColor.value, 'Text color');
    });
    dom.propColorHex.addEventListener('change', () => {
        if (state.filling) return;
        const v = dom.propColorHex.value.trim();
        if (/^#[0-9a-f]{3,6}$/i.test(v)) {
            dom.propColor.value = v;
            setSwatch(dom.swatchText, v);
            applyStyle('color', v, 'Text color');
        }
    });

    // Background color
    dom.propBgColor.addEventListener('input', () => {
        if (state.filling) return;
        dom.propBgColorHex.value = dom.propBgColor.value;
        setSwatch(dom.swatchBg, dom.propBgColor.value);
        applyStyle('backgroundColor', dom.propBgColor.value, 'Background color');
    });
    dom.propBgColorHex.addEventListener('change', () => {
        if (state.filling) return;
        const v = dom.propBgColorHex.value.trim();
        if (/^#[0-9a-f]{3,6}$/i.test(v)) {
            dom.propBgColor.value = v;
            setSwatch(dom.swatchBg, v);
            applyStyle('backgroundColor', v, 'Background color');
        }
    });
    dom.btnBgClear.addEventListener('click', () => {
        if (state.selectedVeId === null) return;
        dom.propBgColorHex.value = '';
        setSwatch(dom.swatchBg, '');
        applyStyle('backgroundColor', 'transparent', 'Clear background');
    });

    // Spacing
    const spacingMap = [
        ['propPt','paddingTop'],['propPr','paddingRight'],['propPb','paddingBottom'],['propPl','paddingLeft'],
        ['propMt','marginTop'],['propMr','marginRight'],['propMb','marginBottom'],['propMl','marginLeft'],
    ];
    spacingMap.forEach(([id, prop]) => {
        dom[id].addEventListener('change', () => {
            if (state.filling || state.selectedVeId === null) return;
            const v = dom[id].value.trim();
            applyStyle(prop, v ? v + 'px' : '0px', prop.replace(/([A-Z])/g,' $1').toLowerCase());
        });
    });

    // Border radius
    dom.propBorderRadius.addEventListener('change', () => {
        if (state.filling) return;
        const v = dom.propBorderRadius.value.trim();
        applyStyle('borderRadius', v ? v + 'px' : '0', 'Rounded corners');
    });

    // Border width
    dom.propBorderWidth.addEventListener('change', () => {
        if (state.filling) return;
        const v = dom.propBorderWidth.value.trim();
        applyStyle('borderWidth', v ? v + 'px' : '0', 'Border thickness');
        if (v && parseInt(v) > 0) applyStyle('borderStyle', 'solid', 'Border style');
    });

    // Border color
    dom.propBorderColor.addEventListener('input', () => {
        if (state.filling) return;
        dom.propBorderColorHex.value = dom.propBorderColor.value;
        setSwatch(dom.swatchBorder, dom.propBorderColor.value);
        applyStyle('borderColor', dom.propBorderColor.value, 'Border color');
    });
    dom.propBorderColorHex.addEventListener('change', () => {
        if (state.filling) return;
        const v = dom.propBorderColorHex.value.trim();
        if (/^#[0-9a-f]{3,6}$/i.test(v)) {
            dom.propBorderColor.value = v;
            setSwatch(dom.swatchBorder, v);
            applyStyle('borderColor', v, 'Border color');
        }
    });

    // Opacity
    dom.propOpacity.addEventListener('input', () => {
        if (state.filling) return;
        const v = dom.propOpacity.value;
        dom.opacityVal.textContent = Math.round(parseFloat(v) * 100) + '%';
        applyStyle('opacity', v, 'Opacity');
    });

    // Image upload — FIX: converted to base64 data URL so it persists in undo history
    dom.btnUploadImage.addEventListener('click', () => dom.imageInput.click());
    dom.imageInput.addEventListener('change', e => {
        const file = e.target.files[0];
        if (!file || state.selectedVeId === null) return;
        const reader = new FileReader();
        reader.onload = ev => {
            const src = ev.target.result; // base64 data URL
            toIframe({ type: 'setImageSrc', veId: state.selectedVeId, src });
            // Update thumb
            dom.imgPreviewThumb.src = src;
            dom.imgPreviewWrap.classList.remove('hidden');
            scheduleSnapshot('Replace image');
            showToast('Image replaced successfully!', 'success');
        };
        reader.readAsDataURL(file);
        e.target.value = '';
    });

    // Deselect
    dom.btnDeselect.addEventListener('click', clearSelection);

    // Delete element
    dom.btnDeleteElement.addEventListener('click', () => {
        if (state.selectedVeId === null) return;
        toIframe({ type: 'removeElement', veId: state.selectedVeId });
        setTimeout(() => {
            takeSnapshot('Remove element');
            clearSelection();
        }, 350);
        showToast('Removed. Press Undo to bring it back', 'info');
    });
}

// ────────────────────────────────────────────────────────
//  IFRAME MESSAGING
// ────────────────────────────────────────────────────────
function setupMessaging() {
    window.addEventListener('message', e => {
        if (e.source !== dom.iframe.contentWindow) return;   // only trust the preview frame
        const msg = e.data;
        if (!msg || !msg.type) return;

        switch (msg.type) {
            case 'iframeReady':
                setTimeout(() => {
                    resizeIframe();
                    buildTree();
                    takeSnapshot('Initial load');
                    setStatus('Ready — click anything on your website to start editing', true);
                }, 150);
                break;

            case 'elementSelected':
                handleSelected(msg.data);
                break;

            case 'textEdited':
                scheduleSnapshot('Text edit');
                break;

            case 'structureChanged':
                setTimeout(() => { buildTree(); highlightTreeItem(state.selectedVeId); takeSnapshot(msg.label); }, 60);
                break;

            case 'notice':
                showToast(msg.text, 'info');
                break;

            case 'findReplaceDone':
                if (msg.count) {
                    buildTree();
                    takeSnapshot('Find & replace');
                    showToast('Replaced ' + msg.count + (msg.count === 1 ? ' match' : ' matches'), 'success');
                } else {
                    showToast('No matches found', 'info');
                }
                break;
        }
    });
}

// ────────────────────────────────────────────────────────
//  PREVIEW, COPY & DOWNLOAD  (read straight from the preview frame)
// ────────────────────────────────────────────────────────
function openPreview() {
    if (!state.loaded) { showToast('Open a page first', 'error'); return; }
    const w = window.open('about:blank', '_blank');   // opened inside the click so phones don't block it
    if (!w) { showToast('Allow pop-ups for this site to preview in a new tab', 'error'); return; }
    const blob = new Blob([getCleanHTML()], { type: 'text/html' });
    w.location.href = URL.createObjectURL(blob);
}

async function copyCode() {
    if (!state.loaded) { showToast('Open a page first', 'error'); return; }
    const text = getCleanHTML();
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; }
    catch (e) {
        try {
            const ta = document.createElement('textarea');
            ta.value = text; ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
            document.body.appendChild(ta); ta.select();
            ok = document.execCommand('copy'); ta.remove();
        } catch (e2) {}
    }
    showToast(ok ? 'Code copied. Paste it wherever you need it' : 'Could not copy. Try Save & download instead', ok ? 'success' : 'error');
}

function downloadHTML() {
    if (!state.loaded) { showToast('Open a page first', 'error'); return; }
    const blob = new Blob([getCleanHTML()], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const base = (state.fileName || '').replace(/\.html?$/i, '');
    a.href = url;
    a.download = base ? base + '-edited.html' : 'my-website.html';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    showToast('Saved. Check your downloads folder', 'success');
    maybeOfferAfterDownload();
}

// ────────────────────────────────────────────────────────
//  FILE HANDLERS
// ────────────────────────────────────────────────────────
function setupFileHandlers() {
    dom.dropZone.addEventListener('click', () => dom.fileInput.click());
    dom.dropZone.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); dom.fileInput.click(); } });
    dom.dropZone.addEventListener('dragover', e => { e.preventDefault(); dom.dropZone.classList.add('drag-over'); });
    dom.dropZone.addEventListener('dragleave', () => dom.dropZone.classList.remove('drag-over'));
    dom.dropZone.addEventListener('drop', e => {
        e.preventDefault();
        dom.dropZone.classList.remove('drag-over');
        const file = e.dataTransfer.files[0];
        if (!file) return;
        if (!file.name.match(/\.html?$/i)) { showToast('Please drop a .html file', 'error'); return; }
        readFile(file);
    });

    dom.fileInput.addEventListener('change', e => {
        const file = e.target.files[0];
        if (!file) return;
        if (!file.name.match(/\.html?$/i)) { showToast('Please select a .html file', 'error'); return; }
        readFile(file);
        e.target.value = '';
    });

    dom.btnLoadPasted.addEventListener('click', () => {
        const html = dom.pasteHtml.value.trim();
        if (!html) { showToast('Please paste your HTML code first', 'error'); return; }
        loadHTML(html);
        dom.pasteHtml.value = '';
        showToast('Code loaded. Select anything to edit it.', 'success');
    });

    dom.btnLoadDemo.addEventListener('click', () => {
        loadHTML(DEMO_HTML);
        showToast('Demo opened. Try changing some text, an image or a button.', 'success');
    });
}

function readFile(file) {
    const reader = new FileReader();
    reader.onload = ev => {
        loadHTML(ev.target.result, file.name);
        showToast(`"${file.name}" is open. Select anything to edit it.`, 'success');
    };
    reader.readAsText(file);
}

// ────────────────────────────────────────────────────────
//  TOOLBAR
// ────────────────────────────────────────────────────────
function setupToolbar() {
    dom.btnUndo.addEventListener('click', undo);
    dom.btnRedo.addEventListener('click', redo);
    dom.btnPreview.addEventListener('click', openPreview);
    dom.btnCopy.addEventListener('click', copyCode);
    dom.btnDownload.addEventListener('click', downloadHTML);

    // Keyboard shortcuts (ignored while typing in a field so normal text undo still works)
    document.addEventListener('keydown', e => {
        const t = e.target;
        if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) { if (e.key === 'Escape') t.blur(); return; }
        if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
        if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) { e.preventDefault(); redo(); }
        if (e.key === 'Escape') clearSelection();
    });
}

// ────────────────────────────────────────────────────────
//  INIT FONT DROPDOWN
// ────────────────────────────────────────────────────────
function initFonts() {
    dom.propFontFamily.innerHTML = '';
    FONT_OPTIONS.forEach(f => {
        const o = document.createElement('option');
        o.value = f.value;
        o.textContent = f.label;
        dom.propFontFamily.appendChild(o);
    });
}

// ────────────────────────────────────────────────────────
//  PHONE LAYOUT — bottom dock + slide-up sheets
// ────────────────────────────────────────────────────────
const mqMobile = window.matchMedia('(max-width: 900px)');
function isMobileLayout() { return mqMobile.matches; }

function openSheet(which) {
    dom.panelLeft.classList.remove('open');
    dom.panelRight.classList.remove('open');
    if (which === 'file' || which === 'layers') {
        dom.panelLeft.classList.remove('tab-file', 'tab-layers');
        dom.panelLeft.classList.add('tab-' + which, 'open');
    } else if (which === 'edit') {
        dom.panelRight.classList.add('open');
    }
    state.sheet = which || null;
    dom.app.classList.toggle('sheet-open', !!which);
    document.querySelectorAll('.dock-tab').forEach(t => t.classList.toggle('active', t.dataset.sheet === which));
}
function closeSheets() { openSheet(null); }

// After the edit sheet opens, nudge the page so the chosen element isn't hidden behind it.
function revealSelection(rect) {
    if (!rect) return;
    setTimeout(() => {
        const c = dom.previewContainer.getBoundingClientRect();
        const f = dom.iframe.getBoundingClientRect();
        const sheetH = dom.panelRight.classList.contains('open') ? dom.panelRight.offsetHeight : 0;
        const bandTop = c.top + 8;
        const bandBottom = c.bottom - sheetH - 8;
        const top = f.top + rect.top;
        const bottom = f.top + rect.bottom;
        let delta = 0;
        if (bottom > bandBottom) delta = Math.min(bottom - bandBottom, top - bandTop);
        else if (top < bandTop) delta = top - bandTop;
        if (Math.abs(delta) > 2) dom.previewContainer.scrollBy({ top: delta, behavior: 'smooth' });
    }, 320);
}

// ────────────────────────────────────────────────────────
//  PREVIEW SIZE (desktop / tablet / phone frame)
// ────────────────────────────────────────────────────────
function setDevice(dev) {
    state.device = dev;
    dom.previewWrapper.dataset.device = dev;
    dom.deviceChrome.classList.toggle('hidden', dev !== 'phone');
    document.querySelectorAll('.seg').forEach(b => b.classList.toggle('active', b.dataset.device === dev));
    const names = { desktop: 'Desktop view', tablet: 'Tablet view (768px wide)', phone: 'Phone view (390px wide)' };
    setStatus(names[dev], true);
    setTimeout(resizeIframe, 380);
}

// ────────────────────────────────────────────────────────
//  INSPECTOR TABS (Content / Style / Layout)
// ────────────────────────────────────────────────────────
function setITab(name) {
    state.itab = name;
    document.querySelectorAll('.itab').forEach(b => b.classList.toggle('active', b.dataset.itab === name));
    document.querySelectorAll('.ipane').forEach(p => p.classList.toggle('hidden', p.dataset.pane !== name));
    const sc = dom.propsForm.querySelector('.props-scroll');
    if (sc) sc.scrollTop = 0;
}

// ────────────────────────────────────────────────────────
//  AUTOSAVE — keeps work safe if the tab closes or reloads
//  (stored only in this browser's localStorage)
// ────────────────────────────────────────────────────────
const AUTOSAVE_KEY = 'teasy:autosave:v1';
let _saveTimer = null;
let _warnedFull = false;

function autosave() {
    if (state.changeCount < 1) return;          // nothing edited yet
    clearTimeout(_saveTimer);
    _saveTimer = setTimeout(() => {
        const last = state.undoStack[state.undoStack.length - 1];
        if (!last) return;
        try {
            localStorage.setItem(AUTOSAVE_KEY, JSON.stringify({ html: last.html, name: state.fileName, t: Date.now() }));
        } catch (e) {
            if (!_warnedFull) {
                _warnedFull = true;
                showToast('Autosave is full (large images?). Download your work to be safe.', 'info');
            }
        }
    }, 800);
}

function readAutosave() {
    try {
        const raw = localStorage.getItem(AUTOSAVE_KEY);
        if (!raw) return null;
        const d = JSON.parse(raw);
        return d && d.html ? d : null;
    } catch (e) { return null; }
}

function timeAgo(t) {
    const m = Math.max(1, Math.round((Date.now() - t) / 60000));
    if (m < 60) return m + (m === 1 ? ' minute ago' : ' minutes ago');
    const h = Math.round(m / 60);
    if (h < 24) return h + (h === 1 ? ' hour ago' : ' hours ago');
    const d = Math.round(h / 24);
    return d + (d === 1 ? ' day ago' : ' days ago');
}

function refreshRestore() {
    const d = readAutosave();
    dom.restoreWrap.classList.toggle('hidden', !d);
    if (d) dom.restoreMeta.textContent = (d.name ? d.name + ' · ' : '') + 'edited ' + timeAgo(d.t);
}

// ────────────────────────────────────────────────────────
//  EXTRA CONTROLS
// ────────────────────────────────────────────────────────
function initExtras() {
    // Dock + sheet handles (phones)
    document.querySelectorAll('.dock-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            const which = tab.dataset.sheet;
            openSheet(state.sheet === which ? null : which);
        });
    });
    document.querySelectorAll('[data-close-sheet]').forEach(h => {
        h.addEventListener('click', closeSheets);
        let y0 = null;
        h.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; }, { passive: true });
        h.addEventListener('touchmove', e => { if (y0 !== null && e.touches[0].clientY - y0 > 28) { y0 = null; closeSheets(); } }, { passive: true });
    });
    mqMobile.addEventListener('change', closeSheets);

    // Safety net: focusing text inside the preview can make some browsers scroll the (fixed) page itself,
    // which would push the header and dock off-screen. Snap it back.
    [document.documentElement, document.body, dom.app].forEach(el => {
        el.addEventListener('scroll', () => { if (el.scrollTop) el.scrollTop = 0; if (el.scrollLeft) el.scrollLeft = 0; }, { passive: true });
    });

    // Preview size
    document.querySelectorAll('.seg').forEach(b => b.addEventListener('click', () => setDevice(b.dataset.device)));
    let rsT;
    window.addEventListener('resize', () => { clearTimeout(rsT); rsT = setTimeout(() => { if (state.loaded) resizeIframe(); }, 150); });

    // Inspector tabs
    document.querySelectorAll('.itab').forEach(b => b.addEventListener('click', () => setITab(b.dataset.itab)));

    // Element actions
    const needSel = fn => () => { if (state.selectedVeId !== null) fn(state.selectedVeId); };
    dom.btnSelectParent.addEventListener('click', needSel(id => toIframe({ type: 'selectParent', veId: id })));
    dom.btnDuplicate.addEventListener('click',    needSel(id => toIframe({ type: 'duplicateElement', veId: id })));
    dom.btnMoveUp.addEventListener('click',       needSel(id => toIframe({ type: 'moveElement', veId: id, dir: -1 })));
    dom.btnMoveDown.addEventListener('click',     needSel(id => toIframe({ type: 'moveElement', veId: id, dir: 1 })));

    // Find & replace
    dom.btnReplaceAll.addEventListener('click', () => {
        if (!state.loaded) { showToast('Open a page first', 'error'); return; }
        const find = dom.frFind.value;
        if (!find) { showToast('Type the text you want to find', 'error'); dom.frFind.focus(); return; }
        toIframe({ type: 'findReplace', find, replace: dom.frReplace.value, matchCase: dom.frCase.checked });
    });

    // Empty-state buttons
    dom.btnEmptyOpen.addEventListener('click', () => dom.fileInput.click());
    dom.btnEmptyPaste.addEventListener('click', () => {
        if (isMobileLayout()) openSheet('file');
        setTimeout(() => dom.pasteHtml.focus(), isMobileLayout() ? 320 : 0);
    });

    // Restore a saved session
    dom.btnRestore.addEventListener('click', () => {
        const d = readAutosave();
        if (!d) { refreshRestore(); return; }
        loadHTML(d.html, d.name);
        showToast('Session restored. Keep editing!', 'success');
    });
    dom.btnClearSaved.addEventListener('click', () => {
        if (!confirm('Delete the copy Teasy saved in this browser?')) return;
        try { localStorage.removeItem(AUTOSAVE_KEY); } catch (e) {}
        refreshRestore();
    });
}

// ────────────────────────────────────────────────────────
//  "DONE FOR YOU" OFFER  (settings live in offer-settings.js)
//  Shown once after a download. Hidden completely unless a way
//  of reaching the owner has been filled in.
// ────────────────────────────────────────────────────────
const OFFER_KEY = 'teasy:offer:v1';
const OFFER_MAX_ATTACH = 150000;   // characters of HTML we are willing to send along
const OFFER = (() => {
    const c = Object.assign({ enabled: false, email: '', formspreeUrl: '', web3formsKey: '', whatsapp: '', priceFrom: '', replyWithin: '24 hours', daysBeforeAskingAgain: 14 }, window.TEASY_OFFER || {});
    c.email = String(c.email || '').trim();
    c.formspreeUrl = /^https:\/\//i.test(String(c.formspreeUrl || '').trim()) ? String(c.formspreeUrl).trim() : '';
    c.web3formsKey = String(c.web3formsKey || '').trim();
    c.whatsapp = String(c.whatsapp || '').replace(/\D/g, '');
    c.priceFrom = String(c.priceFrom || '').trim();
    c.replyWithin = String(c.replyWithin || '').trim() || '24 hours';
    c.daysBeforeAskingAgain = Math.max(0, Number(c.daysBeforeAskingAgain) || 0);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) c.email = '';
    return c;
})();
const offerMode = () => OFFER.formspreeUrl ? 'formspree' : OFFER.web3formsKey ? 'web3forms' : OFFER.email ? 'mailto' : '';
const offerEnabled = () => OFFER.enabled === true && (!!offerMode() || !!OFFER.whatsapp);

const od = {
    modal: $('offer-modal'), card: document.querySelector('#offer-modal .offer-card'),
    formView: $('offer-form-view'), doneView: $('offer-done-view'), form: $('offer-form'),
    title: $('offer-title'), sub: $('offer-sub'), price: $('offer-price'), fields: $('offer-fields'),
    email: $('offer-email'), need: $('offer-need'), hp: $('offer-hp'),
    includeWrap: $('offer-include-wrap'), include: $('offer-include'), includeText: $('offer-include-text'),
    error: $('offer-error'), send: $('offer-send'), wa: $('offer-wa'), skip: $('offer-skip'),
    close: $('offer-close'), back: $('offer-back'), doneText: $('offer-done-text'),
    section: $('offer-section'), openBtn: $('btn-offer-open'),
};
let _offerLastFocus = null;

function offerStore() { try { return JSON.parse(localStorage.getItem(OFFER_KEY)) || {}; } catch (e) { return {}; } }
function offerSave(patch) { try { localStorage.setItem(OFFER_KEY, JSON.stringify(Object.assign(offerStore(), patch))); } catch (e) {} }
function offerTrack(name) { try { if (typeof window.gtag === 'function') window.gtag('event', 'offer_' + name); } catch (e) {} }

function offerShouldAutoShow() {
    if (!offerEnabled() || state.offerShown || !state.loaded || state.changeCount < 1) return false;
    if (!od.modal.classList.contains('hidden')) return false;
    const st = offerStore();
    if (st.sentAt) return false;
    if (st.dismissedAt && Date.now() - st.dismissedAt < OFFER.daysBeforeAskingAgain * 864e5) return false;
    return true;
}

function offerWaLink() {
    const need = od.need.value.trim();
    const text = 'Hi, I just edited a page on Teasy and would like help finishing it.' + (need ? '\n\n' + need : '');
    return 'https://wa.me/' + OFFER.whatsapp + '?text=' + encodeURIComponent(text);
}

function openOffer(auto) {
    if (!offerEnabled()) return;
    const mode = offerMode();
    _offerLastFocus = document.activeElement;
    od.title.textContent = auto ? 'Your file is saved' : 'Get it done for you';
    od.sub.textContent = mode
        ? `Want it finished for you? Tell us what you need and we'll reply within ${OFFER.replyWithin}.`
        : `Want it finished for you? Message us and we'll reply within ${OFFER.replyWithin}.`;
    od.price.textContent = OFFER.priceFrom ? `Edits from ${OFFER.priceFrom}` : '';
    od.price.classList.toggle('hidden', !OFFER.priceFrom);
    od.fields.classList.toggle('hidden', !mode);
    od.send.classList.toggle('hidden', !mode);
    od.error.classList.add('hidden');
    od.send.disabled = false; od.send.textContent = 'Send request';
    od.wa.classList.toggle('hidden', !OFFER.whatsapp);
    od.wa.classList.toggle('btn-solid', !mode); od.wa.classList.toggle('btn-soft', !!mode);
    if (OFFER.whatsapp) od.wa.href = offerWaLink();

    // optionally attach the edited page (only when requests are sent through a form service)
    const canAttach = (mode === 'formspree' || mode === 'web3forms') && state.loaded;
    od.includeWrap.classList.toggle('hidden', !canAttach);
    od.include.checked = false; od.include.disabled = false;
    od.includeWrap.classList.remove('is-disabled');
    od.includeText.textContent = 'Include my edited page so you can see it';
    if (canAttach && getCleanHTML().length > OFFER_MAX_ATTACH) {
        od.include.disabled = true;
        od.includeWrap.classList.add('is-disabled');
        od.includeText.textContent = "Your page is too big to attach here. We'll ask you to email it.";
    }

    od.formView.classList.remove('hidden');
    od.doneView.classList.add('hidden');
    od.modal.classList.remove('hidden');
    offerTrack(auto ? 'shown' : 'opened');

    // on phones, don't pop the keyboard up straight away; it would hide the message
    setTimeout(() => {
        if (isMobileLayout() || !mode) od.title.setAttribute('tabindex', '-1'), od.title.focus({ preventScroll: true });
        else od.email.focus();
    }, 60);
}

function closeOffer(reason) {
    if (od.modal.classList.contains('hidden')) return;
    od.modal.classList.add('hidden');
    if (reason === 'dismiss') offerSave({ dismissedAt: Date.now() });
    try { if (_offerLastFocus && document.contains(_offerLastFocus)) _offerLastFocus.focus({ preventScroll: true }); } catch (e) {}
}

function offerShowError(html) { od.error.innerHTML = html; od.error.classList.remove('hidden'); }

function offerShowDone(email, mode) {
    od.doneText.textContent = mode === 'mailto'
        ? `Your email app should open with the request ready. Press send there to finish. If nothing opened, write to ${OFFER.email}.`
        : `Thank you. We'll email you at ${email} within ${OFFER.replyWithin}.`;
    od.formView.classList.add('hidden');
    od.doneView.classList.remove('hidden');
    od.back.focus({ preventScroll: true });
}

async function offerSubmit(e) {
    e.preventDefault();
    const mode = offerMode();
    if (!mode) return;
    const email = od.email.value.trim();
    const need = od.need.value.trim();
    if (od.hp.value) { offerShowDone(email || 'you', mode); return; }       // hidden field filled in = a bot; pretend it worked
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { offerShowError('Enter a valid email address so we can reply.'); od.email.focus(); return; }
    if (need.length < 5) { offerShowError('Tell us briefly what you need done.'); od.need.focus(); return; }
    od.error.classList.add('hidden');

    const attach = !od.includeWrap.classList.contains('hidden') && od.include.checked && !od.include.disabled;
    const pageName = state.fileName || '(pasted code)';
    const message = `${need}\n\n---\nPage: ${pageName}\nEdits made in Teasy: ${state.changeCount}`;
    const subject = 'Teasy: done-for-you request';
    od.send.disabled = true; od.send.textContent = 'Sending…';

    try {
        if (mode === 'mailto') {
            const a = document.createElement('a');
            a.href = `mailto:${OFFER.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`${need}\n\nMy email: ${email}\nPage: ${pageName}`)}`;
            document.body.appendChild(a); a.click(); a.remove();
        } else {
            const payload = mode === 'formspree'
                ? { email, message, page_name: pageName, _subject: subject, _gotcha: '' }
                : { access_key: OFFER.web3formsKey, subject, from_name: 'Teasy', email, message, page_name: pageName, botcheck: false };
            if (attach) payload.edited_page_html = getCleanHTML();
            const ctl = new AbortController();
            const timer = setTimeout(() => ctl.abort(), 15000);
            let res;
            try {
                res = await fetch(mode === 'formspree' ? OFFER.formspreeUrl : 'https://api.web3forms.com/submit', {
                    method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                    body: JSON.stringify(payload), signal: ctl.signal,
                });
            } finally { clearTimeout(timer); }
            let ok = res.ok;
            if (ok && mode === 'web3forms') { try { ok = (await res.json()).success !== false; } catch (e) {} }
            if (!ok) throw new Error('bad status ' + res.status);
        }
        offerSave({ sentAt: Date.now() });
        offerTrack('sent');
        offerShowDone(email, mode);
    } catch (err) {
        od.send.disabled = false; od.send.textContent = 'Send request';
        let fallback = '';
        if (OFFER.email) fallback = ` Or email us at <a href="mailto:${OFFER.email}">${OFFER.email}</a>.`;
        else if (OFFER.whatsapp) fallback = ' Or use the WhatsApp button below.';
        offerShowError("That didn't send. Check your connection and try again." + fallback);
    }
}

function maybeOfferAfterDownload() {
    if (!offerShouldAutoShow()) return;
    state.offerShown = true;                       // at most once per visit
    setTimeout(() => { if (od.modal.classList.contains('hidden')) openOffer(true); }, 1400);
}

function initOffer() {
    if (!offerEnabled()) return;                   // stays invisible: no sidebar entry, no pop-up
    od.section.classList.remove('hidden');
    od.openBtn.addEventListener('click', () => openOffer(false));
    // "Want us to do it for you?" blocks at the bottom of guide pages
    document.querySelectorAll('[data-offer-block]').forEach(el => { el.hidden = false; });
    document.querySelectorAll('[data-offer-price]').forEach(el => { el.textContent = OFFER.priceFrom ? `Edits from ${OFFER.priceFrom}. ` : ''; });
    document.querySelectorAll('[data-offer-reply]').forEach(el => { el.textContent = OFFER.replyWithin; });
    document.querySelectorAll('[data-open-offer]').forEach(b => b.addEventListener('click', () => openOffer(false)));
    od.form.addEventListener('submit', offerSubmit);
    od.skip.addEventListener('click', () => closeOffer('dismiss'));
    od.close.addEventListener('click', () => closeOffer('dismiss'));
    od.back.addEventListener('click', () => closeOffer('sent'));
    od.modal.addEventListener('mousedown', e => { if (e.target === od.modal) closeOffer('dismiss'); });
    od.need.addEventListener('input', () => { if (OFFER.whatsapp) od.wa.href = offerWaLink(); });
    od.modal.addEventListener('keydown', e => {
        if (e.key === 'Escape') { e.stopPropagation(); closeOffer(od.doneView.classList.contains('hidden') ? 'dismiss' : 'sent'); return; }
        if (e.key !== 'Tab') return;
        const f = [...od.card.querySelectorAll('button, a[href], input, textarea')].filter(x => !x.disabled && x.tabIndex >= 0 && x.offsetParent !== null && !x.closest('.hidden'));
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === od.title)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
}

// ────────────────────────────────────────────────────────
//  BOOT
// ────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    initFonts();
    setupMessaging();
    setupFileHandlers();
    setupToolbar();
    initListeners();
    initExtras();
    initOffer();
    refreshRestore();
    setStatus('Ready. Open a page to start editing');
});
