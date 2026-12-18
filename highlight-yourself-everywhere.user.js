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

