// 番外 · 酒馆版：生成、存储你和角色的番外（界面在 app.html，用 iframe 打开，样式不受酒馆主题影响）
(function () {
'use strict';
const NAME = '番外';
const BASE = (() => {
    const t = [...document.querySelectorAll('script[src*="st-fanwai"],link[href*="st-fanwai"]')].map(x => x.src || x.href)[0] || (document.currentScript && document.currentScript.src);
    return t ? t.replace(/[^/]*(\?.*)?$/, '') : '/scripts/extensions/third-party/st-fanwai/';
})();
let wrap = null, frame = null, armed = false;
function mount() {
    if (wrap) return;
    wrap = document.createElement('div');
    wrap.id = 'fanwai-st';
    wrap.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:var(--SmartThemeBlurTintColor,#111);display:none;height:100dvh';
    frame = document.createElement('iframe');
    frame.src = BASE + 'app.html?v=1.4.0';
    frame.style.cssText = 'border:0;width:100%;height:100%;display:block;background:transparent';
    frame.setAttribute('allow', 'clipboard-write');
    wrap.appendChild(frame);
    ['click', 'mousedown', 'touchstart', 'pointerdown', 'keydown', 'wheel'].forEach(t => wrap.addEventListener(t, e => e.stopPropagation()));
    document.body.appendChild(wrap);
}
function open(tab) {
    mount();
    wrap.style.display = 'block';
    document.documentElement.style.overflow = 'hidden';
    const go = () => { try { frame.contentWindow.FW && frame.contentWindow.FW.open(tab); } catch (e) { /* */ } };
    if (frame.contentWindow && frame.contentWindow.FW) go(); else frame.addEventListener('load', () => setTimeout(go, 50), { once: true });
    if (!armed) { try { history.pushState({ fanwai: 1 }, ''); armed = true; } catch (e) { /* */ } }
}
function close() {
    if (!wrap) return;
    wrap.style.display = 'none';
    document.documentElement.style.overflow = '';
    if (armed) { armed = false; try { if (history.state && history.state.fanwai) history.back(); } catch (e) { /* */ } }
}
window.addEventListener('popstate', () => {
    if (!armed || !wrap || wrap.style.display === 'none') return;
    armed = false; wrap.style.display = 'none'; document.documentElement.style.overflow = '';
});
function addWandItem() {
    if (document.getElementById('fanwai-wand')) return;
    const menu = document.getElementById('extensionsMenu'); if (!menu) return;
    const it = document.createElement('div');
    it.id = 'fanwai-wand'; it.className = 'list-group-item flex-container flexGap5 interactable'; it.tabIndex = 0; it.title = NAME;
    it.innerHTML = '<div class="fa-solid fa-feather-pointed extensionsMenuExtensionButton"></div><span>番外</span>';
    it.addEventListener('click', () => { try { menu.style.display = 'none'; } catch (e) { /* */ } open(); });
    menu.appendChild(it);
}
function addSettingsPanel() {
    if (document.getElementById('fanwai-settings')) return;
    const host = document.getElementById('extensions_settings2') || document.getElementById('extensions_settings'); if (!host) return;
    const box = document.createElement('div');
    box.id = 'fanwai-settings'; box.className = 'inline-drawer';
    box.innerHTML = '<div class="inline-drawer-toggle inline-drawer-header"><b>番外</b><div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div></div><div class="inline-drawer-content"><p style="margin:6px 0">生成、存储你和角色的番外。也可以从输入框左边的魔杖菜单打开。</p><div class="menu_button" style="display:inline-flex" data-o="">打开番外</div> <div class="menu_button" style="display:inline-flex" data-o="gen">写番外</div></div>';
    box.querySelectorAll('[data-o]').forEach(b => b.addEventListener('click', () => open(b.dataset.o || undefined)));
    host.appendChild(box);
}
function init() {
    const ui = () => { addWandItem(); addSettingsPanel(); };
    ui();
    let n = 0; const t = setInterval(() => { ui(); if ((document.getElementById('fanwai-wand') && document.getElementById('fanwai-settings')) || ++n > 30) clearInterval(t); }, 1000);
    try {
        const c = window.SillyTavern.getContext();
        if (c.eventSource && c.eventTypes) {
            if (c.eventTypes.APP_READY) c.eventSource.on(c.eventTypes.APP_READY, ui);
            if (c.eventTypes.CHAT_CHANGED) c.eventSource.on(c.eventTypes.CHAT_CHANGED, () => { try { if (wrap && wrap.style.display !== 'none') frame.contentWindow.FW.refresh(); } catch (e) { /* */ } });
        }
    } catch (e) { /* */ }
    window.FanwaiST = { open, close, version: '1.4.0' };
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
