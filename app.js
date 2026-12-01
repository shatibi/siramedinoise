(function () {
  "use strict";
  var app = document.getElementById("app");
  var DATA = window.QUIZ || { parts: [] };
  var STORE_KEY = "quiz-sira-v1";

  // ---------- mémoire locale (facultative) ----------
  function load() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch (e) { return {}; }
  }
  function save(s) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(s)); } catch (e) {}
  }
  var store = load(); // { "partId:index": true/false }

  // ---------- outils ----------
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function withIds(part) {
    return part.questions.map(function (q, i) {
      return Object.assign({ id: part.id + ":" + i, partTitle: part.titre }, q);
    });
  }
  // Progressif : niveau 1 puis 2 puis 3, ordre aléatoire à l'intérieur de chaque niveau.
  function progressive(qs) {
    var levels = {};
    qs.forEach(function (q) { var n = q.niveau || 1; (levels[n] = levels[n] || []).push(q); });
    return Object.keys(levels).sort().reduce(function (acc, n) { return acc.concat(shuffle(levels[n])); }, []);
  }
  function partStats(part) {
    var total = part.questions.length, ok = 0, seen = 0;
    part.questions.forEach(function (_, i) {
      var v = store[part.id + ":" + i];
      if (v !== undefined) seen++;
      if (v === true) ok++;
    });
    return { total: total, ok: ok, seen: seen };
  }
  function allQuestions() {
    return DATA.parts.reduce(function (acc, p) { return acc.concat(withIds(p)); }, []);
  }

  // ---------- accueil ----------
  function home() {
    var total = allQuestions().length;
    var mistakes = allQuestions().filter(function (q) { return store[q.id] === false; });
    var html = '<h1>Réviser partie par partie</h1>' +
      '<p class="lead">' + total + ' questions tirées du cours. Dans chaque partie, les questions arrivent dans un ordre aléatoire, des plus simples aux plus détaillées.</p>' +
      '<a class="card linkcard" href="frise-et-mindmaps.html"><span class="title">Frise et cartes mentales</span><span class="meta"> · revoir l’ordre des événements avant de t’entraîner</span></a>';

    if (!DATA.parts.length) {
      html += '<div class="card empty">Les questions arrivent bientôt.</div>';
      app.innerHTML = html; return;
    }

    html += '<div class="parts">';
    DATA.parts.forEach(function (p, i) {
      var s = partStats(p);
      var pct = s.total ? Math.round((s.ok / s.total) * 100) : 0;
      html += '<button class="part" data-part="' + i + '">' +
        '<span class="num">' + (i + 1) + '</span>' +
        '<span class="info"><span class="title">' + esc(p.titre) + '</span>' +
        '<span class="meta"> · ' + s.total + ' questions' + (s.seen ? ' · ' + s.ok + ' réussies' : '') + '</span>' +
        '<div class="bar"><span style="width:' + pct + '%"></span></div></span></button>';
    });
    html += '</div>';

    html += '<h2>Autres modes</h2><div class="row">' +
      '<button class="btn primary" id="all">Tout le cours (' + total + ')</button>' +
      '<button class="btn" id="mist"' + (mistakes.length ? '' : ' disabled') + '>Revoir mes erreurs (' + mistakes.length + ')</button>' +
      '<button class="btn" id="reset">Remettre à zéro</button></div>';

    app.innerHTML = html;
    app.querySelectorAll(".part").forEach(function (b) {
      b.onclick = function () {
        var p = DATA.parts[+b.dataset.part];
        start(p.titre, progressive(withIds(p)));
      };
    });
    document.getElementById("all").onclick = function () {
      // partie par partie, dans l'ordre du cours
      var qs = DATA.parts.reduce(function (acc, p) { return acc.concat(progressive(withIds(p))); }, []);
      start("Tout le cours", qs);
    };
    document.getElementById("mist").onclick = function () { start("Mes erreurs", shuffle(mistakes)); };
    document.getElementById("reset").onclick = function () {
      store = {}; save(store); home();
    };
    window.scrollTo(0, 0);
  }

  // ---------- quiz ----------
  function start(title, questions) {
    var state = { title: title, qs: questions, i: 0, score: 0, wrong: [] };
    ask(state);
  }

  function ask(st) {
    var q = st.qs[st.i];
    var choices = shuffle([q.bonne].concat(q.fausses));
    var html = '<div class="progress-line"><span>' + esc(st.title) + '</span><span>' + (st.i + 1) + ' / ' + st.qs.length + '</span></div>' +
      '<div class="bar" style="margin-bottom:16px"><span style="width:' + Math.round((st.i / st.qs.length) * 100) + '%"></span></div>' +
      '<div class="card"><div class="question">' + esc(q.q) + '</div><div class="choices">';
    choices.forEach(function (c, k) {
      html += '<button class="choice" data-k="' + k + '">' + esc(c) + '</button>';
    });
    html += '</div><div id="fb"></div></div>' +
      '<div class="row"><button class="btn" id="quit">Retour aux parties</button></div>';
    app.innerHTML = html;
    document.getElementById("quit").onclick = home;

    var buttons = app.querySelectorAll(".choice");
    buttons.forEach(function (b) {
      b.onclick = function () {
        var picked = choices[+b.dataset.k];
        var ok = picked === q.bonne;
        buttons.forEach(function (x) {
          x.disabled = true;
          if (choices[+x.dataset.k] === q.bonne) x.classList.add("good");
        });
        if (!ok) b.classList.add("bad");
        if (ok) st.score++; else st.wrong.push(q);
        store[q.id] = ok; save(store);

        var last = st.i === st.qs.length - 1;
        document.getElementById("fb").innerHTML =
          '<div class="feedback"><div class="verdict">' + (ok ? "Juste." : "Pas tout à fait. Réponse : " + esc(q.bonne)) + '</div>' +
          (q.explication ? '<div>' + esc(q.explication) + '</div>' : '') +
          (q.ref ? '<div class="ref">Cours : ' + esc(q.ref) + '</div>' : '') +
          '</div><div class="row"><button class="btn primary" id="next">' + (last ? "Voir le résultat" : "Question suivante") + '</button></div>';
        var next = document.getElementById("next");
        next.focus();
        next.onclick = function () {
          if (last) result(st); else { st.i++; ask(st); }
        };
      };
    });
    window.scrollTo(0, 0);
  }

  function result(st) {
    var pct = Math.round((st.score / st.qs.length) * 100);
    var msg = pct >= 90 ? "Excellent, tu maîtrises cette partie." :
              pct >= 70 ? "Très bien, encore quelques détails à revoir." :
              pct >= 50 ? "C'est en bonne voie, relis les points ci-dessous." :
                          "Relis cette partie du cours puis réessaie, tu vas progresser vite.";
    var html = '<h1>' + esc(st.title) + '</h1><div class="card">' +
      '<div class="score">' + st.score + ' / ' + st.qs.length + '</div><div>' + msg + '</div></div>';
    if (st.wrong.length) {
      html += '<h2>À revoir</h2><div class="review">';
      st.wrong.forEach(function (q) {
        html += '<div class="item"><div>' + esc(q.q) + '</div><div class="a">Réponse : ' + esc(q.bonne) +
          (q.ref ? ' · ' + esc(q.ref) : '') + '</div></div>';
      });
      html += '</div>';
    }
    html += '<div class="row"><button class="btn primary" id="again">Recommencer</button>' +
      (st.wrong.length ? '<button class="btn" id="redo">Refaire mes erreurs</button>' : '') +
      '<button class="btn" id="back">Retour aux parties</button></div>';
    app.innerHTML = html;
    document.getElementById("again").onclick = function () { start(st.title, shuffle(st.qs)); };
    document.getElementById("back").onclick = home;
    var redo = document.getElementById("redo");
    if (redo) redo.onclick = function () { start(st.title + " · erreurs", shuffle(st.wrong)); };
    window.scrollTo(0, 0);
  }

  document.getElementById("home-link").onclick = function (e) { e.preventDefault(); home(); };
  home();
})();
