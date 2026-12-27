/* Jezil Robotics site helper: a small scripted FAQ assistant.
   No server, no cookies, no storage, no tracking, no network calls.
   It answers only from what the website says, and hands everything else to email. */
(function () {
  "use strict";

  var EMAIL = "hello@jezilrobotics.in";

  /* Each topic: words that point to it, the answer, and optional links.
     Answers repeat only what the site already says. No prices, clients or dates. */
  var TOPICS = [
    { id: "build", label: "What do you build?",
      words: ["build", "make", "do you do", "services", "capabilit", "offer", "what do you", "robot", "robots", "work on", "pcb", "circuit", "board", "motor", "driver", "controller", "embedded", "firmware", "electronics", "iot", "sensor", "esp32", "arduino", "stm32", "microcontroller", "raspberry", "automation", "prototype"],
      text: "We design and build custom robots, motor controllers, circuit boards and firmware, navigation, and monitoring or IoT systems. That covers mechanical design, electronics, firmware, motion control and testing, from a single board to a complete robot.",
      links: [["See capabilities", "#capabilities"]] },
    { id: "small", weight: 3, label: "Do you take small projects?",
      words: ["small", "tiny", "single board", "one board", "fix", "module", "minor", "little", "minimum", "too small"],
      text: "Yes. A single board, a firmware fix or one module is welcome, as well as complete robots and systems." },
    { id: "start", label: "How do I start?",
      words: ["start", "begin", "get started", "enquir", "inquir", "hire", "next step", "how do i", "contact", "reach"],
      text: "Email us what you need, with any drawings, photos or deadlines you have. We will reply with a first idea and the next steps.",
      email: true },
    { id: "price", weight: 3, label: "How is a project priced?",
      words: ["price", "pricing", "cost", "quote", "budget", "rate", "charge", "fee", "how much", "quotation", "payment", "pay in", "expensive", "cheap", "rupee", "inr", "₹", "$"],
      text: "We quote after we understand the problem, budget and constraints, so there is no fixed price list. Larger projects can be split into stages, so you decide one step at a time.",
      email: true },
    { id: "college", label: "Colleges and research",
      words: ["college", "student", "university", "research", "academic", "lab", "thesis", "final year", "institute", "school"],
      text: "Yes, we work with colleges and research groups. We build proof-of-concept prototypes and give hands-on support to research and academic projects.",
      links: [["Who we work with", "#who"]] },
    { id: "funded", label: "Grants and funded work",
      words: ["grant", "fund", "funded", "programme", "program", "government", "scheme", "investor"],
      text: "We can be the engineering partner for grant and funded programmes, with clear stages and documentation. Email us the programme details and what it needs.",
      email: true },
    { id: "process", label: "How do you work?",
      words: ["process", "steps", "stages", "how do you work", "method", "approach", "handover", "hand over", "support", "documentation"],
      text: "Four steps: we understand the problem and agree what success looks like, design an approach with an early prototype, build and test it in real conditions, then hand over the working system with documentation and support.",
      links: [["See the process", "#process"]] },
    { id: "examples", label: "Example problems",
      words: ["example", "examples", "case", "portfolio", "past", "previous", "clients", "customers", "projects done", "motor controller", "power monitor", "apartment", "energy", "delivery", "inspection"],
      text: "Some problems we take on: a motor controller made for your machine, power monitoring for every apartment in a building, and a robot built for one job such as delivery, inspection or reception. The images on the site are concept visuals, not photos of delivered products.",
      links: [["See examples", "#examples"]] },
    { id: "time", weight: 3, label: "How long does it take?",
      words: ["how long", "time", "timeline", "deadline", "duration", "weeks", "months", "fast", "urgent", "deliver by"],
      text: "It depends on the project. Email us your deadline with the details, and we will tell you what is realistic when we reply with next steps.",
      email: true },
    { id: "buy", weight: 2, label: "Can I buy a ready-made product?",
      words: ["sell", "buy", "off the shelf", "off-the-shelf", "ready made", "ready-made", "shop", "in stock", "purchase"],
      text: "We build to order for your need, and the site does not list ready-made products for sale. Email us what you are looking for and we will tell you if we can help.",
      email: true },
    { id: "jobs", weight: 3, label: "Jobs and internships",
      words: ["intern", "internship", "job", "jobs", "career", "vacancy", "vacancies", "opening", "openings", "join your team", "work for you"],
      text: "The site doesn't list any jobs or internships right now. You can still email us about it.",
      email: true },
    { id: "remote", weight: 3, label: "Do you work remotely?",
      words: ["remote", "remotely", "online", "outside", "clients from", "take clients", "far away", "distance", "india", "indian", "other state", "another state", "other city", "abroad", "overseas", "another country", "other country", "international", "work from"],
      text: "Yes. Clients anywhere in India and abroad are welcome. Remote work is available, including firmware development and other work that does not need us on site.",
      email: true },
    { id: "human", weight: 3, label: "Talk to a person",
      words: ["human", "person", "someone", "talk", "call", "phone", "whatsapp", "meet", "speak", "real", "talking to", "who will"],
      text: "This helper only has set answers. To reach a person, email us and we will reply.",
      email: true }
  ];

  var FALLBACK = "I don't have a set answer for that. Please email us and we will reply.";

  function norm(s) { return (" " + String(s || "").toLowerCase().replace(/\s+/g, " ") + " "); }

  /* Returns the best topic for a question, or null. Pure, so it can be tested. */
  function match(q) {
    var t = norm(q), best = null, bestScore = 0;
    if (/^\s*(hi|hello|hey|hai|good (morning|afternoon|evening))\b/.test(t)) return { id: "hello" };
    if (/\b(thanks|thank you|thx|ok thanks)\b/.test(t)) return { id: "thanks" };
    for (var i = 0; i < TOPICS.length; i++) {
      var score = 0, w = TOPICS[i].words;
      for (var j = 0; j < w.length; j++) {
        var k = w[j];
        var hit = k.length <= 4 && /^[a-z]+$/.test(k) ? new RegExp("[^a-z]" + k + "[^a-z]").test(t) : t.indexOf(k) !== -1;
        if (hit) score += (k.length > 6 ? 2 : 1) * (TOPICS[i].weight || 1);
      }
      if (score > bestScore) { bestScore = score; best = TOPICS[i]; }
    }
    return best;
  }

  if (typeof window === "undefined" || typeof document === "undefined") {
    if (typeof module !== "undefined") module.exports = { match: match, TOPICS: TOPICS };
    return;
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }

  function mailto(question) {
    var body = question ? "Hello,\n\nI asked your website helper: " + question + "\n\n" : "Hello,\n\n";
    return "mailto:" + EMAIL + "?subject=" + encodeURIComponent("Website enquiry") + "&body=" + encodeURIComponent(body);
  }

  var root, panel, log, form, input, launcher, opened = false, greeted = false;

  function say(who, text, extras) {
    var m = el("div", "jrb-msg jrb-" + who);
    m.appendChild(el("p", null, text));
    if (extras && extras.length) {
      var row = el("div", "jrb-links");
      extras.forEach(function (x) {
        var a = el("a", "jrb-link", x[0]);
        a.href = x[1];
        if (x[1].charAt(0) === "#") a.addEventListener("click", function () { if (window.matchMedia("(max-width: 640px)").matches) close(); });
        row.appendChild(a);
      });
      m.appendChild(row);
    }
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
  }

  function answer(q) {
    var t = match(q);
    if (t && t.id === "hello") return say("bot", "Hello. Ask about what we build, small projects, pricing or how to start.");
    if (t && t.id === "thanks") return say("bot", "You're welcome. You can reach us any time at " + EMAIL + ".");
    if (!t) return say("bot", FALLBACK, [["Email " + EMAIL, mailto(q)]]);
    var links = (t.links || []).slice();
    if (t.email) links.push(["Email " + EMAIL, mailto(q)]);
    say("bot", t.text, links);
  }

  function ask(q) {
    q = String(q || "").trim().slice(0, 300);
    if (!q) return;
    say("you", q);
    setTimeout(function () { answer(q); }, 250);
  }

  function greet() {
    if (greeted) return;
    greeted = true;
    say("bot", "Hi, I'm the Jezil Robotics site helper. I have set answers about our work. For anything else, I'll point you to email.");
    var chips = el("div", "jrb-chips");
    chips.setAttribute("role", "group");
    chips.setAttribute("aria-label", "Suggested questions");
    ["build", "small", "start", "price", "college", "human"].forEach(function (id) {
      var t = TOPICS.filter(function (x) { return x.id === id; })[0];
      var b = el("button", "jrb-chip", t.label);
      b.type = "button";
      b.addEventListener("click", function () { ask(t.label); });
      chips.appendChild(b);
    });
    log.appendChild(chips);
  }

  function open() {
    if (opened) return;
    opened = true;
    root.classList.add("jrb-open");
    panel.hidden = false;
    launcher.setAttribute("aria-expanded", "true");
    greet();
    setTimeout(function () { input.focus(); }, 50);
  }

  function close() {
    if (!opened) return;
    opened = false;
    root.classList.remove("jrb-open");
    panel.hidden = true;
    launcher.setAttribute("aria-expanded", "false");
    launcher.focus();
  }

  function build() {
    root = el("div", "jrb");
    root.id = "jrb";

    launcher = el("button", "jrb-launcher");
    launcher.type = "button";
    launcher.setAttribute("aria-controls", "jrb-panel");
    launcher.setAttribute("aria-expanded", "false");
    launcher.setAttribute("aria-label", "Open the site helper");
    launcher.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8M8 13h5"/></svg><span class="jrb-ltext">Questions?</span>';
    launcher.addEventListener("click", function () { opened ? close() : open(); });

    panel = el("div", "jrb-panel");
    panel.id = "jrb-panel";
    panel.hidden = true;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-labelledby", "jrb-title");

    var head = el("div", "jrb-head");
    var title = el("div", "jrb-titles");
    var h = el("h2", "jrb-title", "Site helper");
    h.id = "jrb-title";
    title.appendChild(h);
    title.appendChild(el("p", "jrb-subtitle", "Set answers, not a live person"));
    var x = el("button", "jrb-close");
    x.type = "button";
    x.setAttribute("aria-label", "Close the site helper");
    x.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    x.addEventListener("click", close);
    head.appendChild(title);
    head.appendChild(x);

    log = el("div", "jrb-log");
    log.setAttribute("role", "log");
    log.setAttribute("aria-live", "polite");
    log.setAttribute("tabindex", "0");
    log.setAttribute("aria-label", "Conversation");

    form = el("form", "jrb-form");
    var lab = el("label", "jrb-sr", "Type a question");
    lab.setAttribute("for", "jrb-input");
    input = el("input", "jrb-input");
    input.id = "jrb-input";
    input.type = "text";
    input.maxLength = 300;
    input.autocomplete = "off";
    input.placeholder = "Ask a question";
    var send = el("button", "jrb-send");
    send.type = "submit";
    send.setAttribute("aria-label", "Send");
    send.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 12h14M13 6l6 6-6 6"/></svg>';
    form.appendChild(lab);
    form.appendChild(input);
    form.appendChild(send);
    form.addEventListener("submit", function (e) { e.preventDefault(); var q = input.value; input.value = ""; ask(q); });

    var foot = el("p", "jrb-foot");
    foot.appendChild(document.createTextNode("Nothing you type here is saved or sent. "));
    var a = el("a", null, "Email us");
    a.href = mailto("");
    foot.appendChild(a);

    panel.appendChild(head);
    panel.appendChild(log);
    panel.appendChild(form);
    panel.appendChild(foot);

    root.appendChild(panel);
    root.appendChild(launcher);
    document.body.appendChild(root);
    document.body.classList.add("jrb-has");

    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && opened) close(); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
