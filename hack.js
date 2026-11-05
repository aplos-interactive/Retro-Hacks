// ==UserScript==
// @name         rb cracker
// @namespace    http://tampermonkey.net/
// @version      2.5
// @description  retro bowl cheats lol
// @author       aplos-int
// @match        https://freegamesunblocked76.github.io/retro-bowl/*
// @match        https://game316009.konggames.com/gamez/0031/6009/live/index.html
// @grant        none
// @run-at       document-end
// ==/UserScript==

(function() {

var saveKey = null
var menuOpen = true

function findKey() {
    if (saveKey) return saveKey
    var tries = ['RetroBowl.0.savedata.ini', 'RetroBowl.savedata.ini', 'savedata.ini', 'RetroBowl']
    for (var i = 0; i < tries.length; i++) {
        if (localStorage.getItem(tries[i])) { saveKey = tries[i]; return saveKey }
    }
    for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i)
        if (k.toLowerCase().indexOf('retro') > -1 || k.toLowerCase().indexOf('bowl') > -1) {
            saveKey = k; return saveKey
        }
    }
    alert('no save found, play a game first')
    return null
}

function load() {
    var k = findKey()
    return k ? localStorage.getItem(k) : null
}

function save(data) { localStorage.setItem(findKey(), data) }

function strToHex(s) {
    var out = ''
    for (var i = 0; i < s.length; i++)
        out += s.charCodeAt(i).toString(16).padStart(2, '0')
    return out
}

function setCredits(n) {
    var d = load(); if (!d) return
    save(d.replace(/coach_credit="[0-9]+"/g, 'coach_credit="' + n + '"'))
}

function setSalary(n) {
    var d = load(); if (!d) return
    save(d.replace(/salary_cap="[0-9]+"/g, 'salary_cap="' + n + '"'))
}

function setDraft(n) {
    var d = load(); if (!d) return
    save(d.replace(/draft_picks_0="[0-9]+"/g, 'draft_picks_0="' + n + '"'))
}

function setStadium(n) {
    var d = load(); if (!d) return
    d = d.replace(/facility_upgraded_stadium="[0-9]+"/g, 'facility_upgraded_stadium="' + n + '"')
    d = d.replace(/facility_stadium="[0-9]+"/g, 'facility_stadium="' + n + '"')
    save(d)
}

function setTraining(n) {
    var d = load(); if (!d) return
    d = d.replace(/facility_upgraded_training="[0-9]+"/g, 'facility_upgraded_training="' + n + '"')
    d = d.replace(/facility_training="[0-9]+"/g, 'facility_training="' + n + '"')
    save(d)
}

function setRehab(n) {
    var d = load(); if (!d) return
    d = d.replace(/facility_upgraded_rehab="[0-9]+"/g, 'facility_upgraded_rehab="' + n + '"')
    d = d.replace(/facility_rehab="[0-9]+"/g, 'facility_rehab="' + n + '"')
    save(d)
}

function maxAttitude() {
    var d = load(); if (!d) return
    // attitude is a hex-encoded double. 8 zero pad then the value
    // 100.0 in little-endian = 0000000000005940 welcome to retro hacks :D
    d = d.replace(/(6174746974756465)(0{8})([0-9A-Fa-f]{16})/gi, '$1$20000000000005940')
    save(d)
}

function renameAll(first, last) {
    var d = load(); if (!d) return
    var fhex = strToHex(first), lhex = strToHex(last)
    var flen = first.length.toString(16).padStart(2, '0')
    var llen = last.length.toString(16).padStart(2, '0')
    d = d.replace(/(666E616D6501000000)([0-9A-F]{2})(000000)([0-9A-F]+?)(01000000)/gi, '$1' + flen + '$3' + fhex + '$5')
    d = d.replace(/(6C6E616D6501000000)([0-9A-F]{2})(000000)([0-9A-F]+?)(01000000)/gi, '$1' + llen + '$3' + lhex + '$5')
    save(d)
}

function go(fn) { fn(); location.reload() }

function buildMenu() {
    if (document.getElementById('rbc')) return

    var style = document.createElement('style')
    style.textContent = [
        '#rbc { position:fixed; top:12px; right:12px; z-index:2147483647; width:140px; font-family:monospace; font-size:11px; isolation:isolate; pointer-events:all; }',
        '#rbc-top { background:#181818; border:1px solid #2e2e2e; border-bottom:none; padding:6px 8px; display:flex; justify-content:space-between; align-items:center; }',
        '#rbc-top span { color:#c8f542; letter-spacing:1px; }',
        '#rbc-top button { all:unset; color:#444; cursor:pointer; font-size:15px; line-height:1; }',
        '#rbc-top button:hover { color:#888; }',
        '#rbc-list { background:#111; border:1px solid #2e2e2e; }',
        '#rbc-list button { all:unset; display:block; width:100%; box-sizing:border-box; padding:6px 8px; color:#777; cursor:pointer; border-bottom:1px solid #1a1a1a; }',
        '#rbc-list button:last-child { border-bottom:none; }',
        '#rbc-list button:hover { background:#1a1a1a; color:#c8f542; }'
    ].join('\n')
    document.head.appendChild(style)

    var panel = document.createElement('div')
    panel.id = 'rbc'

    var top = document.createElement('div')
    top.id = 'rbc-top'
    top.innerHTML = '<span>rb-crack</span><button id="rbc-tog">&#8722;</button>'

    var list = document.createElement('div')
    list.id = 'rbc-list'

    var items = [
        ['credits',       function() { var n = prompt('credits?'); if (n) go(function(){ setCredits(n) }) }],
        ['salary cap',    function() { var n = prompt('salary cap?'); if (n) go(function(){ setSalary(n) }) }],
        ['draft picks',   function() { var n = prompt('1st round picks?'); if (n) go(function(){ setDraft(n) }) }],
        ['stadium',       function() { var n = prompt('stadium level (0-10)?'); if (n) go(function(){ setStadium(n) }) }],
        ['training',      function() { var n = prompt('training level (0-10)?'); if (n) go(function(){ setTraining(n) }) }],
        ['rehab',         function() { var n = prompt('rehab level (0-10)?'); if (n) go(function(){ setRehab(n) }) }],
        ['max attitude',  function() { go(maxAttitude) }],
        ['rename all',    function() {
            var f = prompt('first name?'); if (!f) return
            var l = prompt('last name?'); if (!l) return
            go(function(){ renameAll(f, l) })
        }],
        ['download save', function() {
            var d = load(); if (!d) return
            var blob = new Blob([d], { type: 'text/plain' })
            var a = document.createElement('a')
            a.href = URL.createObjectURL(blob)
            a.download = 'retrobowl_save.ini'
            a.click()
            URL.revokeObjectURL(a.href)
        }],
        ['debug',         function() {
            var keys = []
            for (var i = 0; i < localStorage.length; i++) keys.push(localStorage.key(i))
            alert(keys.join('\n'))
        }],
    ]

    for (var i = 0; i < items.length; i++) {
        var btn = document.createElement('button')
        btn.textContent = items[i][0]
        btn.onclick = items[i][1]
        list.appendChild(btn)
    }

    panel.appendChild(top)
    panel.appendChild(list)
    document.body.appendChild(panel)

    document.getElementById('rbc-tog').onclick = function() {
        menuOpen = !menuOpen
        list.style.display = menuOpen ? 'block' : 'none'
        this.textContent = menuOpen ? '\u2212' : '+'
    }
}

if (window.location.href.indexOf('freegamesunblocked76') > -1) {
    setTimeout(buildMenu, 2000)
} else {
    window.addEventListener('load', buildMenu)
}

})();
