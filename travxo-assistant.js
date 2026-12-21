/* ============================================================
   TRAVXO ASSISTANT  v2.0
   Drop-in assistant for travxo.com. No backend required.

   Rewritten for the current positioning: WhatsApp assistants and
   paperwork automation for accounting firms, trucking companies
   and property managers across Toronto and the GTA.

   INSTALL
     1. Put this file in the site root (next to index.html).
     2. Add before </body>:
          <script src="/travxo-assistant.js" defer></script>
     3. Set ACCESS_KEY below to the Web3Forms key already in
        your contact form's hidden access_key field.

   Leads arrive in the same inbox as the contact form, using the
   same field names (name, business, contact, industry, message).
   ============================================================ */
(function () {
  'use strict';

  /* ------------------------------------------------------------
     CONFIG
     ------------------------------------------------------------ */
  var CFG = {
    ACCESS_KEY: 'PASTE_YOUR_WEB3FORMS_ACCESS_KEY_HERE',
    SUBJECT: 'New lead from the Travxo site assistant',
    BRAND: '#ec3013',
    INK: '#201e1d',
    NAME: 'Travxo',
    PHONE: '+14375998527',
    PHONE_DISPLAY: '437 599 8527',
    EMAIL: 'info@travxo.com',
    OPEN_DELAY_MS: 0,            // e.g. 10000 to auto-open after 10s; 0 = never

    GREETING: "Hi — I'm the Travxo assistant. I can explain what we set up, " +
              "what it costs, and book your free workflow audit. Which sounds like you?",

    /* Prices are NOT published on travxo.com. Confirm these before going live. */
    PRICES: [
      ['Accounting &amp; tax client assistant', '$2,500', '$400/mo'],
      ['Trucking back-office automation',       '$3,500', '$500/mo'],
      ['Property management tenant assistant',  '$2,500', '$400/mo'],
      ['Document automation (added on)',        '$1,200', '$200/mo'],
      ['Extra language',                        'included', '—']
    ],
    PRICE_NOTE: 'All prices CAD. No lock-in \u2014 30 days\u2019 notice. ' +
                'The workflow audit is free whether you work with us or not.'
  };

  /* ------------------------------------------------------------
     INDUSTRIES — copy mirrors the website
     ------------------------------------------------------------ */
  var INDUSTRIES = {
    'Accounting or tax': {
      key: 'Accounting or tax firm',
      blurb: "For practices serving clients who'd rather message than email. Your assistant:",
      bullets: [
        'Answers client questions on WhatsApp and your website',
        'Sends document checklists \u2014 T4s, T5s, receipts \u2014 and chases until they arrive',
        'Books appointments and sends "your return is filed" updates',
        'Hands anything needing tax advice to your team, with an English summary'
      ],
      payoff: 'Less phone and WhatsApp load before tax season.',
      probe: 'Roughly how many clients does your practice handle in a season?',
      chips: ['Under 100', '100\u2013500', '500+', 'Not sure']
    },
    'Trucking': {
      key: 'Trucking company',
      blurb: 'Built for fleets of roughly 10 to 30 trucks. Your setup:',
      bullets: [
        'Drivers send delivery papers by WhatsApp photo \u2014 a draft invoice is ready the same day',
        'Broker rate confirmations become load records, no retyping',
        'Fuel receipts sorted by province, state and quarter for IFTA',
        'Licence, medical and permit reminders in Punjabi, Hindi or English'
      ],
      payoff: 'Invoices out faster, so you get paid faster.',
      probe: 'How many trucks are you running?',
      chips: ['Under 10', '10\u201330', 'More than 30', 'Not sure']
    },
    'Property management': {
      key: 'Property management',
      blurb: 'For firms managing rental homes, condos and multi-unit buildings. Your assistant:',
      bullets: [
        'Tenants report repairs on WhatsApp with photos, unit and access times',
        'Emergencies \u2014 floods, fire, no heat \u2014 go straight to your on-call person',
        'Answers everyday tenant questions and sends friendly reminders',
        'Sends status updates so tenants stop calling the office'
      ],
      payoff: 'Complete tickets, fewer calls to the office.',
      probe: 'How many units are you managing?',
      chips: ['Under 50', '50\u2013200', '200+', 'Not sure']
    },
    'Something else': {
      key: 'Other',
      blurb: 'We focus on three industries, but the same machinery travels. In short:',
      bullets: [
        'A WhatsApp and website assistant that answers in your clients\u2019 language',
        'Photos and PDFs read and turned into records, invoices or tickets',
        'Missing documents chased and expiry dates flagged automatically',
        'Connected to the tools you already use, then monitored monthly'
      ],
      payoff: 'If your week disappears into messages and paperwork, it is probably a fit.',
      probe: 'What kind of business is it?',
      input: 'e.g. law firm, clinic, wholesaler'
    }
  };

  /* ------------------------------------------------------------
     TOPICS — the assistant answers these without a human
     ------------------------------------------------------------ */
  var TOPICS = {
    'What does it cost?': function () {
      return priceTable();
    },
    'How does it work?': function () {
      return 'Four steps, and we do the work:' + list([
        '<b>Workflow audit first.</b> We map where client messages and paperwork reach you today, and where the hours go. Free, and yours either way.',
        '<b>We build it in your voice.</b> Your assistant speaks your clients\u2019 languages and knows your services.',
        '<b>People stay in charge.</b> Anything needing professional advice, a legal notice or an emergency response goes straight to your team.',
        '<b>We stay on.</b> Monthly monitoring, updates and new automations as you grow.'
      ]) + 'No jargon, and no new software for your team to learn.';
    },
    'Which languages?': function () {
      return 'Your assistant answers in <b>English, Urdu, Punjabi, Hindi and Arabic</b> \u2014 whichever your clients actually use, switching mid-conversation if they do.' +
             '<br><br>It matters more than it sounds: a tenant or driver who can describe a problem properly in their own language gives you a usable ticket the first time.';
    },
    'What does it connect to?': function () {
      return 'We connect to what you already run \u2014 QuickBooks, your practice software, your dispatch sheet \u2014 rather than asking you to move.' +
             '<br><br>If you tell me what you use, I\u2019ll pass it on so the audit covers it specifically.';
    },
    'How long does it take?': function () {
      return 'A single assistant is usually live in <b>about a week</b>. Document automation that has to read your paperwork and reach into your accounting or dispatch system takes <b>two to three weeks</b>, because we test it against your real documents before it goes anywhere near a client.' +
             '<br><br>The free audit itself is a short call, and you get the findings whether or not you go ahead.';
    },
    'Is it really free?': function () {
      return 'The audit is genuinely free, with no obligation. You get a map of where your client messages and paperwork go today and which parts can run on their own \u2014 useful even if you take it and do it yourself.' +
             '<br><br>We only charge once you decide to have something built.';
    }
  };

  var MENU = ['What does it cost?', 'How does it work?', 'Which languages?',
              'What does it connect to?', 'How long does it take?', 'Is it really free?'];

  /* ------------------------------------------------------------
     STATE
     ------------------------------------------------------------ */
  var A = {}, opened = false, booking = 0, sent = false;

  /* ------------------------------------------------------------
     STYLES
     ------------------------------------------------------------ */
  var css = [
    '.tvx-btn{position:fixed;right:20px;bottom:20px;z-index:2147483000;display:flex;align-items:center;gap:10px;',
    'background:' + CFG.INK + ';color:#fff;border:0;border-radius:999px;padding:14px 20px;cursor:pointer;',
    'font:700 15px/1 Inter,system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.28)}',
    '.tvx-btn:hover{background:' + CFG.BRAND + '}',
    '.tvx-btn i{width:9px;height:9px;border-radius:50%;background:' + CFG.BRAND + ';display:block}',
    '.tvx-btn:hover i{background:#fff}',
    '.tvx-panel{position:fixed;right:20px;bottom:20px;z-index:2147483001;width:384px;max-width:calc(100vw - 32px);',
    'height:600px;max-height:calc(100vh - 40px);background:#fff;border-radius:14px;overflow:hidden;display:none;',
    'flex-direction:column;box-shadow:0 18px 60px rgba(0,0,0,.34);font:400 15px/1.55 Inter,system-ui,sans-serif;color:' + CFG.INK + '}',
    '.tvx-panel.on{display:flex}',
    '.tvx-head{background:' + CFG.INK + ';color:#fff;padding:15px 18px;display:flex;align-items:center;gap:11px;flex-shrink:0}',
    '.tvx-head .sq{width:22px;height:22px;background:#fff;display:flex;align-items:center;justify-content:center;flex-shrink:0}',
    '.tvx-head .sq i{width:9px;height:9px;background:' + CFG.BRAND + ';display:block}',
    '.tvx-head b{font-size:15px;font-weight:900;letter-spacing:2px}',
    '.tvx-head small{display:block;font-size:11.5px;color:#a6a6a6;font-weight:400;letter-spacing:0}',
    '.tvx-tel{color:#fff;text-decoration:none;border-bottom:1px solid ' + CFG.BRAND + '}',
    '.tvx-tel:hover{color:' + CFG.BRAND + '}',
    '.tvx-x{margin-left:auto;background:0;border:0;color:#9a9a9a;font-size:24px;line-height:1;cursor:pointer;padding:4px 6px}',
    '.tvx-x:hover{color:#fff}',
    '.tvx-log{flex:1;overflow-y:auto;padding:18px;display:flex;flex-direction:column;gap:12px;background:#f3f2f2}',
    '.tvx-m{max-width:88%;padding:11px 14px;border-radius:13px;font-size:14.5px}',
    '.tvx-bot{background:#fff;border:1px solid #e2dfda;border-bottom-left-radius:4px;align-self:flex-start}',
    '.tvx-me{background:' + CFG.INK + ';color:#fff;border-bottom-right-radius:4px;align-self:flex-end}',
    '.tvx-m a{color:' + CFG.BRAND + ';font-weight:700}',
    '.tvx-m ul{margin:8px 0 6px;padding-left:18px}.tvx-m li{margin-bottom:5px}',
    '.tvx-pay{display:block;margin-top:9px;font-weight:800;color:' + CFG.BRAND + '}',
    '.tvx-foot{padding:13px;border-top:1px solid #e2dfda;background:#fff;flex-shrink:0;max-height:210px;overflow-y:auto}',
    '.tvx-chips{display:flex;flex-wrap:wrap;gap:7px}',
    '.tvx-chip{background:#fff;border:2px solid #dcd9d4;border-radius:999px;padding:9px 15px;cursor:pointer;',
    'font:700 13.5px Inter,system-ui,sans-serif;color:' + CFG.INK + ';min-height:40px;text-align:left}',
    '.tvx-chip:hover{border-color:' + CFG.BRAND + ';color:' + CFG.BRAND + '}',
    '.tvx-chip.go{background:' + CFG.BRAND + ';border-color:' + CFG.BRAND + ';color:#fff}',
    '.tvx-chip.go:hover{background:#b3210a;border-color:#b3210a;color:#fff}',
    '.tvx-row{display:flex;gap:8px}',
    '.tvx-in{flex:1;min-width:0;border:2px solid #dcd9d4;border-radius:9px;padding:11px 13px;font:400 15px Inter,system-ui,sans-serif}',
    '.tvx-in:focus{outline:0;border-color:' + CFG.BRAND + '}',
    '.tvx-go{background:' + CFG.BRAND + ';color:#fff;border:0;border-radius:9px;padding:11px 19px;cursor:pointer;',
    'font:800 14px Inter,system-ui,sans-serif;min-height:44px}',
    '.tvx-note{font-size:11.5px;color:#8a857e;text-align:center;padding:9px 13px 0}',
    '.tvx-tbl{width:100%;border-collapse:collapse;margin:6px 0 2px;font-size:13px}',
    '.tvx-tbl th{text-align:left;padding:5px 6px;border-bottom:2px solid ' + CFG.INK + ';font-weight:800;font-size:11.5px}',
    '.tvx-tbl td{padding:5px 6px;border-bottom:1px solid #eae7e2}',
    '.tvx-tbl td:nth-child(2),.tvx-tbl td:nth-child(3){font-weight:700;white-space:nowrap}',
    '.tvx-fine{display:block;font-size:11px;color:#8a857e;margin-top:7px;line-height:1.45}',
    '.tvx-dots{display:flex;gap:4px;padding:13px 14px;align-self:flex-start;background:#fff;border:1px solid #e2dfda;border-radius:13px}',
    '.tvx-dots span{width:6px;height:6px;border-radius:50%;background:#b9b5ae;animation:tvxb 1.2s infinite}',
    '.tvx-dots span:nth-child(2){animation-delay:.18s}.tvx-dots span:nth-child(3){animation-delay:.36s}',
    '@keyframes tvxb{0%,60%,100%{opacity:.35}30%{opacity:1}}',
    '@media(prefers-reduced-motion:reduce){.tvx-dots span{animation:none;opacity:.6}}',
    '@media(max-width:480px){.tvx-panel{right:8px;left:8px;bottom:8px;width:auto;height:calc(100vh - 16px)}',
    '.tvx-btn{right:12px;bottom:12px}}'
  ].join('');

  /* ------------------------------------------------------------
     BUILD
     ------------------------------------------------------------ */
  function el(t, c, h) {
    var n = document.createElement(t);
    if (c) { n.className = c; }
    if (h != null) { n.innerHTML = h; }
    return n;
  }

  var style = el('style'); style.textContent = css; document.head.appendChild(style);

  var launcher = el('button', 'tvx-btn');
  launcher.type = 'button';
  launcher.setAttribute('aria-label', 'Open the Travxo assistant');
  launcher.innerHTML = '<i></i>Free workflow audit';

  var panel = el('div', 'tvx-panel');
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Travxo assistant');
  panel.innerHTML =
    '<div class="tvx-head"><div class="sq"><i></i></div>' +
    '<div><b>' + CFG.NAME.toUpperCase() + '</b><small>Replies instantly &middot; ' +
    '<a class="tvx-tel" href="tel:' + CFG.PHONE + '">' + CFG.PHONE_DISPLAY + '</a></small></div>' +
    '<button class="tvx-x" type="button" aria-label="Close the assistant">&times;</button></div>' +
    '<div class="tvx-log" role="log" aria-live="polite"></div>' +
    '<div class="tvx-foot"></div>';

  document.body.appendChild(launcher);
  document.body.appendChild(panel);

  var log  = panel.querySelector('.tvx-log');
  var foot = panel.querySelector('.tvx-foot');

  /* ------------------------------------------------------------
     HELPERS
     ------------------------------------------------------------ */
  function say(html, who) {
    log.appendChild(el('div', 'tvx-m ' + (who === 'me' ? 'tvx-me' : 'tvx-bot'), html));
    log.scrollTop = log.scrollHeight;
  }

  function thinking(on) {
    var d = log.querySelector('.tvx-dots');
    if (on && !d) {
      log.appendChild(el('div', 'tvx-dots', '<span></span><span></span><span></span>'));
      log.scrollTop = log.scrollHeight;
    } else if (!on && d) { d.remove(); }
  }

  function list(items) {
    return '<ul>' + items.map(function (i) { return '<li>' + i + '</li>'; }).join('') + '</ul>';
  }

  function tel() {
    return '<a href="tel:' + CFG.PHONE + '">' + CFG.PHONE_DISPLAY + '</a>';
  }

  function priceTable() {
    var rows = CFG.PRICES.map(function (r) {
      return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>';
    }).join('');
    return '<table class="tvx-tbl"><tr><th>What we set up</th><th>Build</th><th>Monthly</th></tr>' +
           rows + '</table><span class="tvx-fine">' + CFG.PRICE_NOTE + '</span>';
  }

  function clearFoot() { foot.innerHTML = ''; }

  function chips(options, handler, primaryFirst) {
    clearFoot();
    var wrap = el('div', 'tvx-chips');
    options.forEach(function (label, i) {
      var b = el('button', 'tvx-chip' + (primaryFirst && i === 0 ? ' go' : ''), label);
      b.type = 'button';
      b.onclick = function () { handler(label); };
      wrap.appendChild(b);
    });
    foot.appendChild(wrap);
  }

  function ask(placeholder, handler) {
    clearFoot();
    var row = el('div', 'tvx-row');
    var inp = el('input', 'tvx-in');
    inp.type = 'text';
    inp.placeholder = placeholder;
    inp.setAttribute('aria-label', placeholder);
    var go = el('button', 'tvx-go', 'Send');
    go.type = 'button';
    go.onclick = function () {
      var v = inp.value.trim();
      if (v) { say(v, 'me'); clearFoot(); handler(v); }
    };
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { go.click(); } });
    row.appendChild(inp); row.appendChild(go);
    foot.appendChild(row);
    foot.appendChild(el('div', 'tvx-note', 'We only use this to arrange your audit.'));
    inp.focus();
  }

  function bot(html, then) {
    thinking(true);
    setTimeout(function () { thinking(false); say(html, 'bot'); if (then) { then(); } }, 520);
  }

  /* ------------------------------------------------------------
     FLOW
     ------------------------------------------------------------ */
  function start() {
    bot(CFG.GREETING, function () {
      chips(Object.keys(INDUSTRIES), pickIndustry);
    });
  }

  function pickIndustry(label) {
    say(label, 'me');
    var ind = INDUSTRIES[label];
    A.industry = ind.key;
    A.industryLabel = label;

    bot(ind.blurb + list(ind.bullets) + '<span class="tvx-pay">' + ind.payoff + '</span>', function () {
      bot(ind.probe, function () {
        if (ind.input) { ask(ind.input, function (v) { A.size = v; menu(true); }); }
        else { chips(ind.chips, function (v) { say(v, 'me'); A.size = v; menu(true); }); }
      });
    });
  }

  function menu(first) {
    var intro = first
      ? 'Thanks \u2014 that helps. Anything you want to know before we book the audit?'
      : 'Anything else?';
    bot(intro, function () {
      chips(['Book my free audit'].concat(MENU).concat(['Just give me the number']), route, true);
    });
  }

  function route(label) {
    say(label, 'me');
    clearFoot();

    if (label === 'Book my free audit') { return book(); }

    if (label === 'Just give me the number') {
      return bot('Of course \u2014 ' + tel() + '. Call or text any time, or email ' +
                 '<a href="mailto:' + CFG.EMAIL + '">' + CFG.EMAIL + '</a>.', function () {
        chips(['Book my free audit', 'Ask something else'], function (v) {
          say(v, 'me'); clearFoot();
          if (v === 'Book my free audit') { book(); } else { menu(); }
        }, true);
      });
    }

    var answer = TOPICS[label];
    bot(answer ? answer() : 'Good question \u2014 let me get that to Sheheryar. Shall I book the audit?', function () {
      menu();
    });
  }

  /* ------------------------------------------------------------
     BOOKING
     ------------------------------------------------------------ */
  function book() {
    booking = 1;
    bot("Good \u2014 it's a short call and the findings are yours either way. What's your name?", function () {
      ask('Your name', function (v) {
        A.name = v;
        bot('And the business name?', function () {
          ask('Business name', function (v2) {
            A.business = v2;
            bot('Best number or email to reach you on?', function () {
              ask('Phone or email', function (v3) { A.contact = v3; submit(); });
            });
          });
        });
      });
    });
  }

  function mailtoHandoff() {
    var body = 'Workflow audit request\n\n' +
      'Name: ' + (A.name || '') + '\n' +
      'Business: ' + (A.business || '') + '\n' +
      'Contact: ' + (A.contact || '') + '\n' +
      'Industry: ' + (A.industry || '') + '\n' +
      'Size: ' + (A.size || 'not given');
    var href = 'mailto:' + CFG.EMAIL +
      '?subject=' + encodeURIComponent('Workflow audit request \u2014 ' + (A.business || A.name || '')) +
      '&body=' + encodeURIComponent(body);
    thinking(false);
    say('One last step, ' + (A.name || 'there') + '. Tap below to send your details \u2014 ' +
        'it opens your email app with everything already filled in.' +
        '<br><br>Or just call or text ' + tel() + '.', 'bot');
    clearFoot();
    var wrap = el('div', 'tvx-chips');
    var a = document.createElement('a');
    a.className = 'tvx-chip go';
    a.href = href;
    a.style.textDecoration = 'none';
    a.innerHTML = 'Send my request \u2192';
    wrap.appendChild(a);
    foot.appendChild(wrap);
  }

  function submit() {
    if (sent) { return; }
    sent = true;
    thinking(true);

    // No Web3Forms key configured yet: hand off to email, as the page form does.
    if (!CFG.ACCESS_KEY || CFG.ACCESS_KEY.indexOf('PASTE_YOUR') !== -1) {
      return setTimeout(mailtoHandoff, 450);
    }

    var body = {
      access_key: CFG.ACCESS_KEY,
      subject: CFG.SUBJECT,
      from_name: 'Travxo site assistant',
      name: A.name || '',
      business: A.business || '',
      contact: A.contact || '',
      industry: A.industry || '',
      message:
        'Lead captured by the site assistant.\n\n' +
        'Name: ' + (A.name || '') + '\n' +
        'Business: ' + (A.business || '') + '\n' +
        'Contact: ' + (A.contact || '') + '\n' +
        'Industry: ' + (A.industry || '') + '\n' +
        'Size: ' + (A.size || 'not given')
    };

    fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body)
    })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        thinking(false);
        if (d && d.success) {
          say('Thanks ' + (A.name || 'there') + " \u2014 that's in. Sheheryar will be in touch " +
              'shortly to arrange your free workflow audit. Nothing to pay, and no obligation.' +
              '<br><br>If it\u2019s urgent, call or text ' + tel() + '.', 'bot');
          clearFoot();
        } else { failed(); }
      })
      .catch(failed);
  }

  function failed() {
    sent = false;
    thinking(false);
    say('Something went wrong sending that \u2014 sorry. Call or text ' + tel() +
        ', or email <a href="mailto:' + CFG.EMAIL + '">' + CFG.EMAIL +
        '</a>, and it\u2019ll be picked up straight away.', 'bot');
    clearFoot();
  }

  /* ------------------------------------------------------------
     OPEN / CLOSE
     ------------------------------------------------------------ */
  function open() {
    panel.classList.add('on');
    launcher.style.display = 'none';
    if (!opened) { opened = true; start(); }
  }
  function close() {
    panel.classList.remove('on');
    launcher.style.display = '';
    launcher.focus();
  }

  launcher.onclick = open;
  panel.querySelector('.tvx-x').onclick = close;
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && panel.classList.contains('on')) { close(); }
  });

  if (CFG.OPEN_DELAY_MS > 0) {
    setTimeout(function () { if (!opened) { open(); } }, CFG.OPEN_DELAY_MS);
  }
})();
