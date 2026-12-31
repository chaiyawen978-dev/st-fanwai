// 番外 · 酒馆版：生成、存储你和角色的番外（界面在 app.html，用 iframe 打开，样式不受酒馆主题影响）
(function () {
'use strict';
const VER = '1.5.0';
const BASE = (() => {
    const t = [...document.querySelectorAll('script[src*="st-fanwai"],link[href*="st-fanwai"]')].map(x => x.src || x.href)[0] || (document.currentScript && document.currentScript.src);
    return t ? t.replace(/[^/]*(\?.*)?$/, '') : '/scripts/extensions/third-party/st-fanwai/';
})();
let wrap = null, frame = null, armed = false, ball = null, timer = 0, seenDone = 0;
const isOpen = () => wrap && wrap.style.display !== 'none';

function mount() {
    if (wrap) return;
    wrap = document.createElement('div');
    wrap.id = 'fanwai-st';
    wrap.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:var(--SmartThemeBlurTintColor,#111);display:none;height:100dvh';
    frame = document.createElement('iframe');
    frame.src = BASE + 'app.html?v=' + VER;
    frame.style.cssText = 'border:0;width:100%;height:100%;display:block;background:transparent';
    frame.setAttribute('allow', 'clipboard-write');
    wrap.appendChild(frame);
    ['click', 'mousedown', 'touchstart', 'pointerdown', 'keydown', 'wheel'].forEach(t => wrap.addEventListener(t, e => e.stopPropagation()));
    document.body.appendChild(wrap);
}
function fw() { try { return frame && frame.contentWindow && frame.contentWindow.FW; } catch (e) { return null; } }
function open(tab) {
    mount();
    hideBall();
    wrap.style.display = 'block';
    document.documentElement.style.overflow = 'hidden';
    const go = () => { const f = fw(); if (f) f.open(tab); };
    if (fw()) go(); else frame.addEventListener('load', () => setTimeout(go, 50), { once: true });
    if (!armed) { try { history.pushState({ fanwai: 1 }, ''); armed = true; } catch (e) { /* */ } }
}
function hideApp() {
    if (!wrap) return;
    wrap.style.display = 'none';
    document.documentElement.style.overflow = '';
    if (armed) { armed = false; try { if (history.state && history.state.fanwai) history.back(); } catch (e) { /* */ } }
}
function close() { hideApp(); hideBall(); }

/* ---------- 小窗：缩成悬浮球，边玩边等；点一下回来，长按关掉 ---------- */
function ballCSS() {
    if (document.getElementById('fanwai-ball-css')) return;
    const st = document.createElement('style'); st.id = 'fanwai-ball-css';
    st.textContent = `
#fanwai-ball{position:fixed;z-index:2147482999;right:12px;top:30%;display:flex;align-items:center;gap:8px;padding:6px 12px 6px 6px;border-radius:26px;
background:var(--SmartThemeBlurTintColor,rgba(20,20,20,.9));color:var(--SmartThemeBodyColor,#eee);border:1px solid var(--SmartThemeBorderColor,rgba(255,255,255,.15));
box-shadow:0 4px 18px rgba(0,0,0,.35);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);touch-action:none;user-select:none;-webkit-user-select:none;cursor:pointer;max-width:72vw;transition:transform .15s}
#fanwai-ball .fb-ic{width:34px;height:34px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;background:var(--SmartThemeBodyColor,#eee);color:var(--SmartThemeBlurTintColor,#111);font-size:15px}
#fanwai-ball .fb-t{font-size:13px;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#fanwai-ball .fb-t small{display:block;opacity:.65;font-size:11px}
#fanwai-ball.run .fb-ic{animation:fanwaiSpin 1.6s linear infinite}
#fanwai-ball.done .fb-ic{background:var(--SmartThemeQuoteColor,#e18a24);color:#fff}
#fanwai-ball.err .fb-ic{background:#d33b2f;color:#fff}
#fanwai-ball.press{transform:scale(.92)}
#fanwai-ball.mini{padding:6px}
#fanwai-ball.mini .fb-t{display:none}
@keyframes fanwaiSpin{to{transform:rotate(360deg)}}`;
    document.head.appendChild(st);
}
function minimize() {
    if (!wrap) return;
    hideApp();
    showBall();
}
function showBall() {
    ballCSS();
    if (!ball) {
        ball = document.createElement('div');
        ball.id = 'fanwai-ball';
        ball.innerHTML = '<div class="fb-ic"><i class="fa-solid fa-feather-pointed"></i></div><div class="fb-t"></div>';
        document.body.appendChild(ball);
        let pos = null; try { pos = JSON.parse(localStorage.getItem('fanwai-ball-pos') || 'null'); } catch (e) { /* */ }
        if (pos && pos.y < innerHeight - 40) { ball.style.left = Math.min(pos.x, innerWidth - 60) + 'px'; ball.style.top = pos.y + 'px'; ball.style.right = 'auto'; } else { ball.style.right = '12px'; ball.style.top = Math.round(innerHeight * 0.38) + 'px'; }
        bindBall();
    }
    ball.style.display = 'flex';
    const f = fw(); seenDone = f ? f.state().done : 0;
    tick(); clearInterval(timer); timer = setInterval(tick, 1000);
}
function hideBall() { if (ball) ball.style.display = 'none'; clearInterval(timer); }
function tick() {
    if (!ball) return;
    const f = fw(); const s = f ? f.state() : { state: 'idle' };
    let cls = '', t = '番外<small>点一下回来，长按关掉</small>';
    if (s.state === 'run') { cls = 'run'; t = `正在写 ${s.secs ? s.secs + ' 秒' : ''}<small>${s.words ? s.words + ' 字 · ' : ''}${esc(s.title)}</small>`; }
    else if (s.done && s.done !== seenDone) { cls = 'done'; t = '写好了<small>点一下看</small>'; }
    else if (s.state === 'err') { cls = 'err'; t = '没写成<small>点一下看看</small>'; }
    else if (!s.title) cls = 'mini';
    ball.className = cls;
    const el = ball.querySelector('.fb-t'); if (el.innerHTML !== t) el.innerHTML = t;
}
function esc(x) { return String(x || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).slice(0, 40); }
function bindBall() {
    let sx = 0, sy = 0, ox = 0, oy = 0, moved = false, lp = 0, down = false, longed = false;
    ball.addEventListener('pointerdown', e => {
        down = true; moved = false; longed = false; sx = e.clientX; sy = e.clientY;
        const r = ball.getBoundingClientRect(); ox = r.left; oy = r.top;
        ball.classList.add('press'); try { ball.setPointerCapture(e.pointerId); } catch (er) { /* */ }
        lp = setTimeout(() => { if (!moved) { longed = true; ball.classList.remove('press'); hideBall(); toastr && toastr.info && toastr.info('番外小窗已关，在魔杖菜单或顶栏里能再打开', '', { timeOut: 2500 }); } }, 650);
        e.preventDefault(); e.stopPropagation();
    });
    ball.addEventListener('pointermove', e => {
        if (!down) return;
        const dx = e.clientX - sx, dy = e.clientY - sy;
        if (!moved && Math.hypot(dx, dy) > 6) { moved = true; clearTimeout(lp); }
        if (moved) {
            const w = ball.offsetWidth, h = ball.offsetHeight;
            ball.style.left = Math.max(4, Math.min(innerWidth - w - 4, ox + dx)) + 'px';
            ball.style.top = Math.max(4, Math.min(innerHeight - h - 4, oy + dy)) + 'px';
            ball.style.right = 'auto';
        }
    });
    const up = e => {
        if (!down) return; down = false; clearTimeout(lp); ball.classList.remove('press');
        if (moved) { try { localStorage.setItem('fanwai-ball-pos', JSON.stringify({ x: parseInt(ball.style.left), y: parseInt(ball.style.top) })); } catch (er) { /* */ } }
        else if (!longed) open();
        e.stopPropagation();
    };
    ball.addEventListener('pointerup', up);
    ball.addEventListener('pointercancel', () => { down = false; clearTimeout(lp); ball.classList.remove('press'); });
    ball.addEventListener('click', e => e.stopPropagation());
    ball.addEventListener('contextmenu', e => e.preventDefault());
}

window.addEventListener('popstate', () => {
    if (!armed || !isOpen()) return;
    armed = false; wrap.style.display = 'none'; document.documentElement.style.overflow = '';
    // 用返回键退出时，如果还在写就留个小窗
    const f = fw(); if (f && f.state().state === 'run') showBall();
});

/* ---------- 入口：魔杖菜单、顶栏、扩展设置 ---------- */
function addWandItem() {
    if (document.getElementById('fanwai-wand')) return;
    const menu = document.getElementById('extensionsMenu'); if (!menu) return;
    const it = document.createElement('div');
    it.id = 'fanwai-wand'; it.className = 'list-group-item flex-container flexGap5 interactable'; it.tabIndex = 0; it.title = '番外';
    it.innerHTML = '<div class="fa-solid fa-feather-pointed extensionsMenuExtensionButton"></div><span>番外</span>';
    it.addEventListener('click', () => { try { menu.style.display = 'none'; } catch (e) { /* */ } open(); });
    menu.appendChild(it);
}
function addTopButton() {
    if (document.getElementById('fanwai-top')) return;
    const holder = document.getElementById('top-settings-holder'); if (!holder) return;
    const d = document.createElement('div');
    d.id = 'fanwai-top'; d.className = 'drawer';
    d.innerHTML = '<div class="drawer-toggle"><div class="drawer-icon fa-solid fa-feather-pointed closedIcon interactable" title="番外" tabindex="0"></div></div>';
    d.querySelector('.drawer-icon').addEventListener('click', e => { e.stopPropagation(); open(); });
    holder.appendChild(d);
}
function addSettingsPanel() {
    if (document.getElementById('fanwai-settings')) return;
    const host = document.getElementById('extensions_settings2') || document.getElementById('extensions_settings'); if (!host) return;
    const box = document.createElement('div');
    box.id = 'fanwai-settings'; box.className = 'inline-drawer';
    box.innerHTML = '<div class="inline-drawer-toggle inline-drawer-header"><b>番外</b><div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div></div><div class="inline-drawer-content"><p style="margin:6px 0">生成、存储你和角色的番外。顶栏的羽毛图标、魔杖菜单都能打开；里面点小窗按钮可以缩成悬浮球，边玩边等，长按悬浮球关掉。</p><div class="menu_button" style="display:inline-flex" data-o="">打开番外</div> <div class="menu_button" style="display:inline-flex" data-o="gen">写番外</div></div>';
    box.querySelectorAll('[data-o]').forEach(b => b.addEventListener('click', () => open(b.dataset.o || undefined)));
    host.appendChild(box);
}
function init() {
    const ui = () => { addWandItem(); addTopButton(); addSettingsPanel(); };
    ui();
    let n = 0; const t = setInterval(() => { ui(); if ((document.getElementById('fanwai-wand') && document.getElementById('fanwai-settings') && document.getElementById('fanwai-top')) || ++n > 30) clearInterval(t); }, 1000);
    try {
        const c = window.SillyTavern.getContext();
        if (c.eventSource && c.eventTypes) {
            if (c.eventTypes.APP_READY) c.eventSource.on(c.eventTypes.APP_READY, ui);
            if (c.eventTypes.CHAT_CHANGED) c.eventSource.on(c.eventTypes.CHAT_CHANGED, () => { try { if (isOpen()) fw().refresh(); } catch (e) { /* */ } });
        }
    } catch (e) { /* */ }
    window.FanwaiST = { open, close, minimize, version: VER };
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
