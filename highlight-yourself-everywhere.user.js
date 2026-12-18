// ==UserScript==
// @name         Torn - Highlight Yourself Everywhere
// @namespace    https://www.torn.com/userscripts/snowmanyayo/highlight-myself
// @version      3.0.3
// @description  Requires Highlight Yourself Everywhere. Adds background opacity, a compact preferences panel and an optional author profile link. Does not send payments.
// @author       Snowmanyayo [4465060]
// @match        https://www.torn.com/*
// @run-at       document-idle
// @noframes
// @grant        none
// @license      MIT
// ==/UserScript==

/* SMH_COMPACT_CONTROLS_1_0_0
 * Non-destructive UI enhancement for Torn - Highlight Yourself Everywhere v3.0.2.
 * The original highlighter, account detection, saved page choices, API and
 * settings dialog are not replaced. No network requests or payments are made.
 * Only the opacity percentage is stored, in Torn's localStorage on this device.
 */
(function highlightCompactControls() {
    'use strict';

    const PANEL_ID = 'smh2-preferences-panel';
    const ROW_CLASS = 'smh2-my-member-row';
    const STYLE_ID = 'smh31-compact-style';
    const OPACITY_ID = 'smh31-opacity';
    const STORAGE_KEY = 'smh31_highlight_opacity_percent';
    const AUTHOR_URL = 'https://www.torn.com/profiles.php?XID=4465060';
    const INSTANCE_ATTRIBUTE = 'data-smh31-compact-controls';
    const STEPS = Object.freeze([20, 30, 40, 50, 60, 70, 80, 90, 100]);
    const root = document.documentElement;
    if (!root || root.hasAttribute(INSTANCE_ATTRIBUTE)) return;
    root.setAttribute(INSTANCE_ATTRIBUTE, '1');

    function validOpacity(value) {
        // Do not coerce missing, empty, boolean, fractional or corrupt values.
        if (typeof value !== 'string' && typeof value !== 'number') return 100;
        if (typeof value === 'string' && !/^\d{2,3}$/.test(value)) return 100;
        const number = Number(value);
        return STEPS.includes(number) ? number : 100;
    }

    let storageWorks = true;
    let opacity = 100;
    try {
        opacity = validOpacity(localStorage.getItem(STORAGE_KEY));
    } catch (_) {
        storageWorks = false;
    }

    const stylesheet = document.createElement('style');
    stylesheet.id = STYLE_ID;
    (document.head || root).appendChild(stylesheet);

    const panelCSS = `
#${PANEL_ID}[data-smh31-compact] {
    box-sizing: border-box !important;
    width: 50% !important;
    min-width: min(340px, 100%) !important;
    max-width: 100% !important;
    height: auto !important;
    min-height: 0 !important;
    padding: 8px !important;
    display: grid !important;
    grid-template-columns: minmax(0, 1fr) !important;
    gap: 4px !important;
    /* Deliberately inherit the original panel font, size and colours. */
}
#${PANEL_ID}[data-smh31-compact] > strong,
#${PANEL_ID}[data-smh31-compact] #smh2-prefs-account {
    margin: 0 !important;
    min-width: 0 !important;
    overflow-wrap: anywhere !important;
}
#${PANEL_ID}[data-smh31-compact] .smh2-pref-controls {
    display: grid !important;
    grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr) minmax(0, .75fr) !important;
    align-items: end !important;
    gap: 8px !important;
    margin: 0 !important;
    min-width: 0 !important;
}
#${PANEL_ID}[data-smh31-compact] .smh2-pref-controls > label {
    display: flex !important;
    flex-direction: column !important;
    align-items: flex-start !important;
    justify-content: flex-end !important;
    gap: 2px !important;
    margin: 0 !important;
    min-width: 0 !important;
    overflow-wrap: anywhere !important;
    font: inherit !important;
}
#${PANEL_ID}[data-smh31-compact] input[type="color"] {
    box-sizing: border-box !important;
    width: 48px !important;
    min-width: 0 !important;
    max-width: 100% !important;
    height: 36px !important;
    margin: 0 !important;
    padding: 2px !important;
    cursor: pointer !important;
}
#${PANEL_ID}[data-smh31-compact] #${OPACITY_ID} {
    box-sizing: border-box !important;
    font: inherit !important;
    width: 100% !important;
    min-width: 0 !important;
    height: 36px !important;
    padding: 2px 4px !important;
    margin: 0 !important;
    color: #ffffff !important;
    background: #28313a !important;
    border: 1px solid #949da6 !important;
    border-radius: 4px !important;
    cursor: pointer !important;
}
#${PANEL_ID}[data-smh31-compact] .smh31-actions {
    display: flex !important;
    flex-wrap: wrap !important;
    align-items: center !important;
    gap: 4px 12px !important;
    min-width: 0 !important;
}
#${PANEL_ID}[data-smh31-compact] #smh2-prefs-configure {
    font: inherit !important;
    min-height: 36px !important;
    padding: 4px 10px !important;
    margin: 0 !important;
    max-width: 100% !important;
    white-space: normal !important;
}
#${PANEL_ID}[data-smh31-compact] .smh31-tip {
    display: inline-flex !important;
    align-items: center !important;
    box-sizing: border-box !important;
    min-height: 36px !important;
    font: inherit !important;
    color: inherit !important;
    text-decoration: underline !important;
    text-underline-offset: 3px !important;
    cursor: pointer !important;
}
#${PANEL_ID}[data-smh31-compact] :is(button, select, input, a):focus-visible {
    outline: 2px solid currentColor !important;
    outline-offset: 2px !important;
}
#${PANEL_ID}[data-smh31-compact] .smh31-status {
    /* Keep save feedback available to assistive technology without another row. */
    position: absolute !important;
    width: 1px !important;
    height: 1px !important;
    padding: 0 !important;
    margin: -1px !important;
    overflow: hidden !important;
    clip: rect(0, 0, 0, 0) !important;
    white-space: nowrap !important;
    border: 0 !important;
}
@media (max-width: 400px) {
    #${PANEL_ID}[data-smh31-compact] {
        width: 100% !important;
        min-width: 0 !important;
    }
}
`;

    function readBackground() {
        // Read the original script's colour variable; never overwrite it.
        const value = getComputedStyle(root).getPropertyValue('--smh2-highlight-bg').trim();
        const full = /^#([0-9a-f]{6})$/i.exec(value);
        const short = /^#([0-9a-f]{3})$/i.exec(value);
        const hex = full ? full[1] : short ? [...short[1]].map(c => c + c).join('') : '';
        if (!hex) return null;
        return [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16));
    }

    function renderStyle() {
        const rgb = readBackground();
        let rows = '';
        // At 100%, or without the original script, leave its row CSS untouched.
        if (rgb && opacity < 100) {
            const tint = `rgba(${rgb.join(', ')}, ${opacity / 100})`;
            rows = `
.${ROW_CLASS}.${ROW_CLASS} {
    background-color: ${tint} !important;
    background-image: none !important;
}
/* The original script colours both table rows and their cells. Paint only
   the cells here, otherwise two 50% layers would appear 75% opaque. */
tr.${ROW_CLASS}.${ROW_CLASS} {
    background-color: transparent !important;
    background-image: none !important;
}
tr.${ROW_CLASS}.${ROW_CLASS} > :is(td, th) {
    background-color: ${tint} !important;
    background-image: none !important;
}
/* Avoid a second tint if an original marked name sits inside a marked row. */
.${ROW_CLASS} .${ROW_CLASS}.${ROW_CLASS},
.${ROW_CLASS} tr.${ROW_CLASS}.${ROW_CLASS} > :is(td, th) {
    background-color: transparent !important;
    background-image: none !important;
}
`;
        }
        const css = panelCSS + rows;
        if (stylesheet.textContent !== css) stylesheet.textContent = css;
    }

    function announce(panel, message) {
        const status = panel.querySelector('.smh31-status');
        if (status && status.textContent !== message) status.textContent = message;
        const select = panel.querySelector(`#${OPACITY_ID}`);
        if (select) select.title = storageWorks
            ? 'Background only. Changes save automatically on this device.'
            : 'Opacity works on this page, but browser storage is unavailable; it will not persist.';
    }

    function saveOpacity(value, panel) {
        opacity = validOpacity(value);
        try {
            localStorage.setItem(STORAGE_KEY, String(opacity));
            storageWorks = true;
        } catch (_) {
            storageWorks = false;
        }
        renderStyle();
        announce(panel, storageWorks
            ? `Highlight opacity ${opacity}%. Saved automatically.`
            : `Highlight opacity ${opacity}%. Not saved: browser storage is unavailable.`);
        panel.querySelector(`#${OPACITY_ID}`).value = String(opacity);
    }

    function enhancePanel() {
        const panel = document.getElementById(PANEL_ID);
        if (!panel || panel.hasAttribute('data-smh31-compact')) return;
        const background = panel.querySelector('#smh2-prefs-bg');
        const text = panel.querySelector('#smh2-prefs-text');
        const configure = panel.querySelector('#smh2-prefs-configure');
        const controls = panel.querySelector('.smh2-pref-controls');
        const backgroundLabel = background && background.closest('label');
        if (!background || !text || !configure || !controls || !backgroundLabel) return;
        // Only touch the known v3.0.2 UI, not a similarly named unrelated panel.
        panel.setAttribute('data-smh31-compact', '1');

        const label = document.createElement('label');
        label.htmlFor = OPACITY_ID;
        label.textContent = 'Opacity';
        const select = document.createElement('select');
        select.id = OPACITY_ID;
        select.setAttribute('aria-label', 'Highlight background opacity');
        for (const step of STEPS) {
            const option = document.createElement('option');
            option.value = String(step);
            option.textContent = `${step}%`;
            select.appendChild(option);
        }
        select.value = String(opacity);
        label.appendChild(select);
        backgroundLabel.insertAdjacentElement('afterend', label);
        select.addEventListener('change', () => saveOpacity(select.value, panel));

        const actions = document.createElement('div');
        actions.className = 'smh31-actions';
        configure.textContent = 'Settings';
        configure.setAttribute('aria-label', 'Edit player and highlighting settings');
        configure.title = 'Edit player, enabled pages and highlighting settings';
        // Move the original button, preserving its original click listener.
        actions.appendChild(configure);
        const tip = document.createElement('a');
        tip.className = 'smh31-tip';
        tip.href = AUTHOR_URL;
        tip.target = '_blank';
        tip.rel = 'noopener noreferrer';
        tip.textContent = 'Tip author ↗';
        tip.title = 'Optional: opens Snowmanyayo [4465060] on Torn. No money or items are sent automatically.';
        tip.setAttribute('aria-label', 'Tip Snowmanyayo: open the author’s Torn profile in a new tab. Optional.');
        actions.appendChild(tip);
        controls.insertAdjacentElement('afterend', actions);

        const oldNote = [...panel.children].find(node => node.tagName === 'P' &&
            node.id !== 'smh2-prefs-account' && /Colour changes save automatically\./i.test(node.textContent));
        const status = oldNote || document.createElement('p');
        status.className = 'smh31-status';
        status.setAttribute('role', 'status');
        status.setAttribute('aria-live', 'polite');
        if (!status.parentNode) panel.appendChild(status);
        announce(panel, storageWorks
            ? 'Colours and opacity save automatically.'
            : 'Opacity works on this page only: browser storage is unavailable.');
    }

    let queued = false;
    function scheduleRefresh() {
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => {
            queued = false;
            renderStyle();
            enhancePanel();
        });
    }

    // Watch only the original colour variable's host, not every page attribute.
    const colourObserver = new MutationObserver(scheduleRefresh);
    colourObserver.observe(root, { attributes: true, attributeFilter: ['style'] });

    const panelObserver = new MutationObserver(records => {
        for (const record of records) {
            for (const node of record.addedNodes) {
                if (node.nodeType !== Node.ELEMENT_NODE || node === stylesheet) continue;
                if (node.id === PANEL_ID || node.querySelector(`#${PANEL_ID}`) ||
                    (node.closest(`#${PANEL_ID}`) && !document.getElementById(PANEL_ID)?.hasAttribute('data-smh31-compact'))) {
                    scheduleRefresh();
                    return;
                }
            }
        }
    });
    panelObserver.observe(root, { childList: true, subtree: true });

    window.addEventListener('storage', event => {
        if (event.key !== STORAGE_KEY && event.key !== null) return;
        opacity = validOpacity(event.key === null ? null : event.newValue);
        const panel = document.getElementById(PANEL_ID);
        const select = panel?.querySelector(`#${OPACITY_ID}`);
        if (select) select.value = String(opacity);
        renderStyle();
        if (panel) announce(panel, `Highlight opacity ${opacity}%. Updated from another tab.`);
    });
    window.addEventListener('pageshow', scheduleRefresh);
    renderStyle();
    enhancePanel();
})();
/* END_SMH_COMPACT_CONTROLS_1_0_0 */
 */
(function () {
    'use strict';

    const STORAGE_KEY = 'smh2_configuration';
    const DISMISSED_KEY = 'smh2_setup_dismissed';
    const ROW_CLASS = 'smh2-my-member-row';
    const DIALOG_ID = 'smh2-setup-overlay';
    const TOAST_ID = 'smh2-notification';
    const PREFERENCES_ID = 'smh2-preferences-panel';
    const API_URL = 'https://api.torn.com/v2/user/basic';
    const DEFAULT_BG = '#00ff00';
    const DEFAULT_TEXT = '#ffffff';

    const PAGE_GROUP_KEYS = ['factionWar', 'rankingsSearch', 'hospitalJail', 'forums', 'other'];

    function validColour(value, fallback) {
        return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? value : fallback;
    }

    function validId(value) {
        const string = String(value ?? '').trim();
        return /^[1-9]\d{0,11}$/.test(string) ? string : '';
    }

    function validName(value) {
        return typeof value === 'string' ? value.trim().slice(0, 64) : '';
    }

    function loadConfiguration() {
        const previous = GM_getValue(STORAGE_KEY, null);
        // Retain colours from the original Snowmanyayo script, if installed.
        const legacyBackground = localStorage.getItem('highlight_bg');
        const legacyText = localStorage.getItem('highlight_text');
        const saved = previous && typeof previous === 'object' ? previous : {};
        // Upgrade v3.0.1: retain its Faction/War-only choice, if one was selected.
        // Forum highlighting is OFF by default even when 'allLists' used to be on.
        const previousAllLists = saved.allLists !== false;
        const defaultGroups = {
            factionWar: true,
            rankingsSearch: previousAllLists,
            hospitalJail: previousAllLists,
            forums: false,
            other: previousAllLists
        };
        const savedGroups = saved.pageSelection && typeof saved.pageSelection === 'object'
            ? saved.pageSelection : {};
        const pageSelection = {};
        for (const group of PAGE_GROUP_KEYS) {
            pageSelection[group] = typeof savedGroups[group] === 'boolean'
                ? savedGroups[group] : defaultGroups[group];
        }

        const pageOverrides = {};
        const savedOverrides = saved.pageOverrides && typeof saved.pageOverrides === 'object'
            ? saved.pageOverrides : {};
        for (const [path, enabled] of Object.entries(savedOverrides)) {
            if (/^\/[a-z0-9/_.-]+(?:\?sid=[a-z0-9_-]+)?$/i.test(path) && typeof enabled === 'boolean') {
                pageOverrides[path] = enabled;
            }
        }
        return {
            id: validId(saved.id),
            name: validName(saved.name),
            background: validColour(saved.background, validColour(legacyBackground, DEFAULT_BG)),
            text: validColour(saved.text, validColour(legacyText, DEFAULT_TEXT)),
            enabled: saved.enabled !== false,
            pageSelection,
            pageOverrides,
            nameFallback: saved.nameFallback !== false
        };
    }

    let config = loadConfiguration();
    let scanScheduled = false;

    function saveConfiguration(partial) {
        const needsRescan = ['id', 'name', 'enabled', 'pageSelection', 'pageOverrides', 'nameFallback']
            .some((key) => Object.prototype.hasOwnProperty.call(partial, key) && config[key] !== partial[key]);
        config = { ...config, ...partial };
        GM_setValue(STORAGE_KEY, config);
        applyColours();
        if (needsRescan) {
            clearHighlights();
            scheduleScan(null, true);
        }
        refreshSettingsLabels();
    }

    GM_addStyle(`
        .${ROW_CLASS} {
            background-color: var(--smh2-highlight-bg) !important;
            color: var(--smh2-highlight-text) !important;
        }
        .${ROW_CLASS} :is(a, span, div, p, strong, b, small, td, th, [role="cell"], [role="gridcell"]) {
            color: var(--smh2-highlight-text) !important;
        }
        tr.${ROW_CLASS} > :is(td, th) {
            background-color: var(--smh2-highlight-bg) !important;
        }
        #${TOAST_ID} {
            position: fixed; right: 14px; bottom: 58px; z-index: 2147483647;
            max-width: 320px; padding: 10px 13px; border-radius: 6px;
            background: #245c46; color: white; font: 13px Arial, sans-serif;
            box-shadow: 0 3px 16px #0009;
        }
        #${PREFERENCES_ID} {
            margin: 18px 0 !important;
            padding: 14px !important;
            border: 1px solid #666 !important;
            border-radius: 6px !important;
            background: #34383e !important;
            color: #fff !important;
            font: 13px Arial, sans-serif !important;
        }
        #${PREFERENCES_ID} .smh2-pref-controls {
            display: flex !important;
            flex-wrap: wrap !important;
            align-items: center !important;
            gap: 12px !important;
            margin-top: 12px !important;
        }
        #${PREFERENCES_ID} label {
            display: inline-flex !important;
            align-items: center !important;
            gap: 7px !important;
            color: #fff !important;
        }
        #${PREFERENCES_ID} input[type='color'] { width: 42px; height: 30px; cursor: pointer; }
        #${PREFERENCES_ID} button {
            padding: 7px 10px; border: 1px solid #aaa; border-radius: 4px;
            background: #505c6b; color: #fff; cursor: pointer;
        }
        #${DIALOG_ID} {
            position: fixed !important;
            inset: 0 !important;
            z-index: 2147483647 !important;
            display: flex !important;
            justify-content: center !important;
            align-items: center !important;
            padding: 14px !important;
            overflow-y: auto !important;
            background: rgba(0, 0, 0, .72) !important;
            font: 14px/1.45 Arial, sans-serif !important;
            color: #f5f5f5 !important;
        }
        #${DIALOG_ID}, #${DIALOG_ID} * { box-sizing: border-box !important; }
        #${DIALOG_ID} .smh2-dialog {
            width: 100%; max-width: 500px; max-height: calc(100vh - 28px);
            overflow-y: auto; padding: 20px; margin: auto;
            background: #252932; border: 1px solid #68717e; border-radius: 10px;
            box-shadow: 0 10px 44px #000b; color: #f5f5f5;
        }
        #${DIALOG_ID} h2 { margin: 0 30px 5px 0; color: #fff; font-size: 19px; }
        #${DIALOG_ID} h3 { margin: 16px 0 7px; color: #fff; font-size: 14px; }
        #${DIALOG_ID} p { margin: 7px 0; color: #d8dbe0; }
        #${DIALOG_ID} .smh2-muted { color: #bac0c8; font-size: 12px; }
        #${DIALOG_ID} .smh2-close {
            float: right; border: none; background: none;
            color: #ddd; font-size: 23px; line-height: 1; cursor: pointer;
        }
        #${DIALOG_ID} .smh2-group { padding: 12px 0; border-top: 1px solid #555d68; }
        #${DIALOG_ID} .smh2-field {
            display: block; margin: 8px 0 5px; color: #f0f0f0; font-weight: 600;
        }
        #${DIALOG_ID} input[type='text'], #${DIALOG_ID} input[type='password'] {
            display: block; width: 100%; min-height: 36px; border-radius: 5px;
            border: 1px solid #838b96; padding: 7px 9px; color: #222;
            background: #fff; font-size: 14px;
        }
        #${DIALOG_ID} input[type='color'] {
            width: 47px; height: 32px; padding: 0; border: 0;
            background: none; cursor: pointer;
        }
        #${DIALOG_ID} label.smh2-colour-label {
            display: inline-flex; align-items: center; gap: 8px;
            margin-right: 18px; color: #f0f0f0;
        }
        #${DIALOG_ID} button.smh2-action {
            padding: 8px 11px; border: 1px solid #8291a3;
            border-radius: 5px; background: #424e5c;
            color: #fff; font-weight: 600; cursor: pointer;
        }
        #${DIALOG_ID} button.smh2-action:hover { background: #526175; }
        #${DIALOG_ID} button.smh2-primary { background: #27674d; border-color: #469a77; }
        #${DIALOG_ID} button.smh2-primary:hover { background: #328261; }
        #${DIALOG_ID} button:disabled { opacity: .5; cursor: not-allowed; }
        #${DIALOG_ID} .smh2-row-buttons {
            display: flex; flex-wrap: wrap; align-items: center; gap: 9px; margin-top: 9px;
        }
        #${DIALOG_ID} .smh2-preview {
            padding: 9px 10px; margin-top: 8px; border-radius: 4px;
            border: 1px solid #b2b2b2; font-weight: 600;
        }
        #${DIALOG_ID} .smh2-status { min-height: 20px; margin: 10px 0; }
        #${DIALOG_ID} .smh2-error { color: #ffb8b8 !important; }
        #${DIALOG_ID} .smh2-success { color: #b2f2cf !important; }
        #${DIALOG_ID} a { color: #aacfff; text-decoration: underline; }
        #${DIALOG_ID} .smh2-footer {
            display: flex; justify-content: space-between; flex-wrap: wrap;
            align-items: center; gap: 12px; margin-top: 14px;
        }
        #${DIALOG_ID} .smh2-checkbox { display: inline-flex; align-items: center; gap: 6px; }
        #${DIALOG_ID} .smh2-page-options {
            display: grid; grid-template-columns: 1fr; gap: 9px; margin: 10px 0;
        }
        #${DIALOG_ID} .smh2-page-options label { display: flex; align-items: center; gap: 9px; }
        #${DIALOG_ID} select {
            display: block; width: 100%; min-height: 37px; border-radius: 5px;
            background: #fff; color: #222; padding: 6px 9px;
        }
    `);

    function applyColours() {
        document.documentElement.style.setProperty('--smh2-highlight-bg', config.background);
        document.documentElement.style.setProperty('--smh2-highlight-text', config.text);
    }
    applyColours();

    function getPageGroup() {
        const path = window.location.pathname.toLowerCase();
        if (/^\/(?:factions|war)\.php$/.test(path)) return 'factionWar';
        if (/^\/(?:hospitalview|jailview)\.php$/.test(path)) return 'hospitalJail';
        if (path === '/forums.php') return 'forums';
        if (/^\/(?:halloffame|search|usersearch|userlist|recruit)\.php$/.test(path) ||
            (path === '/page.php' && new URLSearchParams(window.location.search).get('sid')?.toLowerCase() === 'racing')) {
            return 'rankingsSearch';
        }
        return 'other';
    }

    function getPageKey() {
        const path = window.location.pathname.toLowerCase();
        if (path === '/page.php') {
            const sid = new URLSearchParams(window.location.search).get('sid');
            if (sid && /^[a-z0-9_-]+$/i.test(sid)) return `${path}?sid=${sid.toLowerCase()}`;
        }
        return path;
    }

    function isTargetPage() {
        const key = getPageKey();
        return Object.prototype.hasOwnProperty.call(config.pageOverrides, key)
            ? config.pageOverrides[key]
            : config.pageSelection[getPageGroup()] === true;
    }

    function isPreferencesPage() {
        return window.location.pathname === '/preferences.php';
    }

    // A profile URL/ID is stronger evidence than text: other people's mentions,
    // forum prose, and partial name matches must not highlight unrelated rows.
    const PROFILE_SELECTOR = 'a[href*="profiles.php"]';
    const NAME_SELECTOR = [
        'a', 'img[alt]', '[class*="userName"]', '[class*="username"]',
        '[class*="playerName"]', '[class*="memberName"]',
        '[class*="nameCell"]', '[class*="name___"]', '[class*="Name___"]',
        'span', 'strong', 'b', 'td', 'th', 'li', '[role="cell"]', '[role="gridcell"]'
    ].join(',');
    const HIGHLIGHTED = new Set();
    const QUEUED_ROOTS = new Set();
    let fullScanPending = false;
    let scanTimer = null;

    function getProfileId(link) {
        try {
            const url = new URL(link.getAttribute('href') || '', window.location.href);
            if (!['www.torn.com', 'torn.com'].includes(url.hostname.toLowerCase())) return '';
            if (!/^\/profiles\.php$/i.test(url.pathname)) return '';
            for (const [key, value] of url.searchParams) {
                if (key.toLowerCase() === 'xid') return validId(value);
            }
        } catch { /* Ignore invalid links */ }
        return '';
    }

    function isMyProfileLink(link) {
        return Boolean(config.id) && getProfileId(link) === config.id;
    }

    function exactName(text) {
        if (!config.name) return false;
        const normalised = String(text || '').replace(/\s+/g, ' ').trim().toLowerCase();
        const ownName = config.name.trim().toLowerCase();
        return normalised === ownName || normalised === `${ownName} [${config.id}]`;
    }

    function isMyPortrait(image) {
        const alt = (image.getAttribute('alt') || '').trim().replace(/^\{/, '').replace(/\}$/, '');
        return exactName(alt);
    }

    function isProseContext(node) {
        return Boolean(node.closest('p, blockquote, [contenteditable="true"], [data-lexical-editor], [class*="messageBody"], [class*="messageText"], [class*="postBody"], [class*="postText"]'));
    }

    function isForumPostContent(node) {
        // Even if forum highlighting is explicitly enabled, never recolour a post body
        // or any quote containing a mention/link to the player being highlighted.
        return Boolean(node.closest([
            'blockquote', '[contenteditable]', '[data-lexical-editor]',
            '[class*="quote"]', '[class*="Quote"]',
            '[class*="postBody"]', '[class*="post-body"]',
            '[class*="postContent"]', '[class*="post-content"]',
            '[class*="postText"]', '[class*="post-text"]',
            '[class*="messageBody"]', '[class*="message-body"]',
            '[class*="messageText"]', '[class*="message-text"]',
            '[class*="bbcode"]', '[class*="bbCode"]',
            'p'
        ].join(',')));
    }

    function matchesNameNode(node) {
        if (!config.nameFallback || !config.name || isProseContext(node)) return false;
        if (node.tagName === 'IMG') return isMyPortrait(node);
        if (node.tagName === 'A') {
            const linkedId = getProfileId(node);
            // A different XID never becomes a match merely because its visible text coincides.
            if (linkedId && linkedId !== config.id) return false;
            return exactName(node.textContent);
        }
        if (!exactName(node.textContent)) return false;
        // Plain names in cells / list entries also count, but not prose and messages.
        const recognisableName = /(?:user|player|member)[-_]?name|nameCell|(?:^|\s)name(?:___|\s|$)/i.test(String(node.className || ''));
        if (!recognisableName && node.tagName === 'SPAN') {
            if (!node.closest('tr, li, [role="row"], .table-row, [class*="Row___"]')) return false;
        }
        const parentLink = node.closest('a[href*="profiles.php"]');
        return !parentLink || !getProfileId(parentLink) || isMyProfileLink(parentLink);
    }

    function isScriptUI(node) {
        const element = node instanceof Element ? node : node?.parentElement;
        return Boolean(element?.closest(`#${DIALOG_ID}, #${PREFERENCES_ID}, #${TOAST_ID}`));
    }

    function isIconList(node) {
        const parent = node.parentElement;
        if (!parent) return false;
        const name = String(parent.className || '');
        return /(?:icon|badge|status|action|button|singleicon|indicator|social|tooltip)/i.test(name);
    }

    function rowScore(node) {
        if (!(node instanceof HTMLElement)) return 0;
        if (node.matches('.members-list .table-body > li, .faction-info-wrap .table-body > li, .faction-war .enemy, .faction-war .your, .table-body > li')) return 120;
        if (node.tagName === 'TR') return 115;
        if (node.getAttribute('role') === 'row') return 115;

        const classes = String(node.className || '');
        const cls = classes.split(/\s+/);
        if (node.tagName === 'LI' && cls.some((c) => /^user\d+$/.test(c))) return 112;
        if (cls.some((c) => /^(?:table-row|dataGridRow(?:___.*)?|tableRow(?:___.*)?|userRow(?:___.*)?|playerRow(?:___.*)?|memberRow(?:___.*)?|listRow(?:___.*)?|resultRow(?:___.*)?)$/i.test(c))) return 110;

        if (node.tagName === 'LI' && !isIconList(node)) {
            const parent = node.parentElement;
            if (parent && (/^(?:UL|OL)$/.test(parent.tagName) || parent.matches('.table-body, [role="list"]'))) return 95;
        }
        if (cls.some((c) => /^(?:row|row___\S+|[\w-]+[-_]row|[\w-]+Row___\S+)$/.test(c))) return 84;
        if (cls.some((c) => /^(?:(?:user|member|player|list|result|search)(?:Item|Entry|Card)(?:___\S+)?|list-item|user-item|player-item)$/i.test(c))) {
            const parent = node.parentElement;
            if (parent && parent.children.length > 1) return 70;
        }
        return 0;
    }

    function isPlausibleRow(node) {
        if (!node || node === document.body || node === document.documentElement) return false;
        if (isScriptUI(node) || node.closest('nav, header, footer, [role="navigation"]')) return false;
        // A list wrapper can contain many user links; never colour an entire list.
        let differentProfiles = 0;
        const ids = new Set();
        const links = node.querySelectorAll(PROFILE_SELECTOR);
        for (const link of links) {
            const id = getProfileId(link);
            if (id) ids.add(id);
            if (ids.size > 3) return false;
        }
        return true;
    }

    function findPlayerRow(source) {
        if (!(source instanceof Element) || isScriptUI(source)) return null;
        if (getPageGroup() === 'forums') {
            // Forum posts are not lists. Highlight ONLY the author's profile link,
            // rather than any parent LI, post card, or its text. No name-only guesses.
            const link = source.matches(PROFILE_SELECTOR) ? source : source.closest(PROFILE_SELECTOR);
            return link && isMyProfileLink(link) && !isForumPostContent(link) ? link : null;
        }
        let node = source;
        let best = null;
        let bestScore = 0;
        // The strongest row is preferred to a nested icon LI, tiny name-cell or generic div.
        for (let depth = 0; node && node !== document.body && depth < 18; depth++, node = node.parentElement) {
            const score = rowScore(node);
            if (score > bestScore) {
                best = node;
                bestScore = score;
            }
        }
        return bestScore > 0 && isPlausibleRow(best) ? best : null;
    }

    function isOwnRowWithoutLink(row) {
        if (!config.id) return false;
        if (row.tagName === 'LI' && row.classList.contains(`user${config.id}`)) return true;
        return Boolean(row.matches(`[data-user-id="${config.id}"], [data-player-id="${config.id}"]`) ||
            row.querySelector(`[data-user-id="${config.id}"], [data-player-id="${config.id}"]`));
    }

    function hasProofOfIdentity(row) {
        if (getPageGroup() === 'forums') {
            return row.matches(PROFILE_SELECTOR) && isMyProfileLink(row) && !isForumPostContent(row);
        }
        if (isOwnRowWithoutLink(row)) return true;
        for (const link of row.querySelectorAll(PROFILE_SELECTOR)) {
            if (!isProseContext(link) && isMyProfileLink(link)) return true;
        }
        if (!config.nameFallback || !config.name) return false;
        // Never let a text-only match override a conflicting, explicit profile link.
        for (const link of row.querySelectorAll(PROFILE_SELECTOR)) {
            const id = getProfileId(link);
            if (id && id !== config.id) return false;
        }
        for (const node of row.querySelectorAll(NAME_SELECTOR)) {
            if (matchesNameNode(node)) return true;
        }
        return false;
    }

    function clearHighlights() {
        for (const row of HIGHLIGHTED) row.classList.remove(ROW_CLASS);
        HIGHLIGHTED.clear();
    }

    function registerRow(candidate, found) {
        const row = findPlayerRow(candidate);
        if (row && hasProofOfIdentity(row)) found.add(row);
    }

    function scanWithin(root, found) {
        if (!(root instanceof Element) || isScriptUI(root)) return;
        const selector = `[data-user-id="${config.id}"], [data-player-id="${config.id}"]`;
        if (root.matches('li') && root.classList.contains(`user${config.id}`)) registerRow(root, found);
        if (root.matches(selector)) registerRow(root, found);
        for (const node of root.querySelectorAll(`${selector}, li[class*="user${config.id}"]`)) {
            if (node.matches(selector) || node.classList.contains(`user${config.id}`)) registerRow(node, found);
        }
        if (root.matches(PROFILE_SELECTOR) && isMyProfileLink(root)) registerRow(root, found);
        for (const link of root.querySelectorAll(PROFILE_SELECTOR)) {
            if (isMyProfileLink(link)) registerRow(link, found);
        }
        if (config.nameFallback && config.name) {
            if (root.matches(NAME_SELECTOR) && matchesNameNode(root)) registerRow(root, found);
            for (const node of root.querySelectorAll(NAME_SELECTOR)) {
                if (matchesNameNode(node)) registerRow(node, found);
            }
        }
    }

    function scanRows() {
        fullScanPending = false;
        const roots = QUEUED_ROOTS.size ? [...QUEUED_ROOTS] : [];
        QUEUED_ROOTS.clear();
        if (!config.enabled || !config.id || !isTargetPage()) {
            clearHighlights();
            return;
        }
        const found = new Set();
        // A forced/full scan is the default if no small mutation roots were queued.
        const activeRoots = roots.length ? roots : [document.body];
        for (const root of activeRoots) scanWithin(root, found);
        for (const row of HIGHLIGHTED) {
            if (!row.isConnected || !hasProofOfIdentity(row) ||
                (getPageGroup() !== 'forums' && !isPlausibleRow(row))) {
                row.classList.remove(ROW_CLASS);
                HIGHLIGHTED.delete(row);
            }
        }
        for (const row of found) {
            if (!HIGHLIGHTED.has(row)) {
                row.classList.add(ROW_CLASS);
                HIGHLIGHTED.add(row);
            }
        }
    }

    function scheduleScan(root = null, forceFull = false) {
        if (forceFull || !root || root === document.body || root === document.documentElement) {
            fullScanPending = true;
            QUEUED_ROOTS.clear();
        } else if (!fullScanPending && root instanceof Element) {
            QUEUED_ROOTS.add(root);
            if (QUEUED_ROOTS.size > 60) { // Cap cost during enormous React page replacements.
                QUEUED_ROOTS.clear();
                fullScanPending = true;
            }
        }
        if (scanTimer !== null) return;
        scanTimer = window.setTimeout(() => {
            scanTimer = null;
            if (fullScanPending) QUEUED_ROOTS.clear();
            scanRows();
        }, 120);
    }

    function accountLabel(profile = config) {
        if (!profile.id) return 'Not set up';
        return `${profile.name || 'Player'} [${profile.id}]`;
    }

    function getTornAccount() {
        const element = document.getElementById('torn-user');
        if (!element) return null;
        try {
            const parsed = JSON.parse(element.value || element.textContent || '');
            const data = parsed.user || parsed.player || parsed;
            const id = validId(data.id ?? data.player_id);
            if (!id) return null;
            return { id, name: validName(data.playername || data.name || data.username) };
        } catch {
            return null;
        }
    }

    function parseManualProfile(text) {
        const entered = text.trim();
        const id = validId(entered.replace(/^\[([1-9]\d*)\]$/, '$1'));
        if (id) return id;
        try {
            const url = new URL(entered, window.location.origin);
            if (!['www.torn.com', 'torn.com'].includes(url.hostname)) return '';
            if (url.pathname !== '/profiles.php') return '';
            return validId(url.searchParams.get('XID'));
        } catch {
            return '';
        }
    }

    function fetchAccountFromAPI(key, onSuccess, onError) {
        // Only the Public 'basic' endpoint is accessed; no key is placed in the URL.
        GM_xmlhttpRequest({
            method: 'GET',
            url: `${API_URL}?comment=highlight-myself-easy-setup`,
            headers: { Authorization: `ApiKey ${key}` },
            timeout: 12000,
            onload: (response) => {
                let payload;
                try {
                    payload = JSON.parse(response.responseText);
                } catch {
                    onError('Torn returned an unreadable API response. Please try again.');
                    return;
                }
                if (payload?.error) {
                    onError(`Torn API: ${String(payload.error.error || 'Could not validate the key.').slice(0, 160)}`);
                    return;
                }
                if (response.status < 200 || response.status >= 300) {
                    onError('Torn could not validate the key (HTTP ' + response.status + ').');
                    return;
                }
                const profile = payload?.profile || payload;
                const id = validId(profile?.id ?? profile?.player_id);
                if (!id) {
                    onError('The API did not return a player ID. Use your profile link instead.');
                    return;
                }
                onSuccess({ id, name: validName(profile?.name || profile?.playername) });
            },
            onerror: () => onError('Connection failed. Check Torn is available and try again.'),
            ontimeout: () => onError('The request timed out. Please try again.')
        });
    }

    function showSavedMessage(message) {
        document.getElementById(TOAST_ID)?.remove();
        const notification = document.createElement('div');
        notification.id = TOAST_ID;
        notification.setAttribute('role', 'status');
        notification.textContent = message;
        document.body.appendChild(notification);
        setTimeout(() => notification.remove(), 4500);
    }

    let panelKeydownHandler = null;

    function closeSettings() {
        const panel = document.getElementById(DIALOG_ID);
        if (panel) {
            const keyField = panel.querySelector('#smh2-api-key');
            if (keyField) keyField.value = '';
            panel.remove();
        }
        if (panelKeydownHandler) {
            document.removeEventListener('keydown', panelKeydownHandler);
            panelKeydownHandler = null;
        }
    }

    function openSettings() {
        if (!document.body) return;
        if (document.getElementById(DIALOG_ID)) return;
        const overlay = document.createElement('div');
        overlay.id = DIALOG_ID;
        overlay.innerHTML = `
          <section class="smh2-dialog" role="dialog" aria-modal="true" aria-labelledby="smh2-title">
            <button type="button" class="smh2-close" id="smh2-close" aria-label="Close settings">×</button>
            <h2 id="smh2-title">Highlight Myself — Setup</h2>
            <p>Highlight your player row across Torn lists. Set up once; no script editing needed.</p>
            <p id="smh2-current"></p>
            <div class="smh2-group" id="smh2-detected-group" hidden>
              <h3>Quick setup: your Torn account</h3>
              <p id="smh2-detected-player"></p>
              <button type="button" class="smh2-action smh2-primary" id="smh2-use-detected">Use this account</button>
            </div>
            <div class="smh2-group">
              <h3>Option 1 — Public API key</h3>
              <p class="smh2-muted">Enter your Public API key once. It is sent directly to Torn to identify you, then discarded. It is never saved.</p>
              <label class="smh2-field" for="smh2-api-key">Torn Public API key</label>
              <input type="password" id="smh2-api-key" autocomplete="off" spellcheck="false" placeholder="Paste Public API key" />
              <div class="smh2-row-buttons">
                <button type="button" class="smh2-action smh2-primary" id="smh2-use-api">Find &amp; save my account</button>
                <a href="https://www.torn.com/preferences.php#tab=api" target="_blank" rel="noopener noreferrer">Get a Public API key</a>
              </div>
            </div>
            <div class="smh2-group">
              <h3>Option 2 — No API key</h3>
              <p class="smh2-muted">Paste your Torn profile link or player ID. You can find the ID in your profile URL.</p>
              <label class="smh2-field" for="smh2-profile">Your profile link or player ID</label>
              <input type="text" id="smh2-profile" autocomplete="off" spellcheck="false" placeholder="https://www.torn.com/profiles.php?XID=123456" />
              <label class="smh2-field" for="smh2-manual-name">Username (recommended; needed for name-only lists)</label>
              <input type="text" id="smh2-manual-name" autocomplete="off" spellcheck="false" placeholder="Your Torn username" />
              <div class="smh2-row-buttons">
                <button type="button" class="smh2-action" id="smh2-use-profile">Use this profile</button>
              </div>
            </div>
            <div class="smh2-group">
              <h3>Highlight colours</h3>
              <label class="smh2-colour-label" for="smh2-bg">Background
                <input type="color" id="smh2-bg" />
              </label>
              <label class="smh2-colour-label" for="smh2-text">Text
                <input type="color" id="smh2-text" />
              </label>
              <div class="smh2-preview" id="smh2-preview">Example highlighted player row</div>
              <h3>Where to highlight</h3>
              <p class="smh2-muted">Tick the page groups you want. Forums are off by default to protect post readability.</p>
              <div class="smh2-page-options">
                <label class="smh2-checkbox" for="smh2-page-factionWar">
                  <input type="checkbox" id="smh2-page-factionWar" /> Factions and ranked wars
                </label>
                <label class="smh2-checkbox" for="smh2-page-rankingsSearch">
                  <input type="checkbox" id="smh2-page-rankingsSearch" /> Hall of Fame, player searches and racing
                </label>
                <label class="smh2-checkbox" for="smh2-page-hospitalJail">
                  <input type="checkbox" id="smh2-page-hospitalJail" /> Hospital and jail
                </label>
                <label class="smh2-checkbox" for="smh2-page-forums">
                  <input type="checkbox" id="smh2-page-forums" /> Forums (profile links only; never post backgrounds)
                </label>
                <label class="smh2-checkbox" for="smh2-page-other">
                  <input type="checkbox" id="smh2-page-other" /> Other Torn pages
                </label>
              </div>
              <div id="smh2-current-page-config">
                <label class="smh2-field" for="smh2-page-override" id="smh2-current-page-label">This page only</label>
                <select id="smh2-page-override">
                  <option value="default">Follow the page-group setting</option>
                  <option value="on">Always highlight on this page</option>
                  <option value="off">Never highlight on this page</option>
                </select>
                <p class="smh2-muted">An override affects this page only, regardless of the group setting.</p>
              </div>
              <label class="smh2-checkbox" for="smh2-name-fallback" style="display:flex; margin:8px 0;">
                <input type="checkbox" id="smh2-name-fallback" /> Also match exact usernames when no player ID is shown
              </label>
              <p class="smh2-muted">Other pages match player rows rather than ordinary text mentions. Some Torn layouts may need further adjustments.</p>
              <label class="smh2-checkbox" for="smh2-enabled">
                <input type="checkbox" id="smh2-enabled" /> Enable highlighting
              </label>
            </div>
            <p class="smh2-status" id="smh2-status" role="status" aria-live="polite"></p>
            <div class="smh2-footer">
              <div class="smh2-row-buttons">
                <button type="button" class="smh2-action smh2-primary" id="smh2-save-colours">Save settings</button>
                <button type="button" class="smh2-action" id="smh2-clear-account">Forget player</button>
              </div>
              <button type="button" class="smh2-action" id="smh2-cancel">Not now</button>
            </div>
          </section>`;

        document.body.appendChild(overlay);
        const $ = (selector) => overlay.querySelector(selector);
        const apiInput = $('#smh2-api-key');
        const backgroundInput = $('#smh2-bg');
        const textInput = $('#smh2-text');
        const enabledInput = $('#smh2-enabled');
        const pageInputs = Object.fromEntries(PAGE_GROUP_KEYS.map((key) => [key, $(`#smh2-page-${key}`)]));
        const pageOverrideInput = $('#smh2-page-override');
        const nameFallbackInput = $('#smh2-name-fallback');
        const status = $('#smh2-status');
        const preview = $('#smh2-preview');
        backgroundInput.value = config.background;
        textInput.value = config.text;
        enabledInput.checked = config.enabled;
        for (const key of PAGE_GROUP_KEYS) pageInputs[key].checked = config.pageSelection[key];
        const currentPageKey = getPageKey();
        const override = config.pageOverrides[currentPageKey];
        pageOverrideInput.value = typeof override !== 'boolean' ? 'default' : override ? 'on' : 'off';
        $('#smh2-current-page-label').textContent = `This page only (${currentPageKey})`;
        // The Preferences screen is for setup, not a user list. Page-specific
        // overrides are best chosen from the actual Torn page being controlled.
        $('#smh2-current-page-config').hidden = isPreferencesPage();
        nameFallbackInput.checked = config.nameFallback;
        $('#smh2-current').textContent = 'Currently highlighting: ' + accountLabel();
        $('#smh2-save-colours').disabled = !config.id;
        $('#smh2-clear-account').disabled = !config.id;

        function updatePreview() {
            preview.style.backgroundColor = backgroundInput.value;
            preview.style.color = textInput.value;
        }
        updatePreview();
        backgroundInput.addEventListener('input', updatePreview);
        textInput.addEventListener('input', updatePreview);

        function showStatus(message, kind = '') {
            status.textContent = message;
            status.className = 'smh2-status' + (kind ? ` smh2-${kind}` : '');
        }

        function saveSelectedOptions() {
            const pageSelection = {};
            for (const key of PAGE_GROUP_KEYS) pageSelection[key] = pageInputs[key].checked;
            const pageOverrides = { ...config.pageOverrides };
            if (!isPreferencesPage()) {
                if (pageOverrideInput.value === 'default') delete pageOverrides[currentPageKey];
                else pageOverrides[currentPageKey] = pageOverrideInput.value === 'on';
            }
            return {
                background: validColour(backgroundInput.value, DEFAULT_BG),
                text: validColour(textInput.value, DEFAULT_TEXT),
                enabled: enabledInput.checked,
                pageSelection,
                pageOverrides,
                nameFallback: nameFallbackInput.checked
            };
        }

        function savePlayer(profile) {
            saveConfiguration({ ...saveSelectedOptions(), id: profile.id, name: profile.name });
            GM_setValue(DISMISSED_KEY, false);
            closeSettings();
            showSavedMessage(`Saved ${accountLabel(profile)}. Your player-list rows will now be highlighted.`);
        }

        let detected = null;
        function refreshDetected() {
            detected = getTornAccount();
            const group = $('#smh2-detected-group');
            if (!group) return;
            group.hidden = !detected;
            if (detected) $('#smh2-detected-player').textContent = accountLabel(detected);
        }
        refreshDetected();
        // Torn sometimes inserts its logged-in account data after document-idle.
        setTimeout(() => { if (document.getElementById(DIALOG_ID)) refreshDetected(); }, 1200);
        setTimeout(() => { if (document.getElementById(DIALOG_ID)) refreshDetected(); }, 3000);

        $('#smh2-use-detected').addEventListener('click', () => {
            if (detected) savePlayer(detected);
        });

        $('#smh2-use-api').addEventListener('click', () => {
            const key = apiInput.value.trim();
            if (!/^[a-z0-9]{16,64}$/i.test(key)) {
                showStatus('Enter a valid Torn API key (usually 16 letters/numbers).', 'error');
                return;
            }
            const button = $('#smh2-use-api');
            button.disabled = true;
            showStatus('Checking your Public API key with Torn...');
            // Do not save this key, include it in URLs, or log it.
            fetchAccountFromAPI(key, (profile) => {
                apiInput.value = '';
                button.disabled = false;
                savePlayer(profile);
            }, (message) => {
                apiInput.value = '';
                button.disabled = false;
                showStatus(message, 'error');
            });
        });

        $('#smh2-use-profile').addEventListener('click', () => {
            const id = parseManualProfile($('#smh2-profile').value);
            if (!id) {
                showStatus('Enter your numeric player ID or a Torn profiles.php?XID=... link.', 'error');
                return;
            }
            const ownPage = getTornAccount();
            const name = validName($('#smh2-manual-name').value) ||
                (id === ownPage?.id ? ownPage.name : (id === config.id ? config.name : ''));
            savePlayer({ id, name });
        });

        $('#smh2-save-colours').addEventListener('click', () => {
            if (!config.id) return;
            saveConfiguration(saveSelectedOptions());
            closeSettings();
        });

        $('#smh2-clear-account').addEventListener('click', () => {
            if (!config.id || !window.confirm('Forget the saved player ID and name? You can set up again at any time.')) return;
            saveConfiguration({ id: '', name: '' });
            GM_setValue(DISMISSED_KEY, false);
            closeSettings();
            openSettings();
        });

        function dismiss() {
            if (!config.id) GM_setValue(DISMISSED_KEY, true);
            closeSettings();
        }
        $('#smh2-cancel').addEventListener('click', dismiss);
        $('#smh2-close').addEventListener('click', dismiss);
        overlay.addEventListener('click', (event) => {
            if (event.target === overlay) dismiss();
        });
        panelKeydownHandler = (event) => {
            if (event.key === 'Escape') dismiss();
        };
        document.addEventListener('keydown', panelKeydownHandler);
        $('#smh2-api-key').focus();
    }

    function refreshSettingsLabels() {
        const label = document.getElementById('smh2-prefs-account');
        if (label) label.textContent = `Player: ${accountLabel()}`;
        const background = document.getElementById('smh2-prefs-bg');
        if (background) background.value = config.background;
        const text = document.getElementById('smh2-prefs-text');
        if (text) text.value = config.text;
    }

    function createPreferencesPanel() {
        if (!isPreferencesPage() || document.getElementById(PREFERENCES_ID)) return;
        const preferences = document.querySelector('.preferences-container');
        const fallback = document.querySelector('#mainContainer .content-wrapper')
            || document.querySelector('#mainContainer');
        const container = preferences || fallback;
        if (!container) return;

        const section = document.createElement('section');
        section.id = PREFERENCES_ID;
        section.innerHTML = `
            <strong>Highlight Myself Everywhere</strong>
            <p id="smh2-prefs-account"></p>
            <div class="smh2-pref-controls">
                <label for="smh2-prefs-bg">Background
                    <input id="smh2-prefs-bg" type="color" />
                </label>
                <label for="smh2-prefs-text">Text
                    <input id="smh2-prefs-text" type="color" />
                </label>
                <button id="smh2-prefs-configure" type="button">Edit player / settings</button>
            </div>
            <p>Colour changes save automatically.</p>`;

        if (preferences) preferences.insertAdjacentElement('afterend', section);
        else container.appendChild(section);
        refreshSettingsLabels();
        section.querySelector('#smh2-prefs-bg').addEventListener('input', (event) => {
            saveConfiguration({ background: event.target.value });
        });
        section.querySelector('#smh2-prefs-text').addEventListener('input', (event) => {
            saveConfiguration({ text: event.target.value });
        });
        section.querySelector('#smh2-prefs-configure').addEventListener('click', openSettings);
    }

    function init() {
        document.getElementById('smh2-open-settings')?.remove(); // Clean up an older on-page button, if present.
        GM_registerMenuCommand('Highlight Myself — Settings', openSettings);
        createPreferencesPanel();
        scheduleScan(null, true);
        if (!config.id && !GM_getValue(DISMISSED_KEY, false)) openSettings();

        new MutationObserver((changes) => {
            let needsUI = false;
            for (const change of changes) {
                if (isScriptUI(change.target)) continue;
                if (change.type === 'attributes') {
                    scheduleScan(change.target);
                } else if (change.type === 'characterData') {
                    // Only react to changed names or already highlighted rows; Torn updates timers constantly.
                    const parent = change.target.parentElement;
                    if (parent && ((config.nameFallback && exactName(change.target.nodeValue)) || parent.closest(`.${ROW_CLASS}`))) {
                        scheduleScan(parent);
                    }
                } else {
                    for (const added of change.addedNodes) {
                        if (added.nodeType === Node.ELEMENT_NODE && !isScriptUI(added)) {
                            scheduleScan(added);
                            needsUI = true;
                        }
                    }
                    if (change.removedNodes.length) {
                        // Previously coloured rows are revalidated even after a link disappears.
                        if (change.target !== document.body) scheduleScan(change.target);
                        else if (!change.addedNodes.length) scheduleScan(null, true);
                    }
                }
            }
            if (needsUI) {
                        createPreferencesPanel();
            }
        }).observe(document.body, {
            childList: true,
            subtree: true,
            characterData: true,
            attributes: true,
            attributeFilter: ['href', 'alt', 'data-user-id', 'data-player-id']
        });
        window.addEventListener('hashchange', () => scheduleScan(null, true));
        window.addEventListener('popstate', () => {
            scheduleScan(null, true);
                createPreferencesPanel();
        });
        window.addEventListener('pageshow', () => scheduleScan(null, true));

    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
        init();
    }
})();
