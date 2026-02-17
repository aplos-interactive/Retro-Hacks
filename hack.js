// ==UserScript==
// @name         rb-cracker
// @namespace    http://tampermonkey.net/
// @version      2.5
// @description  retro bowl save editor - credits, salary, draft picks, facilities, rename, attitude
// @author       flancast90
// @match        https://freegamesunblocked76.github.io/retro-bowl/*
// @match        https://game316009.konggames.com/gamez/0031/6009/live/index.html
// @icon         https://www.google.com/s2/favicons?sz=64&domain=retrobowl.app
// @grant        none
// @run-at       document-end
// ==/UserScript==

(function() {
'use strict';

// wait a bit on the main page since the game loads in an iframe
if (window.location.href.includes('freegamesunblocked76.github.io')) {
    setTimeout(setup, 2000);
} else {
    window.addEventListener('load', setup);
}

function setup() {
    let saveKey = null;
    let open = true;

    // --- save data helpers ---

    function getSaveKey() {
        if (saveKey) return saveKey;
        const guesses = ['RetroBowl.0.savedata.ini', 'RetroBowl.savedata.ini', 'savedata.ini', 'RetroBowl'];
        for (let k of guesses) {
            if (localStorage.getItem(k)) { saveKey = k; return k; }
        }
        for (let i = 0; i < localStorage.length; i++) {
            let k = localStorage.key(i);
            if (/retro|bowl|save/i.test(k)) { saveKey = k; return k; }
        }
        return null;
    }

    function getSave() {
        let k = getSaveKey();
        if (!k) { alert("can't find save data. play a game first and save."); return null; }
        return localStorage.getItem(k);
    }

    function putSave(data) {
        localStorage.setItem(getSaveKey(), data);
    }

    function toHex(str) {
        return str.split('').map(c => c.charCodeAt(0).toString(16).padStart(2, '0')).join('');
    }

    // --- cheat functions ---

    function setCredits(n) {
        let s = getSave(); if (!s) return;
        putSave(s.replace(/coach_credit="[0-9]+"/g, `coach_credit="${n}"`));
    }

    function setSalary(n) {
        let s = getSave(); if (!s) return;
        putSave(s.replace(/salary_cap="[0-9]+"/g, `salary_cap="${n}"`));
    }

    function setDraft(n) {
        let s = getSave(); if (!s) return;
        putSave(s.replace(/draft_picks_0="[0-9]+"/g, `draft_picks_0="${n}"`));
    }

    function setStadium(n) {
        let s = getSave(); if (!s) return;
        s = s.replace(/facility_upgraded_stadium="[0-9]+"/g, `facility_upgraded_stadium="${n}"`);
        s = s.replace(/facility_stadium="[0-9]+"/g, `facility_stadium="${n}"`);
        putSave(s);
    }

    function setTraining(n) {
        let s = getSave(); if (!s) return;
        s = s.replace(/facility_upgraded_training="[0-9]+"/g, `facility_upgraded_training="${n}"`);
        s = s.replace(/facility_training="[0-9]+"/g, `facility_training="${n}"`);
        putSave(s);
    }

    function setRehab(n) {
        let s = getSave(); if (!s) return;
        s = s.replace(/facility_upgraded_rehab="[0-9]+"/g, `facility_upgraded_rehab="${n}"`);
        s = s.replace(/facility_rehab="[0-9]+"/g, `facility_rehab="${n}"`);
        putSave(s);
    }

    function maxAttitude() {
        // attitude is stored as a hex-encoded IEEE 754 double
        // pattern: 6174746974756465 (attitude) + 00000000 + 16 hex chars (value)
        // 100.0 in little-endian double = 0000000000005940
        let s = getSave(); if (!s) return;
        s = s.replace(/(6174746974756465)(0{8})([0-9A-Fa-f]{16})/gi, '$1$20000000000005940');
        putSave(s);
    }

    function renameAll(first, last) {
        // names sit inside hex-encoded roster blobs
        // format: fname_hex + 01000000 + length_byte + 000000 + name_hex + 01000000
        let s = getSave(); if (!s) return;
        let fHex = toHex(first);
        let lHex = toHex(last);
        let fLen = first.length.toString(16).padStart(2, '0');
        let lLen = last.length.toString(16).padStart(2, '0');

        s = s.replace(/(666E616D6501000000)([0-9A-F]{2})(000000)([0-9A-F]+?)(01000000)/gi,
            `$1${fLen}$3${fHex}$5`);
        s = s.replace(/(6C6E616D6501000000)([0-9A-F]{2})(000000)([0-9A-F]+?)(01000000)/gi,
            `$1${lLen}$3${lHex}$5`);
        putSave(s);
    }

    function showKeys() {
        let keys = [];
        for (let i = 0; i < localStorage.length; i++) keys.push(localStorage.key(i));
        alert('localStorage keys:\n' + keys.join('\n'));
    }

    // --- ui ---

    function reload() { window.location.reload(); }

    function ask(label, cb) {
        let val = prompt(label);
        if (!val || isNaN(val)) return;
        cb(parseInt(val));
        reload();
    }

    const BUTTONS = [
        { label: 'credits',    fn: () => ask('how many credits?', setCredits) },
        { label: 'salary cap', fn: () => ask('new salary cap?', setSalary) },
        { label: 'draft picks',fn: () => ask('how many 1st round picks?', setDraft) },
        { label: 'stadium lvl',fn: () => ask('stadium level (0-10)?', setStadium) },
        { label: 'training lvl',fn:() => ask('training level (0-10)?', setTraining) },
        { label: 'rehab lvl',  fn: () => ask('rehab level (0-10)?', setRehab) },
        { label: 'max attitude',fn: () => { maxAttitude(); reload(); } },
        {
            label: 'rename all',
            fn: () => {
                let first = prompt('first name:');
                if (!first) return;
                let last = prompt('last name:');
                if (!last) return;
                renameAll(first, last);
                reload();
            }
        },
        { label: 'debug keys', fn: showKeys },
    ];

    // inject styles
    const style = document.createElement('style');
    style.textContent = `
        #rbc-panel {
            position: fixed;
            top: 14px;
            right: 14px;
            z-index: 999999;
            width: 148px;
            font-family: 'Courier New', monospace;
        }
        #rbc-header {
            background: #1a1a1a;
            border: 1px solid #333;
            border-bottom: none;
            padding: 7px 10px 6px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            cursor: default;
            user-select: none;
        }
        #rbc-title {
            color: #c8f542;
            font-size: 11px;
            font-weight: bold;
            letter-spacing: 0.04em;
            text-transform: lowercase;
        }
        #rbc-toggle {
            background: none;
            border: none;
            color: #555;
            font-size: 14px;
            cursor: pointer;
            padding: 0;
            line-height: 1;
            font-family: monospace;
        }
        #rbc-toggle:hover { color: #999; }
        #rbc-body {
            background: #111;
            border: 1px solid #333;
        }
        .rbc-btn {
            display: block;
            width: 100%;
            background: none;
            border: none;
            border-bottom: 1px solid #1e1e1e;
            color: #aaa;
            font-family: 'Courier New', monospace;
            font-size: 11px;
            text-align: left;
            padding: 7px 10px;
            cursor: pointer;
            transition: background 0.1s, color 0.1s;
            letter-spacing: 0.02em;
        }
        .rbc-btn:last-child { border-bottom: none; }
        .rbc-btn:hover {
            background: #1e1e1e;
            color: #c8f542;
        }
        .rbc-btn:active { background: #252525; }
    `;
    document.head.appendChild(style);

    // build panel
    const panel = document.createElement('div');
    panel.id = 'rbc-panel';

    const header = document.createElement('div');
    header.id = 'rbc-header';

    const title = document.createElement('span');
    title.id = 'rbc-title';
    title.textContent = 'rb-cracker';

    const toggle = document.createElement('button');
    toggle.id = 'rbc-toggle';
    toggle.textContent = '−';

    const body = document.createElement('div');
    body.id = 'rbc-body';

    for (let { label, fn } of BUTTONS) {
        const btn = document.createElement('button');
        btn.className = 'rbc-btn';
        btn.textContent = label;
        btn.addEventListener('click', fn);
        body.appendChild(btn);
    }

    toggle.addEventListener('click', () => {
        open = !open;
        body.style.display = open ? 'block' : 'none';
        toggle.textContent = open ? '−' : '+';
    });

    header.appendChild(title);
    header.appendChild(toggle);
    panel.appendChild(header);
    panel.appendChild(body);
    document.body.appendChild(panel);
}

})();
