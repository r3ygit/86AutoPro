/* =====================================================================
   86AutoPro AI — chat assistant (assistant.js)
   ---------------------------------------------------------------------
   100% free and client-side. No AI API, no API keys, no tracking.
   - Reads its knowledge from assistant-data.js (load that file first).
   - Reads live car listings read-only from Supabase using the same
     public "publishable" key your pages already use.
   - Everything lives inside one function so it can't clash with your
     existing page scripts. It only adds elements with ids/classes
     starting with "ap86".
   ===================================================================== */
(function () {
  "use strict";

  if (window.__ap86Loaded) return;          // never load twice
  window.__ap86Loaded = true;

  var D = window.AP86_DATA;
  if (!D) { console.warn("86AutoPro AI: assistant-data.js is missing or failed to load."); return; }

  var STORE_KEY = "ap86-chat-v1";
  var IG_LINK = "[" + D.support.instagramHandle + "](" + D.support.instagramUrl + ")";

  /* ------------------------------------------------------------------
     1. Text helpers
     ------------------------------------------------------------------ */
  var STOP = ("a an the is are am was were be to of in on at for and or but my me i you your it its this that these those " +
    "do does did can could would should will please tell show give know want need get got have has with about from " +
    "what how why when where which who there any some much many so just like im i'm hi there").split(" ");
  var STOPSET = {};
  STOP.forEach(function (w) { STOPSET[w] = 1; });

  function escapeRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

  // Synonym phrases sorted longest first so "car parking multiplayer" wins over "car parking"
  var SYN = Object.keys(D.synonyms || {}).sort(function (a, b) { return b.length - a.length; })
    .map(function (k) {
      return { re: new RegExp("(^|\\s)" + escapeRe(k) + "(?=\\s|$)", "g"), to: D.synonyms[k] };
    });

  function normalize(text) {
    var t = " " + String(text || "").toLowerCase()
      .replace(/[’']/g, "")
      .replace(/(\d)\s*\/\s*(\d)/g, "$1/$2")         // keep "1/1"
      .replace(/[^a-z0-9₹/\s]/g, " ")
      .replace(/\s+/g, " ").trim() + " ";
    t = t.trim();
    for (var i = 0; i < SYN.length; i++) t = t.replace(SYN[i].re, function (m, pre) { return pre + SYN[i].to; });
    return t.replace(/\//g, " ").replace(/\s+/g, " ").trim();
  }

  function stem(w) {
    if (w.length > 5 && /ing$/.test(w)) return w.slice(0, -3);
    if (w.length > 4 && /ed$/.test(w)) return w.slice(0, -2);
    if (w.length > 3 && /s$/.test(w) && !/ss$/.test(w)) return w.slice(0, -1);
    return w;
  }

  function tokens(norm) { return norm.split(" ").filter(Boolean).map(stem); }

  // Damerau-Levenshtein distance (handles swapped letters, e.g. "wihslist")
  function distance(a, b) {
    if (a === b) return 0;
    var al = a.length, bl = b.length, d = [], i, j;
    if (Math.abs(al - bl) > 2) return 9;
    for (i = 0; i <= al; i++) { d[i] = [i]; }
    for (j = 0; j <= bl; j++) { d[0][j] = j; }
    for (i = 1; i <= al; i++) {
      for (j = 1; j <= bl; j++) {
        var cost = a[i - 1] === b[j - 1] ? 0 : 1;
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
    return d[al][bl];
  }

  // Do two words match, allowing small spelling mistakes?
  function fuzzyEq(a, b) {
    if (a === b) return true;
    var n = Math.min(a.length, b.length);
    if (n <= 3) return false;               // short words must match exactly
    var allowed = n <= 6 ? 1 : 2;           // longer words may have 2 typos
    if (a[0] !== b[0] && allowed < 2) return false;
    return distance(a, b) <= allowed;
  }

  function hasToken(list, word) {
    for (var i = 0; i < list.length; i++) if (fuzzyEq(list[i], word)) return true;
    return false;
  }

  function pick(arr, avoid) {
    if (!arr || !arr.length) return "";
    if (arr.length === 1) return arr[0];
    var choice;
    do { choice = arr[Math.floor(Math.random() * arr.length)]; } while (choice === avoid);
    return choice;
  }

  function fill(text) { return String(text).replace(/\{ig\}/g, IG_LINK); }

  /* ------------------------------------------------------------------
     2. Intent matching
     ------------------------------------------------------------------ */
  var INTENTS = (D.intents || []).map(function (it) {
    return {
      src: it,
      keys: (it.k || []).map(function (raw) {
        var parts = raw.split("|");
        var phrase = normalize(parts[0]);
        return { phrase: phrase, toks: tokens(phrase), w: Number(parts[1]) || 1 };
      })
    };
  });

  function scoreIntent(intent, norm, toks) {
    var score = 0, seen = {};
    intent.keys.forEach(function (k) {
      if (!k.toks.length) return;
      if (k.toks.length === 1) {
        if (seen[k.toks[0]]) return;          // "upgrade" and "upgrades" only count once
        if (hasToken(toks, k.toks[0])) { score += k.w; seen[k.toks[0]] = 1; }
      } else {
        // phrase: exact phrase scores extra; if 2+ meaningful words are all present
        // (any order, small typos) it scores 80%. Common words alone never match.
        if ((" " + norm + " ").indexOf(" " + k.phrase + " ") !== -1) { score += k.w * 1.25; return; }
        var meaningful = k.toks.filter(function (t) { return !STOPSET[t]; });
        if (meaningful.length >= 2 && meaningful.every(function (t) { return hasToken(toks, t); })) score += k.w * 0.8;
      }
    });
    return score;
  }

  function rankIntents(norm) {
    var toks = tokens(norm);
    return INTENTS.map(function (it) { return { it: it.src, s: scoreIntent(it, norm, toks) }; })
      .filter(function (r) { return r.s > 0; })
      .sort(function (a, b) { return b.s - a.s; });
  }

  /* ------------------------------------------------------------------
     3. Live car data (read-only)
     ------------------------------------------------------------------ */
  var cars = null, carsAt = 0, carsPromise = null, carsFailed = false;

  function loadCars(force) {
    if (!D.supabase || !D.supabase.url) return Promise.resolve(null);
    if (cars && !force && Date.now() - carsAt < 5 * 60 * 1000) return Promise.resolve(cars);
    if (carsPromise) return carsPromise;
    var s = D.supabase;
    var url = s.url.replace(/\/$/, "") + "/rest/v1/" + encodeURIComponent(s.table) +
      "?select=" + encodeURIComponent(s.columns) + "&order=id.desc&limit=500";
    carsPromise = fetch(url, { headers: { apikey: s.publishableKey, Accept: "application/json" } })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (rows) { cars = Array.isArray(rows) ? rows : []; carsAt = Date.now(); carsFailed = false; return cars; })
      .catch(function (e) { console.warn("86AutoPro AI: could not load cars", e); carsFailed = true; return null; })
      .then(function (res) { carsPromise = null; return res; });
    return carsPromise;
  }

  function isSold(c) { return String(c.status || "").toLowerCase() === "sold"; }
  function priceNum(c) { var n = Number(String(c.price == null ? "" : c.price).replace(/[₹,\s]/g, "")); return isFinite(n) ? n : NaN; }
  function money(c) {
    var n = priceNum(c);
    return isNaN(n) ? "price not listed" : "₹" + n.toLocaleString("en-IN");
  }
  function carLine(c) {
    // car names come from the database: they are escaped when rendered
    return "- [" + mdSafe(c.name || "Unnamed car") + "](car.html?id=" + encodeURIComponent(c.id) + ") — **" + money(c) + "** · " +
      (isSold(c) ? "Sold out" : "Available");
  }
  function mdSafe(s) { return String(s).replace(/[\[\]*_]/g, " ").replace(/\s+/g, " ").trim(); }

  var CAR_WORDS = { car: 1, cars: 1, price: 1, available: 1, availability: 1, sold: 1, stock: 1, buy: 1, cheapest: 1, cheap: 1,
    expensive: 1, under: 1, below: 1, less: 1, than: 1, over: 1, above: 1, show: 1, list: 1, still: 1, the: 1, is: 1, for: 1,
    does: 1, have: 1, any: 1, spec: 1, seller: 1, who: 1, selling: 1, sell: 1, much: 1, how: 1 };

  // Find cars whose name matches the words in the question
  function findCarsByName(norm) {
    if (!cars || !cars.length) return [];
    var q = tokens(norm).filter(function (t) { return !STOPSET[t] && !CAR_WORDS[t] && t.length > 1; });
    if (!q.length) return [];
    var best = [], bestScore = 0;
    cars.forEach(function (c) {
      var nameToks = tokens(normalize(c.name || ""));
      if (!nameToks.length) return;
      var hits = 0;
      q.forEach(function (t) {
        for (var i = 0; i < nameToks.length; i++) {
          var nt = nameToks[i];
          if (nt === t || (t.length >= 3 && nt.indexOf(t) === 0) || fuzzyEq(nt, t)) { hits++; break; }
        }
      });
      if (!hits) return;
      // must cover most of the meaningful words the visitor typed
      var score = hits / q.length + hits / (nameToks.length * 4);
      if (hits / q.length < 0.6) return;
      if (score > bestScore + 0.001) { best = [c]; bestScore = score; }
      else if (Math.abs(score - bestScore) <= 0.001) best.push(c);
    });
    return best;
  }

  function currentCarId() {
    if (!/car\.html$/i.test(location.pathname)) return null;
    return new URLSearchParams(location.search).get("id");
  }

  var RE = {
    list: /\b(show|list|see|what|which|any)\b.*\b(available|cars|listings|stock)\b|\bavailable cars\b|\bcars available\b/,
    cheapest: /\b(cheapest|lowest price|least expensive|budget car|cheap car|cheap cars|lowest)\b/,
    priciest: /\b(most expensive|priciest|highest price|costliest)\b/,
    count: /\bhow many\b.*\bcars?\b|\bnumber of cars\b|\btotal cars\b/,
    under: /\b(under|below|less than|within|upto|up to|max)\s*(?:₹|price\s*)?(\d[\d,]*)\s*(k)?\b/,
    over: /\b(over|above|more than|min)\s*(?:₹|price\s*)?(\d[\d,]*)\s*(k)?\b/,
    thisCar: /\b(this|that|current)\s+car\b|\bthis one\b|\bit\b/,
    carQ: /\b(price|available|availability|sold|stock|seller|selling|buy|still|have)\b/
  };

  function amount(m) { var n = Number(m[2].replace(/,/g, "")); return m[3] ? n * 1000 : n; }

  function shortList(list, emptyMsg, head) {
    if (!list.length) return emptyMsg;
    var shown = list.slice(0, 6).map(carLine).join("\n");
    var extra = list.length > 6 ? "\n\n…and " + (list.length - 6) + " more. Tap **VIEW ALL CARS** on the [home page](index.html) to see everything." : "";
    return head + "\n" + shown + extra;
  }

  // Returns a reply object or null if the question isn't about live car data
  function carReply(norm, raw, force) {
    var wantsList = RE.list.test(norm), wantsCheap = RE.cheapest.test(norm), wantsPricey = RE.priciest.test(norm),
      wantsCount = RE.count.test(norm), mUnder = norm.match(RE.under), mOver = norm.match(RE.over);
    var onCarPage = currentCarId();
    var aboutThis = onCarPage && RE.thisCar.test(norm) && RE.carQ.test(norm);
    var maybeName = force || RE.carQ.test(norm) || /\bcar\b/.test(norm);

    if (!(wantsList || wantsCheap || wantsPricey || wantsCount || mUnder || mOver || aboutThis || maybeName)) return null;

    return loadCars().then(function (list) {
      if (!list) {
        if (wantsList || wantsCheap || wantsPricey || wantsCount || mUnder || mOver || aboutThis)
          return { text: "I couldn't load the live car list right now, so I can't check that. Please look at the [Featured Collection](index.html) or try again in a moment.", live: true };
        return null;
      }
      var avail = list.filter(function (c) { return !isSold(c); });
      var priced = avail.filter(function (c) { return !isNaN(priceNum(c)); });

      if (aboutThis) {
        var c = list.filter(function (x) { return String(x.id) === String(onCarPage); })[0];
        if (!c) return { text: "I couldn't find this car in the live listings.", live: true };
        return { text: "**" + mdSafe(c.name) + "**\n- Price: **" + money(c) + "**\n- Status: " + (isSold(c) ? "**Sold out**" : "**Available**") +
          (c.seller ? "\n- Seller: " + mdSafe(c.seller) : "") +
          (isSold(c) ? "" : "\n\nTo buy it, tap **🛒 ADD TO CART** on this page."), live: true,
          next: isSold(c) ? ["Show available cars"] : ["How can I buy a car?", "How do I contact a seller?"] };
      }
      if (wantsCount) {
        return { text: "Right now there " + (list.length === 1 ? "is **1** car" : "are **" + list.length + "** cars") + " listed — **" + avail.length + "** available and **" + (list.length - avail.length) + "** sold out.", live: true, next: ["Show available cars"] };
      }
      if (wantsCheap || wantsPricey) {
        if (!priced.length) return { text: "There are no available cars with a listed price right now.", live: true };
        var sorted = priced.slice().sort(function (a, b) { return wantsCheap ? priceNum(a) - priceNum(b) : priceNum(b) - priceNum(a); });
        return { text: shortList(sorted.slice(0, 3), "", (wantsCheap ? "The most affordable" : "The highest-priced") + " available cars right now:"), live: true, next: ["Show available cars", "How can I buy a car?"] };
      }
      if (mUnder || mOver) {
        var lim = amount(mUnder || mOver);
        var f = priced.filter(function (c) { return mUnder ? priceNum(c) <= lim : priceNum(c) >= lim; })
          .sort(function (a, b) { return priceNum(a) - priceNum(b); });
        return { text: shortList(f, "I couldn't find any available cars " + (mUnder ? "at or under" : "at or over") + " ₹" + lim.toLocaleString("en-IN") + " right now.",
          "Available cars " + (mUnder ? "up to" : "from") + " ₹" + lim.toLocaleString("en-IN") + ":"), live: true, next: ["What's the cheapest car?", "How can I buy a car?"] };
      }

      var named = findCarsByName(norm);
      if (named.length) {
        if (named.length === 1) {
          var n1 = named[0];
          return { text: "**" + mdSafe(n1.name) + "** is " + (isSold(n1) ? "**sold out**" : "**available**") + " for **" + money(n1) + "**" +
            (n1.seller ? " (seller: " + mdSafe(n1.seller) + ")" : "") + ".\n\n[Open the car page](car.html?id=" + encodeURIComponent(n1.id) + ")", live: true,
            next: isSold(n1) ? ["Show available cars"] : ["How can I buy a car?", "How do I contact a seller?"] };
        }
        return { text: shortList(named, "", "I found a few cars that match:"), live: true };
      }
      if (wantsList) {
        return { text: shortList(avail, "There are no cars marked available right now. Check back soon or follow " + IG_LINK + " for new listings.", "Available right now (" + avail.length + "):"), live: true, next: ["What's the cheapest car?", "How can I buy a car?"] };
      }
      // Looked like a specific car question but no name matched
      var nameish = tokens(norm).filter(function (t) { return !STOPSET[t] && !CAR_WORDS[t] && t.length > 2; });
      if (RE.carQ.test(norm) && nameish.length && !rankIntents(norm).some(function (r) { return r.s >= 3; })) {
        return { text: "I couldn't find a car matching \"" + mdSafe(raw).slice(0, 60) + "\" in the current listings. I only know cars that are listed on 86AutoPro right now — try the search box on the [home page](index.html), or ask me to \"show available cars\".", live: true, next: ["Show available cars"] };
      }
      return null;
    });
  }

  /* ------------------------------------------------------------------
     4. The "brain": decides what to answer
     ------------------------------------------------------------------ */
  var ctx = { last: null, lastText: "" };

  var FOLLOW = /^(more|tell me more|more info|more details|details|explain|explain more|how|how so|why|and|ok how|what else|go on|continue|elaborate|example)$/;
  var SENSITIVE_WORDS = /\b(password|passcode|pin|otp|cvv)\b\s*(is|:|=)?\s*\S+/i;
  var CARD_NUMBER = /\b(?:\d[ -]?){13,19}\b/;

  function isSensitive(raw) { return CARD_NUMBER.test(raw) || SENSITIVE_WORDS.test(raw) && /\b(is|:|=)\s*\S+/.test(raw); }

  function intentReply(it, prefix) {
    var text = pick(it.a, ctx.lastText);
    ctx.last = it; ctx.lastText = text;
    return {
      text: (prefix || "") + fill(text) + (it.cpm ? "\n\n_Menus and features can differ between CPM game versions._" : ""),
      next: it.next, cpm: it.cpm
    };
  }

  function answer(raw) {
    var norm = normalize(raw);
    var out = Promise.resolve(null);

    if (!norm) return Promise.resolve({ text: "Type a question and I'll do my best to help." });

    var warn = isSensitive(raw)
      ? "⚠️ **Please don't share passwords, PINs, OTPs or card numbers here.** I don't need them and never will. If you shared a real password, change it now.\n\n"
      : "";

    // Follow-up like "tell me more"
    if (FOLLOW.test(norm) && !ctx.last) {
      return Promise.resolve({ text: "More about what? Pick a topic below or type your question.", next: D.suggestions });
    }
    if (FOLLOW.test(norm) && ctx.last) {
      var l = ctx.last;
      var t = l.more ? fill(l.more) : "That's everything I have on **" + l.title.toLowerCase() + "**. For more detail, ask " + IG_LINK + ".";
      return Promise.resolve({ text: warn + t, next: l.next, cpm: l.cpm });
    }

    var ranked = rankIntents(norm);
    var top = ranked[0];
    var strongIntent = top && top.s >= 4;

    // Live car questions first, unless the question is clearly a general topic
    if (!strongIntent || /\b(cheapest|expensive|how many|under|below|above|over|available cars|cars available|show)\b/.test(norm)) {
      out = carReply(norm, raw) || Promise.resolve(null);
    }

    return Promise.resolve(out).then(function (live) {
      if (live) { ctx.last = null; live.text = warn + live.text; return live; }

      if (top && top.s >= 2.5) return withWarn(intentReply(top.it));

      if (top && top.s >= 1) {
        // Not sure: answer the best guess, offer the next best as buttons
        var alts = ranked.slice(1, 3).filter(function (r) { return r.s >= 1; })
          .map(function (r) { return r.it.title; });
        var r = intentReply(top.it, "I think you're asking about **" + top.it.title.toLowerCase() + "** — if not, try rephrasing.\n\n");
        if (alts.length) r.next = alts.concat(r.next || []).slice(0, 4);
        return withWarn(r);
      }

      // Short follow-up that mentions "it/that" without a clear topic
      if (ctx.last && tokens(norm).length <= 4 && /\b(it|that|this|them)\b/.test(norm) && ctx.last.more) {
        return withWarn({ text: fill(ctx.last.more), next: ctx.last.next });
      }

      // Maybe they just typed a car name, e.g. "supra"
      return Promise.resolve(carReply(norm, raw, true)).then(function (named) {
        ctx.last = null;
        if (named) return withWarn(named);
        return withWarn({ text: fill(pick(D.fallback)), next: D.fallbackNext, unknown: true });
      });
    });

    function withWarn(r) { r.text = warn + r.text; return r; }
  }

  // Titles on "Did you mean" buttons map straight back to their intent
  function byTitle(text) {
    for (var i = 0; i < D.intents.length; i++) if (D.intents[i].title === text) return D.intents[i];
    return null;
  }

  /* ------------------------------------------------------------------
     5. Safe mini-markdown → HTML
     ------------------------------------------------------------------ */
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function safeHref(u) {
    u = String(u).trim();
    if (/^https:\/\//i.test(u)) return u;
    if (/^[a-z0-9_\-]+\.html(\?[a-z0-9=&%_\-.]*)?(#[a-z0-9_\-]*)?$/i.test(u)) return u;  // pages on this site only
    return null;
  }
  function inline(s) {
    s = esc(s);
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, label, href) {
      var h = safeHref(href.replace(/&amp;/g, "&"));
      if (!h) return label;
      var ext = /^https:/i.test(h);
      return '<a href="' + esc(h) + '"' + (ext ? ' target="_blank" rel="noopener noreferrer"' : "") + ">" + label + "</a>";
    });
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/(^|\s)_([^_]+)_(?=\s|$|[.,!?])/g, "$1<em>$2</em>");
    return s;
  }
  function toHtml(md) {
    var lines = String(md).split("\n"), html = "", inList = false;
    lines.forEach(function (line) {
      if (/^\s*-\s+/.test(line)) {
        if (!inList) { html += "<ul>"; inList = true; }
        html += "<li>" + inline(line.replace(/^\s*-\s+/, "")) + "</li>";
      } else {
        if (inList) { html += "</ul>"; inList = false; }
        if (line.trim() === "") html += '<div class="ap86-gap"></div>';
        else html += "<p>" + inline(line) + "</p>";
      }
    });
    if (inList) html += "</ul>";
    return html;
  }

  /* ------------------------------------------------------------------
     6. Chat history (this browser tab only)
     ------------------------------------------------------------------ */
  var history = [];
  function save() {
    try { sessionStorage.setItem(STORE_KEY, JSON.stringify(history.slice(-60))); } catch (e) { /* storage blocked: fine */ }
  }
  function load() {
    try { var h = JSON.parse(sessionStorage.getItem(STORE_KEY) || "[]"); return Array.isArray(h) ? h : []; } catch (e) { return []; }
  }

  /* ------------------------------------------------------------------
     7. User interface
     ------------------------------------------------------------------ */
  var AVATAR = '<svg viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="ap86g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff2a3d"/><stop offset="1" stop-color="#a5000f"/></linearGradient></defs><rect width="40" height="40" rx="12" fill="url(#ap86g)"/><text x="20" y="25.5" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="900" font-size="14" fill="#fff" letter-spacing="-.5">86</text></svg>';
  var ICON_CHAT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3C6.5 3 2 6.9 2 11.7c0 2.4 1.1 4.6 3 6.2L4.3 21.5l4.2-1.9c1.1.3 2.3.5 3.5.5 5.5 0 10-3.9 10-8.7S17.5 3 12 3z" fill="currentColor"/><circle cx="8" cy="11.8" r="1.3" fill="#F00018"/><circle cx="12" cy="11.8" r="1.3" fill="#F00018"/><circle cx="16" cy="11.8" r="1.3" fill="#F00018"/></svg>';
  var ICON_CLOSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
  var ICON_TRASH = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICON_SEND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12l16-8-6 16-2.5-6.5L4 12z" fill="currentColor"/></svg>';

  var root, panel, list, input, sendBtn, chips, launcher, busy = false, opened = false;

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  function timeStr(ts) {
    try { return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); } catch (e) { return ""; }
  }

  function build() {
    root = el("div", "ap86-root");
    root.id = "ap86";

    launcher = el("button", "ap86-launcher", ICON_CHAT + '<span class="ap86-launcher-ping" aria-hidden="true"></span>');
    launcher.type = "button";
    launcher.setAttribute("aria-label", "Open 86AutoPro AI chat");
    launcher.setAttribute("aria-expanded", "false");
    launcher.setAttribute("aria-controls", "ap86-panel");

    panel = el("section", "ap86-panel");
    panel.id = "ap86-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "86AutoPro AI chat");
    panel.setAttribute("aria-hidden", "true");
    panel.innerHTML =
      '<header class="ap86-head">' +
        '<div class="ap86-avatar">' + AVATAR + '<span class="ap86-dot" aria-hidden="true"></span></div>' +
        '<div class="ap86-who"><strong>' + esc(D.name) + '</strong><span><i class="ap86-live"></i>Online · instant answers</span></div>' +
        '<button type="button" class="ap86-icon" data-ap86="clear" aria-label="Clear chat" title="Clear chat">' + ICON_TRASH + '</button>' +
        '<button type="button" class="ap86-icon" data-ap86="close" aria-label="Close chat" title="Close">' + ICON_CLOSE + '</button>' +
      '</header>' +
      '<div class="ap86-list" role="log" aria-live="polite" aria-relevant="additions"></div>' +
      '<div class="ap86-chips" aria-label="Suggested questions"></div>' +
      '<form class="ap86-form" autocomplete="off">' +
        '<textarea class="ap86-input" rows="1" maxlength="400" placeholder="Ask about cars, orders or CPM…" aria-label="Your message"></textarea>' +
        '<button type="submit" class="ap86-send" aria-label="Send message">' + ICON_SEND + '</button>' +
      '</form>' +
      '<p class="ap86-foot">Automated assistant — not a live AI or a person. Never share passwords or payment details.</p>';

    root.appendChild(panel);
    root.appendChild(launcher);
    document.body.appendChild(root);

    list = panel.querySelector(".ap86-list");
    chips = panel.querySelector(".ap86-chips");
    input = panel.querySelector(".ap86-input");
    sendBtn = panel.querySelector(".ap86-send");

    launcher.addEventListener("click", function () { toggle(); });
    panel.querySelector('[data-ap86="close"]').addEventListener("click", function () { toggle(false); });
    panel.querySelector('[data-ap86="clear"]').addEventListener("click", clearChat);
    panel.querySelector(".ap86-form").addEventListener("submit", function (e) { e.preventDefault(); send(input.value); });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(input.value); }
    });
    input.addEventListener("input", autoGrow);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && opened) { toggle(false); launcher.focus(); } });
    chips.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-q]");
      if (b) send(b.getAttribute("data-q"));
    });
    // Stop clicks inside the chat from reaching page-level click handlers
    root.addEventListener("click", function (e) { e.stopPropagation(); });

    history = load();
    if (history.length) {
      history.forEach(function (m) { addBubble(m.role, m.text, m.ts, false); });
      setChips(D.suggestions);
    }
  }

  function autoGrow() {
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 110) + "px";
  }

  function toggle(force) {
    opened = typeof force === "boolean" ? force : !opened;
    root.classList.toggle("ap86-open", opened);
    panel.setAttribute("aria-hidden", String(!opened));
    launcher.setAttribute("aria-expanded", String(opened));
    launcher.setAttribute("aria-label", opened ? "Close 86AutoPro AI chat" : "Open 86AutoPro AI chat");
    if (opened) {
      if (!history.length) greet();
      loadCars();                                    // warm up live data quietly
      setTimeout(function () { if (window.matchMedia("(pointer:fine)").matches) input.focus(); scrollDown(false); }, 260);
    }
  }

  function greet() {
    respond({ text: pick(D.welcome), next: D.suggestions }, 500);
  }

  function clearChat() {
    history = []; save();
    ctx.last = null;
    list.innerHTML = "";
    greet();
  }

  function scrollDown(smooth) {
    list.scrollTo({ top: list.scrollHeight, behavior: smooth === false ? "auto" : "smooth" });
  }

  function addBubble(role, text, ts, store) {
    ts = ts || Date.now();
    var row = el("div", "ap86-row ap86-" + role);
    var body = role === "bot" ? toHtml(text) : "<p>" + esc(text) + "</p>";
    row.innerHTML = (role === "bot" ? '<div class="ap86-mini">' + AVATAR + "</div>" : "") +
      '<div class="ap86-bubble">' + body + '<time class="ap86-time" datetime="' + new Date(ts).toISOString() + '">' + timeStr(ts) + "</time></div>";
    list.appendChild(row);
    if (store !== false) { history.push({ role: role, text: text, ts: ts }); save(); }
    // Long answers: show the start of the reply instead of jumping to its end
    if (role === "bot" && store !== false && row.offsetHeight > list.clientHeight - 40) {
      list.scrollTo({ top: row.offsetTop - 12, behavior: "smooth" });
    } else {
      scrollDown();
    }
    return row;
  }

  function setChips(items) {
    chips.innerHTML = "";
    (items || []).slice(0, 7).forEach(function (q) {
      var b = el("button", "ap86-chip");
      b.type = "button";
      b.textContent = q;
      b.setAttribute("data-q", q);
      chips.appendChild(b);
    });
    chips.scrollLeft = 0;
  }

  function showTyping() {
    var row = el("div", "ap86-row ap86-bot ap86-typing-row");
    row.innerHTML = '<div class="ap86-mini">' + AVATAR + '</div><div class="ap86-bubble ap86-typing" aria-label="86AutoPro AI is typing"><i></i><i></i><i></i></div>';
    list.appendChild(row);
    scrollDown();
    return row;
  }

  function respond(reply, delay) {
    var typing = showTyping();
    var wait = typeof delay === "number" ? delay : Math.min(1300, 380 + reply.text.length * 2.2);
    setTimeout(function () {
      typing.remove();
      addBubble("bot", reply.text);
      setChips(reply.next && reply.next.length ? reply.next : D.suggestions);
      busy = false;
      sendBtn.disabled = false;
    }, wait);
  }

  function send(text) {
    text = String(text || "").trim();
    if (!text || busy) return;
    busy = true;
    sendBtn.disabled = true;
    // Never keep a typed password / card number in history
    var stored = isSensitive(text) ? "[hidden for your privacy]" : text;
    addBubble("user", stored);
    input.value = "";
    autoGrow();
    chips.innerHTML = "";

    var direct = byTitle(text);
    var p = direct ? Promise.resolve(intentReply(direct)) : answer(text);
    p.then(function (r) { respond(r); })
      .catch(function (e) {
        console.error("86AutoPro AI error:", e);
        respond({ text: fill("Sorry, something went wrong on my side. Please try again, or contact {ig}."), next: D.suggestions });
      });
  }

  // Expose a tiny test hook (no personal data) for debugging in the console
  window.AP86 = { ask: function (q) { return answer(q); }, open: function () { toggle(true); }, close: function () { toggle(false); } };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
