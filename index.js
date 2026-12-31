// 番外 · 酒馆版：生成、存储你和角色的番外（界面在 app.html，用 iframe 打开，样式不受酒馆主题影响）
(function () {
'use strict';
const VER = '1.6.0';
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
    wrap.classList.remove('mini'); mode = 'full'; clearInterval(timer);
    const f0 = fw(); seenDone = f0 ? f0.state().done : 0;
    wrap.style.display = 'block';
    document.documentElement.style.overflow = 'hidden';
    const go = () => { const f = fw(); if (f) f.open(tab); };
    if (fw()) go(); else frame.addEventListener('load', () => setTimeout(go, 50), { once: true });
    if (!armed) { try { history.pushState({ fanwai: 1 }, ''); armed = true; } catch (e) { /* */ } }
}
function hideApp() {
    if (!wrap) return;
    wrap.style.display = 'none'; mode = 'off';
    document.documentElement.style.overflow = '';
    if (armed) { armed = false; try { if (history.state && history.state.fanwai) history.back(); } catch (e) { /* */ } }
}
function close() { hideApp(); if (wrap) wrap.classList.remove('mini'); mode = 'off'; clearInterval(timer); }

/* ---------- 小窗：缩成顶部的小窗口，边玩边等；点放大回全屏，长按顶条关掉 ---------- */
let mode = 'off'; // off | full | mini
function miniCSS() {
    if (document.getElementById('fanwai-mini-css')) return;
    const st = document.createElement('style'); st.id = 'fanwai-mini-css';
    st.textContent = `
#fanwai-st .fw-bar{display:none}
#fanwai-st.mini{inset:auto!important;left:8px!important;right:8px!important;top:var(--fw-top,50px)!important;bottom:auto!important;height:var(--fw-h,46dvh)!important;border-radius:16px;overflow:hidden;
box-shadow:0 10px 34px rgba(0,0,0,.45);border:1px solid var(--SmartThemeBorderColor,rgba(255,255,255,.15));display:flex!important;flex-direction:column}
#fanwai-st.mini .fw-bar{display:flex;align-items:center;gap:8px;height:34px;flex:none;padding:0 6px 0 12px;background:var(--SmartThemeBlurTintColor,#181818);color:var(--SmartThemeBodyColor,#ddd);
touch-action:none;user-select:none;-webkit-user-select:none;font-size:13px;border-bottom:1px solid var(--SmartThemeBorderColor,rgba(255,255,255,.1))}
#fanwai-st.mini .fw-bar .fw-grip{width:28px;height:4px;border-radius:2px;background:currentColor;opacity:.35;flex:none}
#fanwai-st.mini .fw-bar .fw-tt{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:.85}
#fanwai-st.mini .fw-bar .fw-b{width:30px;height:28px;display:flex;align-items:center;justify-content:center;border-radius:8px;opacity:.8;cursor:pointer}
#fanwai-st.mini .fw-bar.press{opacity:.6}
#fanwai-st.mini iframe{flex:1;height:auto!important;min-height:0}
#fanwai-st.mini .fw-rs{position:absolute;left:50%;bottom:0;width:60px;height:14px;margin-left:-30px;touch-action:none;cursor:ns-resize;display:flex;align-items:center;justify-content:center}
#fanwai-st.mini .fw-rs:after{content:"";width:36px;height:4px;border-radius:2px;background:var(--SmartThemeBodyColor,#ddd);opacity:.4}
#fanwai-st:not(.mini) .fw-rs{display:none}`;
    document.head.appendChild(st);
}
function buildBar() {
    if (wrap.querySelector('.fw-bar')) return;
    const bar = document.createElement('div'); bar.className = 'fw-bar';
    bar.innerHTML = '<span class="fw-grip"></span><span class="fw-tt">番外</span><span class="fw-b" data-fw="full" title="全屏"><i class="fa-solid fa-expand"></i></span><span class="fw-b" data-fw="close" title="关闭"><i class="fa-solid fa-xmark"></i></span>';
    wrap.insertBefore(bar, frame);
    const rs = document.createElement('div'); rs.className = 'fw-rs'; wrap.appendChild(rs);
    // 顶条：拖动上下移动，长按关掉
    let down = false, moved = false, longed = false, sy = 0, st0 = 0, lp = 0;
    bar.addEventListener('pointerdown', e => {
        const b = e.target.closest('[data-fw]');
        if (b) { e.stopPropagation(); return; }
        down = true; moved = false; longed = false; sy = e.clientY; st0 = wrap.getBoundingClientRect().top;
        bar.classList.add('press'); try { bar.setPointerCapture(e.pointerId); } catch (er) { /* */ }
        lp = setTimeout(() => { if (!moved) { longed = true; bar.classList.remove('press'); close(); try { toastr.info('番外小窗已关，顶栏羽毛图标能再打开', '', { timeOut: 2200 }); } catch (er) { /* */ } } }, 600);
    });
    bar.addEventListener('pointermove', e => {
        if (!down) return; const dy = e.clientY - sy;
        if (!moved && Math.abs(dy) > 6) { moved = true; clearTimeout(lp); }
        if (moved) { const t = Math.max(0, Math.min(innerHeight - 80, st0 + dy)); wrap.style.setProperty('--fw-top', t + 'px'); }
    });
    const up = () => { if (!down) return; down = false; clearTimeout(lp); bar.classList.remove('press'); if (moved) savePos(); };
    bar.addEventListener('pointerup', up); bar.addEventListener('pointercancel', up);
    bar.addEventListener('click', e => { const b = e.target.closest('[data-fw]'); if (!b) return; if (b.dataset.fw === 'full') open(); else close(); });
    bar.addEventListener('contextmenu', e => e.preventDefault());
    // 底边：拖动改高度
    let rd = false, ry = 0, h0 = 0;
    rs.addEventListener('pointerdown', e => { rd = true; ry = e.clientY; h0 = wrap.getBoundingClientRect().height; try { rs.setPointerCapture(e.pointerId); } catch (er) { /* */ } e.stopPropagation(); });
    rs.addEventListener('pointermove', e => { if (!rd) return; const h = Math.max(160, Math.min(innerHeight - 40, h0 + e.clientY - ry)); wrap.style.setProperty('--fw-h', h + 'px'); });
    const rup = () => { if (rd) { rd = false; savePos(); } };
    rs.addEventListener('pointerup', rup); rs.addEventListener('pointercancel', rup);
}
function savePos() { try { localStorage.setItem('fanwai-mini-pos', JSON.stringify({ top: wrap.style.getPropertyValue('--fw-top'), h: wrap.style.getPropertyValue('--fw-h') })); } catch (e) { /* */ } }
function minimize() {
    if (!wrap) return;
    miniCSS(); buildBar();
    document.documentElement.style.overflow = '';
    if (!wrap.style.getPropertyValue('--fw-top')) {
        let pos = null; try { pos = JSON.parse(localStorage.getItem('fanwai-mini-pos') || 'null'); } catch (e) { /* */ }
        const tb = document.getElementById('top-bar') || document.getElementById('top-settings-holder');
        wrap.style.setProperty('--fw-top', (pos && pos.top) || ((tb ? tb.getBoundingClientRect().bottom : 0) + 6) + 'px');
        wrap.style.setProperty('--fw-h', (pos && pos.h) || '46dvh');
    }
    wrap.classList.add('mini'); wrap.style.display = 'flex'; mode = 'mini';
    tick(); clearInterval(timer); timer = setInterval(tick, 1000);
}
function tick() {
    if (mode !== 'mini') return clearInterval(timer);
    const f = fw(); const s = f ? f.state() : { state: 'idle' };
    let t = '番外 · 长按这条关掉';
    if (s.state === 'run') t = `正在写 ${s.secs ? s.secs + ' 秒' : ''}${s.words ? ' · ' + s.words + ' 字' : ''}`;
    else if (s.done && s.done !== seenDone) t = '写好了';
    else if (s.state === 'err') t = '没写成';
    const el = wrap.querySelector('.fw-tt'); if (el && el.textContent !== t) el.textContent = t;
}
function hideBall() { /* 旧版悬浮球已去掉 */ }

window.addEventListener('popstate', () => {
    if (!armed || !isOpen() || mode === 'mini') return;
    armed = false; document.documentElement.style.overflow = '';
    // 用返回键退出时，如果还在写就变成小窗，否则关掉
    const f = fw(); if (f && f.state().state === 'run') minimize(); else { wrap.style.display = 'none'; mode = 'off'; }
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
    box.innerHTML = '<div class="inline-drawer-toggle inline-drawer-header"><b>番外</b><div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div></div><div class="inline-drawer-content"><p style="margin:6px 0">生成、存储你和角色的番外。顶栏的羽毛图标、魔杖菜单都能打开；里面点小窗按钮可以缩成顶部小窗，边玩边等，长按小窗顶条关掉。</p><div class="menu_button" style="display:inline-flex" data-o="">打开番外</div> <div class="menu_button" style="display:inline-flex" data-o="gen">写番外</div></div>';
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
