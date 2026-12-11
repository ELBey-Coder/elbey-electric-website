// ELBEY Electric LLC — rule-based chat widget (no external AI, self-contained)
(function () {
  var PHONE_DISPLAY = '(443) 295-3247';
  var PHONE_LINK = 'tel:+14432953247';
  var EMAIL = 'elbeyelectricllc@gmail.com';

  var SERVICES_TEXT =
    'Here are the services ELBEY Electric offers:\n' +
    '• Panel Upgrades\n' +
    '• Generators & Transfer Switches\n' +
    '• EV Charger Installation\n' +
    '• Troubleshooting & Repair\n' +
    '• Lighting Installation\n' +
    '• Ceiling Fans\n' +
    '• Outlets & Switches\n' +
    '• Smoke & CO Detectors\n' +
    '• Service Calls\n\n' +
    'Residential and light commercial work. Don\'t see your project listed? Call ' + PHONE_DISPLAY + ' and ask.';

  var AREA_TEXT =
    'ELBEY Electric is based in Indian Head, MD 20640 and serves all of Maryland — including Charles County, Prince George\'s County, and Montgomery County — plus Washington DC and Virginia.\n\n' +
    'Not sure if we cover your area? Call ' + PHONE_DISPLAY + ' — if we can get to you, we will.';

  var QUOTE_TEXT =
    'Quotes are by phone or email only — I can\'t give pricing here. ' +
    'Call ' + PHONE_DISPLAY + ' any time (we\'re open 24/7), email ' + EMAIL + ', ' +
    'or use the contact form on this page and we\'ll get back to you with a quote.';

  var EMERGENCY_TEXT =
    'If this is an electrical emergency — sparks, burning smell, smoke, or a total power loss — please call ' +
    PHONE_DISPLAY + ' right now. ELBEY Electric answers 24 hours a day, 7 days a week, emergencies included.\n\n' +
    'If anyone is in immediate danger, call 911 first.';

  var HOURS_TEXT =
    'We\'re open 24 hours a day, 7 days a week — including nights, weekends, and holidays. ' +
    'Call ' + PHONE_DISPLAY + ' any time.';

  var CONTACT_TEXT =
    'You can reach ELBEY Electric LLC a few ways:\n' +
    '• Phone: ' + PHONE_DISPLAY + ' (open 24/7)\n' +
    '• Email: ' + EMAIL + '\n' +
    '• The contact form on this page — send a request and we\'ll get back to you.\n\n' +
    'We\'re owner-operated, so when you call, you get the owner — Lamont Butler — the same person who does the work.';

  var FALLBACK_TEXT =
    'I can help with our services, service area, hours, and how to reach us. For anything else, the fastest way to get an answer is to call ' +
    PHONE_DISPLAY + ' (open 24/7) or use the contact form on this page.';

  // ----- Build the widget DOM -----
  var toggle = document.createElement('button');
  toggle.className = 'elbey-chat-toggle';
  toggle.type = 'button';
  toggle.setAttribute('aria-label', 'Chat with ELBEY Electric');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.innerHTML = '<span class="chat-toggle-icon" aria-hidden="true">&#128172;</span><span>Chat with us</span>';

  var win = document.createElement('div');
  win.className = 'elbey-chat-window';
  win.setAttribute('role', 'dialog');
  win.setAttribute('aria-label', 'ELBEY Electric chat');
  win.innerHTML =
    '<div class="elbey-chat-header">' +
      '<span class="chat-avatar" aria-hidden="true">&#9889;</span>' +
      '<span><span class="chat-title">ELBEY Electric LLC</span><br>' +
      '<span class="chat-subtitle">Open 24/7 &middot; Indian Head, MD</span></span>' +
      '<button class="elbey-chat-close" type="button" aria-label="Close chat">&times;</button>' +
    '</div>' +
    '<div class="elbey-chat-messages" aria-live="polite"></div>' +
    '<div class="elbey-chat-quick"></div>' +
    '<form class="elbey-chat-input-row">' +
      '<input class="elbey-chat-input" type="text" placeholder="Type your question..." aria-label="Type your question" autocomplete="off">' +
      '<button class="elbey-chat-send" type="submit">Send</button>' +
    '</form>';

  document.body.appendChild(toggle);
  document.body.appendChild(win);

  var messagesEl = win.querySelector('.elbey-chat-messages');
  var quickEl = win.querySelector('.elbey-chat-quick');
  var formEl = win.querySelector('.elbey-chat-input-row');
  var inputEl = win.querySelector('.elbey-chat-input');
  var closeBtn = win.querySelector('.elbey-chat-close');
  var greeted = false;

  function addMessage(text, who) {
    var div = document.createElement('div');
    div.className = 'chat-msg ' + who;
    if (who === 'bot') {
      // Linkify the phone number and email in our own canned replies
      var parts = text.split(new RegExp('(' + PHONE_DISPLAY.replace(/[()]/g, '\\$&') + '|' + EMAIL.replace(/\./g, '\\.') + ')', 'g'));
      parts.forEach(function (part) {
        if (part === PHONE_DISPLAY) {
          var a = document.createElement('a');
          a.href = PHONE_LINK;
          a.textContent = part;
          div.appendChild(a);
        } else if (part === EMAIL) {
          var m = document.createElement('a');
          m.href = 'mailto:' + EMAIL;
          m.textContent = part;
          div.appendChild(m);
        } else {
          div.appendChild(document.createTextNode(part));
        }
      });
    } else {
      div.textContent = text;
    }
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return div;
  }

  function botReply(text) {
    // Small delay so it feels like a reply, not a page load
    setTimeout(function () { addMessage(text, 'bot'); }, 250);
  }

  var QUICK = [
    { label: 'Services', reply: SERVICES_TEXT },
    { label: 'Service area', reply: AREA_TEXT },
    { label: 'Get a quote', reply: QUOTE_TEXT },
    { label: 'Emergency help', reply: EMERGENCY_TEXT },
    { label: 'Hours', reply: HOURS_TEXT }
  ];

  QUICK.forEach(function (q) {
    var chip = document.createElement('button');
    chip.className = 'chat-chip';
    chip.type = 'button';
    chip.textContent = q.label;
    chip.addEventListener('click', function () {
      addMessage(q.label, 'user');
      botReply(q.reply);
    });
    quickEl.appendChild(chip);
  });

  function answer(raw) {
    var t = ' ' + raw.toLowerCase() + ' ';

    // Pricing / quotes — never discuss pricing; phone or email only
    if (/\b(price|pricing|prices|priced|cost|costs|quote|estimate|estimates|charge|charges|fee|fees|rate|rates|how much|ballpark)\b/.test(t)) {
      return QUOTE_TEXT;
    }
    // Emergency
    if (/\b(emergency|sparks|sparking|burning|smoke|no power|power outage|outage|shocked|shock|fire)\b/.test(t)) {
      return EMERGENCY_TEXT;
    }
    // Hours
    if (/\b(hours|open|when|24\/7|weekend|holiday|available|availability)\b/.test(t) && !/\b(service|services)\b/.test(t)) {
      return HOURS_TEXT;
    }
    // Service area
    if (/\b(area|serve|serving|service area|location|located|where|come to|travel|maryland|virginia|dc|d\.c\.|washington|charles|prince george|montgomery|waldorf|la plata|indian head|bryans road|marbury|port tobacco)\b/.test(t)) {
      return AREA_TEXT;
    }
    // Specific services
    if (/\b(panel|breaker|service upgrade)\b/.test(t)) {
      return 'Yes — panel upgrades are one of our main services: breaker panel replacements and service upgrades for older homes, added capacity, and code compliance.\n\n' + QUOTE_TEXT;
    }
    if (/\b(generator|transfer switch)\b/.test(t)) {
      return 'Yes — we install generator hookups and transfer switches so your home stays powered when the grid goes down.\n\n' + QUOTE_TEXT;
    }
    if (/\b(ev|charger|charging|tesla|vehicle)\b/.test(t)) {
      return 'Yes — we install home EV charging stations, with the right circuit and capacity for your vehicle.\n\n' + QUOTE_TEXT;
    }
    if (/\b(light|lighting|recessed|fixture)\b/.test(t)) {
      return 'Yes — we do lighting installation: recessed lighting, fixtures, ceiling lights, and lighting upgrades for every room, inside and out.\n\n' + QUOTE_TEXT;
    }
    if (/\b(ceiling fan|fan)\b/.test(t)) {
      return 'Yes — we install and replace ceiling fans, including proper bracing and switch control.\n\n' + QUOTE_TEXT;
    }
    if (/\b(outlet|switch|gfci|dimmer|receptacle)\b/.test(t)) {
      return 'Yes — we install new outlets, GFCI protection, dimmers, and switch replacements, including bringing older wiring up to standard.\n\n' + QUOTE_TEXT;
    }
    if (/\b(smoke|carbon monoxide|co detector|detector|alarm)\b/.test(t)) {
      return 'Yes — we install and replace smoke and carbon monoxide detectors to keep your family protected.\n\n' + QUOTE_TEXT;
    }
    if (/\b(troubleshoot|repair|fix|dead outlet|tripping|flickering|not working|broken)\b/.test(t)) {
      return 'That sounds like our troubleshooting & repair work — dead outlets, tripping breakers, flickering lights, mystery power loss: we find the problem and fix it.\n\n' + QUOTE_TEXT;
    }
    // General services
    if (/\b(service|services|do you do|offer|install|work)\b/.test(t)) {
      return SERVICES_TEXT;
    }
    // Contact / booking
    if (/\b(contact|phone|number|email|call|book|appointment|schedule|reach)\b/.test(t)) {
      return CONTACT_TEXT;
    }
    // Greetings / thanks
    if (/\b(hi|hello|hey|good morning|good afternoon|good evening)\b/.test(t)) {
      return 'Hello! Thanks for visiting ELBEY Electric LLC. Ask me about our services, service area, or hours — or tap one of the buttons below.';
    }
    if (/\b(thank|thanks)\b/.test(t)) {
      return 'You\'re welcome! If you need anything else, call us any time at ' + PHONE_DISPLAY + ' — we\'re open 24/7.';
    }
    return FALLBACK_TEXT;
  }

  formEl.addEventListener('submit', function (e) {
    e.preventDefault();
    var val = inputEl.value.trim();
    if (!val) return;
    addMessage(val, 'user');
    inputEl.value = '';
    botReply(answer(val));
  });

  function openChat() {
    win.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
    if (!greeted) {
      greeted = true;
      addMessage(
        'Hi! You\'ve reached ELBEY Electric LLC — owner-operated electrician based in Indian Head, MD, open 24 hours a day, 7 days a week.\n\n' +
        'I can answer quick questions about our services, service area, and hours. Tap a button below or type your question.',
        'bot'
      );
    }
    inputEl.focus();
  }

  function closeChat() {
    win.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.focus();
  }

  toggle.addEventListener('click', function () {
    if (win.classList.contains('open')) closeChat(); else openChat();
  });
  closeBtn.addEventListener('click', closeChat);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && win.classList.contains('open')) closeChat();
  });
})();
