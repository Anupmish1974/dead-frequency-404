(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const setText = (id, value) => { const el = $(id); if (el) el.textContent = value; };

  /* ---------- Safe storage (works even when storage is blocked) ---------- */
  const safeStorage = {
    get(key) { try { return window.localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { window.localStorage.setItem(key, value); return true; } catch { return false; } }
  };

  /* ---------- The missing path ---------- */
  let path = window.location.pathname || "/unknown";
  try { path = decodeURIComponent(path); } catch { /* keep raw path */ }
  if (path.length > 120) path = `${path.slice(0, 117)}…`;
  setText("missing-path", path);
  setText("ticket-from", path);

  /* ---------- Offline service worker + online/offline badge ---------- */
  if ("serviceWorker" in navigator && /^https?:$/.test(window.location.protocol)) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    });
  }
  const offlineIndicator = $("offline-indicator");
  const updateOnlineStatus = () => { if (offlineIndicator) offlineIndicator.hidden = navigator.onLine; };
  window.addEventListener("online", updateOnlineStatus);
  window.addEventListener("offline", updateOnlineStatus);
  updateOnlineStatus();

  /* ---------- Visit counter (1st / 2nd / 3rd visit surprises) ---------- */
  const visits = Number(safeStorage.get("station404_visits") || "0") + 1;
  safeStorage.set("station404_visits", String(visits));

  /* ---------- Translations (EN / HI / ES). Broadcasts are translated too. ---------- */
  const I18N = {
    en: {
      title: "404 — Signal Lost | Dead Frequency 404",
      skip: "Skip to main message",
      status: "HTTP 404 // SIGNAL NOT FOUND",
      languageLabel: "Language",
      audioOff: "Play static", audioOn: "Mute static", audioUnavailable: "Audio unavailable",
      topHome: "← Return Home",
      eyebrow: "BLACKWATER COASTAL RECEIVER · CH 04",
      heading: "This frequency went silent.",
      explainPre: "Nothing lives at",
      explainPost: "— the page was moved, deleted or mistyped. Nothing is wrong on your side. Head back to the harbour below, or tune the receiver and see what the night operator left behind.",
      suggestion: "SIGNAL TRACE DETECTED:",
      sugDefault: "Did you mean Safe Harbour (/)?",
      sugWeather: "Did you mean Harbour Weather Control (/)? The lunar relay is off air.",
      sugLog: "Did you mean the Main Maritime Archive (/)? The last ship entry is archived there.",
      sugAbout: "Did you mean Harbour Control Home (/)?",
      sugDeep: "Sector {path} is unmapped. Did you mean Safe Harbour (/)?",
      home: "Return to Safe Harbour (Home)",
      back: "← Previous Port",
      tuner: "MANUAL FREQUENCY RECEIVER",
      scopeLabel: "Animated radio signal waveform monitor",
      stepDown: "Decrease frequency by 0.2 MHz",
      stepUp: "Increase frequency by 0.2 MHz",
      sliderLabel: "Tune radio frequency between 38.0 and 44.0 MHz",
      sliderHelp: "Use the arrow keys to tune from 38 to 44 megahertz. Try 40.4 and 39.2, and keep sweeping — something else is hiding in the static.",
      knownFreqs: "Known frequencies",
      preset404: "40.4 MHz · Final Broadcast",
      preset392: "39.2 MHz · Lighthouse Log",
      preset428: "42.8 MHz · Hidden Signal",
      locked: "LOCKED", drifting: "DRIFTING",
      source: "SOURCE:", clarity: "CLARITY:",
      srcStatic: "UNINDEXED CARRIER STATIC",
      src404: "NIGHT OPERATOR · 23:59 UTC",
      src392: "BLACKWATER LIGHTHOUSE LOG · 1998",
      src428: "ENCRYPTED OVERRIDE CHANNEL · 42.8 MHz",
      b404First: "\"If anyone is still scanning 40.4 MHz... the harbour lights went out an hour ago. Someone just called {path} on the roll call. No answer. Do not follow broken links into the fog. Take the northern bearing back to Home while the beacon still holds.\"",
      b404Return: "\"Back on 40.4 MHz again (visit #{n}). The log still lists {path} as missing. The beacon is still lit — head back to Safe Harbour before the tide turns.\"",
      b392: "\"Sweep beam 04: last vessel sighted was MV Astral Horizon heading toward Safe Harbour (/). All outer channel markers beyond this point are phantom echoes.\"",
      b428: "\"SECRET CARRIER UNLOCKED: even in dead air, every lost traveller carries a return ticket. Redeem yours below and go home.\"",
      morse: "MORSE BEACON: ····− −−−−− ····− // type \"404\" on a keyboard or tune 42.8 MHz",
      morseOverride: "OVERRIDE ACCEPTED: SECRET FREQUENCY 42.8 MHz LOCKED — RETURN TICKET READY.",
      ticketKicker: "RETURN TICKET · Nº 404", ticketFrom: "FROM", ticketTo: "TO",
      ticketHarbour: "Safe Harbour (/)", ticketBtn: "Redeem ticket and go home",
      guestbook: "LOGBOOK OF THE LOST",
      hint: "Leave a signal note for the next traveller · Saved on this device only",
      notePlaceholder: "Leave a note for the next traveller...",
      noteLabel: "Your message for lost visitors",
      stamp: "Stamp Log", listLabel: "Recent lost visitor logs",
      saved: "Note saved on this device only.",
      saveFailed: "Storage is unavailable; your note could not be saved.",
      visitLogged: "VISIT #{n} LOGGED", visitSecret: "VISIT #{n} · SECRET CHANNEL OPEN",
      offline: "OFFLINE CACHE MODE"
    },
    hi: {
      title: "404 — सिग्नल खो गया | डेड फ़्रीक्वेंसी 404",
      skip: "मुख्य संदेश पर जाएँ",
      status: "HTTP 404 // सिग्नल नहीं मिला",
      languageLabel: "भाषा चुनें",
      audioOff: "स्टैटिक चलाएँ", audioOn: "स्टैटिक म्यूट करें", audioUnavailable: "ऑडियो उपलब्ध नहीं",
      topHome: "← होम लौटें",
      eyebrow: "ब्लैकवॉटर तटीय रिसीवर · चैनल 04",
      heading: "यह फ़्रीक्वेंसी अब शांत हो चुकी है।",
      explainPre: "इस पते पर कुछ भी नहीं मिला:",
      explainPost: "— पेज हटा दिया गया है, उसका पता बदल गया है, या लिंक में टाइपिंग की गलती है। इसमें आपकी कोई गलती नहीं है। नीचे दिए बटन से होम पर लौटें, या रिसीवर ट्यून करके देखें कि रात के ऑपरेटर ने क्या छोड़ा है।",
      suggestion: "सिग्नल का सुराग़:",
      sugDefault: "क्या आप सुरक्षित बंदरगाह (/) खोज रहे थे?",
      sugWeather: "क्या आप बंदरगाह का मौसम केंद्र (/) खोज रहे थे? चंद्र रिले बंद है।",
      sugLog: "क्या आप मुख्य समुद्री अभिलेखागार (/) खोज रहे थे? आख़िरी जहाज़ की प्रविष्टि वहीं दर्ज है।",
      sugAbout: "क्या आप हार्बर कंट्रोल होम (/) खोज रहे थे?",
      sugDeep: "सेक्टर {path} नक्शे में नहीं है। क्या आप सुरक्षित बंदरगाह (/) खोज रहे थे?",
      home: "सुरक्षित बंदरगाह (होम) लौटें",
      back: "← पिछला पेज",
      tuner: "मैनुअल फ़्रीक्वेंसी रिसीवर",
      scopeLabel: "रेडियो सिग्नल की लहर दिखाने वाला मॉनिटर",
      stepDown: "फ़्रीक्वेंसी 0.2 MHz घटाएँ",
      stepUp: "फ़्रीक्वेंसी 0.2 MHz बढ़ाएँ",
      sliderLabel: "रेडियो फ़्रीक्वेंसी 38.0 से 44.0 MHz के बीच ट्यून करें",
      sliderHelp: "38 से 44 मेगाहर्ट्ज़ तक ट्यून करने के लिए तीर वाली कुंजियाँ इस्तेमाल करें। 40.4 और 39.2 आज़माएँ, और खोजते रहें — स्टैटिक में कुछ और भी छिपा है।",
      knownFreqs: "पहचानी गई फ़्रीक्वेंसी",
      preset404: "40.4 MHz · आख़िरी प्रसारण",
      preset392: "39.2 MHz · लाइटहाउस लॉग",
      preset428: "42.8 MHz · छिपा सिग्नल",
      locked: "सिग्नल लॉक", drifting: "सिग्नल भटक रहा है",
      source: "स्रोत:", clarity: "स्पष्टता:",
      srcStatic: "अज्ञात कैरियर स्टैटिक",
      src404: "रात का ऑपरेटर · 23:59 UTC",
      src392: "ब्लैकवॉटर लाइटहाउस लॉग · 1998",
      src428: "गुप्त ओवरराइड चैनल · 42.8 MHz",
      b404First: "\"अगर कोई अब भी 40.4 MHz सुन रहा है... बंदरगाह की बत्तियाँ एक घंटा पहले बुझ गईं। रोल कॉल में अभी {path} का नाम पुकारा गया। कोई जवाब नहीं आया। टूटे लिंक के पीछे कोहरे में मत जाओ। बीकन अभी जल रहा है — उत्तर की दिशा पकड़कर होम लौट जाओ।\"",
      b404Return: "\"आप फिर 40.4 MHz पर हैं (विज़िट #{n})। लॉग में {path} अब भी लापता दर्ज है। बीकन जल रहा है — ज्वार पलटने से पहले सुरक्षित बंदरगाह लौट जाओ।\"",
      b392: "\"बीम स्वीप 04: आख़िरी जहाज़ MV एस्ट्रल होराइज़न सुरक्षित बंदरगाह (/) की ओर जाता दिखा। इसके आगे के सारे चैनल मार्कर सिर्फ़ प्रेत-गूँज हैं।\"",
      b428: "\"गुप्त कैरियर खुल गया: मृत हवा में भी हर भटके यात्री के पास वापसी का टिकट होता है। नीचे अपना टिकट भुनाओ और घर लौट जाओ।\"",
      morse: "मोर्स बीकन: ····− −−−−− ····− // कीबोर्ड पर \"404\" टाइप करें या 42.8 MHz पर ट्यून करें",
      morseOverride: "ओवरराइड स्वीकार: गुप्त फ़्रीक्वेंसी 42.8 MHz लॉक — वापसी का टिकट तैयार है।",
      ticketKicker: "वापसी का टिकट · नं. 404", ticketFrom: "से", ticketTo: "तक",
      ticketHarbour: "सुरक्षित बंदरगाह (/)", ticketBtn: "टिकट भुनाएँ और घर लौटें",
      guestbook: "भटके यात्रियों की लॉगबुक",
      hint: "अगले यात्री के लिए संदेश छोड़ें · केवल इसी डिवाइस पर सेव होगा",
      notePlaceholder: "अगले यात्री के लिए संदेश लिखें...",
      noteLabel: "भटके यात्रियों के लिए आपका संदेश",
      stamp: "लॉग में दर्ज करें", listLabel: "हाल के भटके यात्रियों के लॉग",
      saved: "संदेश केवल इसी डिवाइस पर सेव हुआ।",
      saveFailed: "स्टोरेज उपलब्ध नहीं है; आपका संदेश सेव नहीं हो सका।",
      visitLogged: "विज़िट #{n} दर्ज", visitSecret: "विज़िट #{n} · गुप्त चैनल खुला",
      offline: "ऑफ़लाइन कैश मोड"
    },
    es: {
      title: "404 — Señal perdida | Frecuencia Muerta 404",
      skip: "Saltar al mensaje principal",
      status: "HTTP 404 // SEÑAL NO ENCONTRADA",
      languageLabel: "Idioma",
      audioOff: "Activar estática", audioOn: "Silenciar estática", audioUnavailable: "Audio no disponible",
      topHome: "← Volver al inicio",
      eyebrow: "RECEPTOR COSTERO BLACKWATER · CANAL 04",
      heading: "Esta frecuencia quedó en silencio.",
      explainPre: "No hay nada en",
      explainPost: "— la página se movió, se eliminó o la dirección tiene un error. No es un problema de tu lado. Vuelve al puerto con el botón de abajo, o sintoniza el receptor para ver qué dejó el operador nocturno.",
      suggestion: "RASTRO DE SEÑAL DETECTADO:",
      sugDefault: "¿Querías ir al Puerto Seguro (/)?",
      sugWeather: "¿Querías ir al Control Meteorológico del Puerto (/)? El relé lunar está fuera del aire.",
      sugLog: "¿Querías ir al Archivo Marítimo (/)? Allí está archivada la última entrada de barco.",
      sugAbout: "¿Querías ir al Inicio del Control del Puerto (/)?",
      sugDeep: "El sector {path} no está en el mapa. ¿Querías ir al Puerto Seguro (/)?",
      home: "Volver al Puerto Seguro (Inicio)",
      back: "← Puerto anterior",
      tuner: "RECEPTOR MANUAL DE FRECUENCIA",
      scopeLabel: "Monitor animado de la onda de la señal de radio",
      stepDown: "Bajar la frecuencia 0,2 MHz",
      stepUp: "Subir la frecuencia 0,2 MHz",
      sliderLabel: "Sintoniza la frecuencia de radio entre 38,0 y 44,0 MHz",
      sliderHelp: "Usa las flechas del teclado para sintonizar de 38 a 44 megahercios. Prueba 40,4 y 39,2, y sigue buscando: hay algo más escondido en la estática.",
      knownFreqs: "Frecuencias conocidas",
      preset404: "40.4 MHz · Última transmisión",
      preset392: "39.2 MHz · Diario del faro",
      preset428: "42.8 MHz · Señal oculta",
      locked: "CONECTADO", drifting: "BUSCANDO",
      source: "FUENTE:", clarity: "CLARIDAD:",
      srcStatic: "ESTÁTICA DE PORTADORA SIN INDEXAR",
      src404: "OPERADOR NOCTURNO · 23:59 UTC",
      src392: "DIARIO DEL FARO BLACKWATER · 1998",
      src428: "CANAL DE ANULACIÓN CIFRADO · 42.8 MHz",
      b404First: "\"Si alguien sigue escuchando 40.4 MHz... las luces del puerto se apagaron hace una hora. Acaban de llamar a {path} en el pase de lista. Sin respuesta. No sigas enlaces rotos hacia la niebla. Toma el rumbo norte de vuelta al Inicio mientras el faro aguante.\"",
      b404Return: "\"Otra vez en 40.4 MHz (visita #{n}). El registro sigue marcando {path} como desaparecida. El faro sigue encendido: vuelve al Puerto Seguro antes de que cambie la marea.\"",
      b392: "\"Barrido de haz 04: la última nave avistada fue el MV Astral Horizon rumbo al Puerto Seguro (/). Todas las balizas más allá de este punto son ecos fantasma.\"",
      b428: "\"PORTADORA SECRETA ABIERTA: incluso en el aire muerto, cada viajero perdido lleva un billete de vuelta. Canjea el tuyo abajo y vuelve a casa.\"",
      morse: "BALIZA MORSE: ····− −−−−− ····− // escribe \"404\" en el teclado o sintoniza 42.8 MHz",
      morseOverride: "ANULACIÓN ACEPTADA: frecuencia secreta 42.8 MHz conectada — billete de vuelta listo.",
      ticketKicker: "BILLETE DE VUELTA · N.º 404", ticketFrom: "DE", ticketTo: "A",
      ticketHarbour: "Puerto Seguro (/)", ticketBtn: "Canjear billete y volver a casa",
      guestbook: "REGISTRO DE LOS PERDIDOS",
      hint: "Deja una nota para el próximo viajero · Solo se guarda en este dispositivo",
      notePlaceholder: "Deja una nota para el próximo viajero...",
      noteLabel: "Tu mensaje para los visitantes perdidos",
      stamp: "Sellar registro", listLabel: "Registros recientes de visitantes perdidos",
      saved: "Nota guardada solo en este dispositivo.",
      saveFailed: "El almacenamiento no está disponible; no se pudo guardar tu nota.",
      visitLogged: "VISITA #{n} REGISTRADA", visitSecret: "VISITA #{n} · CANAL SECRETO ABIERTO",
      offline: "MODO CACHÉ SIN CONEXIÓN"
    }
  };

  let lang = "en";
  const t = (key, vars) => {
    let s = (I18N[lang] && I18N[lang][key]) ?? I18N.en[key] ?? key;
    if (vars) for (const k of Object.keys(vars)) s = s.split(`{${k}}`).join(String(vars[k]));
    return s;
  };

  /* ---------- Elements ---------- */
  const slider = $("freq-slider");
  const freqDisplay = $("freq-display");
  const lockBadge = $("signal-lock-badge");
  const morseEl = $("secret-morse");
  const ticketEl = $("return-ticket");
  const secretChip = $("preset-secret");
  const langSelect = $("lang-select");
  const audioToggle = $("audio-toggle");
  const audioIcon = $("audio-icon");
  const audioLabel = $("audio-label");
  const visualEl = $("transcript-visual");
  const cleanEl = $("transcript-clean");
  if (visualEl) visualEl.setAttribute("aria-hidden", "true");

  /* ---------- State ---------- */
  const SECRET_FREQ = 42.8;
  const TOL = 0.25;
  let currentClarity = 1.0;
  let secretFound = visits >= 3; // third visit reveals the secret channel
  let overrideUsed = false;
  let audioEnabled = false;
  let audioUnavailable = false;
  let audioCtx = null;
  let gainNode = null;

  const BROADCASTS = [
    { freq: 40.4, src: "src404", text: () => (visits === 1 ? "b404First" : "b404Return") },
    { freq: 39.2, src: "src392", text: () => "b392" },
    { freq: SECRET_FREQ, src: "src428", text: () => "b428" }
  ];

  /* ---------- Side quest 03: silent-by-default audio with visible mute ---------- */
  const gainTarget = () => Math.max(0.012, (1 - currentClarity) * 0.16);
  const updateAudioUi = () => {
    if (audioIcon) audioIcon.textContent = audioEnabled ? "🔊" : "🔇";
    if (audioLabel) audioLabel.textContent = audioUnavailable ? t("audioUnavailable") : (audioEnabled ? t("audioOn") : t("audioOff"));
  };
  const applyGain = () => {
    if (audioCtx && gainNode) gainNode.gain.setTargetAtTime(audioEnabled ? gainTarget() : 0, audioCtx.currentTime, 0.05);
  };
  const buildAudio = () => {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) throw new Error("no audio");
    audioCtx = new Ctx();
    const size = audioCtx.sampleRate * 2;
    const buffer = audioCtx.createBuffer(1, size, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < size; i++) data[i] = (Math.random() * 2 - 1) * 0.5;
    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    const filter = audioCtx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 950;
    gainNode = audioCtx.createGain();
    gainNode.gain.value = 0;
    noise.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    noise.start();
  };
  const setAudio = (enabled) => {
    if (enabled && !audioCtx) {
      try { buildAudio(); } catch {
        audioUnavailable = true; audioEnabled = false; audioCtx = null; gainNode = null;
        updateAudioUi();
        return;
      }
    }
    audioEnabled = enabled;
    if (audioCtx && enabled && audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    applyGain();
    if (audioCtx && !enabled) {
      window.setTimeout(() => { if (!audioEnabled && audioCtx.state === "running") audioCtx.suspend().catch(() => {}); }, 400);
    }
    updateAudioUi();
  };
  if (audioToggle) audioToggle.addEventListener("click", () => { if (!audioUnavailable) setAudio(!audioEnabled); });
  document.addEventListener("visibilitychange", () => {
    if (!audioCtx || !audioEnabled) return;
    if (document.hidden) audioCtx.suspend().catch(() => {});
    else audioCtx.resume().catch(() => {});
  });

  /* ---------- Oscilloscope (respects prefers-reduced-motion) ---------- */
  const canvas = $("waveform-canvas");
  const reduceMotion = Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  let phase = 0;
  let lastFrame = 0;
  const pseudoNoise = (x) => { const v = Math.sin(x * 12.9898 + 78.233) * 43758.5453; return v - Math.floor(v) - 0.5; };

  const paint = () => {
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round((rect.width || 760) * dpr));
    const h = Math.max(1, Math.round((rect.height || 130) * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }

    ctx.fillStyle = "#080405";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(241, 230, 214, 0.08)";
    ctx.lineWidth = dpr;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();

    ctx.strokeStyle = currentClarity > 0.85 ? "#9dff7a" : "#ff5c61";
    ctx.lineWidth = 2 * dpr;
    ctx.beginPath();
    const amp = h * 0.2 * currentClarity;
    const jit = (1 - currentClarity) * h * 0.3;
    for (let x = 0; x <= w; x += 3 * dpr) {
      const noise = reduceMotion ? pseudoNoise(x) : Math.random() - 0.5;
      const y = h / 2 + Math.sin((x / dpr) * 0.03 + phase) * amp + noise * jit;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  };
  const loop = (time) => {
    if (time - lastFrame >= 32) { lastFrame = time; phase += 0.12; paint(); }
    window.requestAnimationFrame(loop);
  };

  /* ---------- Receiver ---------- */
  const scramble = (str, clarity) => {
    if (clarity >= 0.92) return str;
    const glyphs = "░▒▓/\\*#";
    return Array.from(str).map((ch) => {
      if (/\s/.test(ch) || ch === '"') return ch;
      return Math.random() > clarity ? glyphs[Math.floor(Math.random() * glyphs.length)] : ch;
    }).join("");
  };

  let announceTimer = 0;
  const announce = (text) => {
    window.clearTimeout(announceTimer);
    announceTimer = window.setTimeout(() => setText("sr-status", text), 500);
  };

  const updateVisitTag = () => {
    setText("visit-counter-tag", t(visits >= 3 ? "visitSecret" : "visitLogged", { n: visits }));
  };

  const updateFrequency = (val, speak = false) => {
    const freq = Math.min(44.0, Math.max(38.0, Number(val)));
    const freqText = freq.toFixed(1);
    if (slider) slider.value = freqText;
    if (freqDisplay) freqDisplay.textContent = freqText;

    let best = BROADCASTS[0];
    let minDiff = Infinity;
    for (const b of BROADCASTS) {
      const diff = Math.abs(freq - b.freq);
      if (diff < minDiff) { minDiff = diff; best = b; }
    }
    const locked = minDiff <= TOL;
    const tunedSecret = Math.abs(freq - SECRET_FREQ) <= TOL;
    if (tunedSecret) secretFound = true;
    if (!tunedSecret) overrideUsed = false;

    currentClarity = Math.max(0.18, 1 - Math.min(minDiff / 1.4, 0.82));
    const pct = Math.round(currentClarity * 100);

    if (lockBadge) {
      lockBadge.textContent = locked ? t("locked") : t("drifting");
      lockBadge.classList.toggle("drifting", !locked);
    }
    setText("transcript-source", `${t("source")} ${locked ? t(best.src) : t("srcStatic")}`);
    setText("transcript-integrity", `${t("clarity")} ${pct}%`);

    const message = t(best.text(), { path, n: visits });
    if (visualEl) visualEl.textContent = scramble(message, currentClarity);
    if (cleanEl) cleanEl.textContent = locked ? message : "";

    if (morseEl) {
      morseEl.hidden = !(tunedSecret || secretFound);
      morseEl.textContent = overrideUsed && tunedSecret ? t("morseOverride") : t("morse");
    }
    if (secretChip) secretChip.hidden = !secretFound;
    if (ticketEl) ticketEl.hidden = !tunedSecret;

    if (slider) slider.setAttribute("aria-valuetext", `${freqText} MHz, ${locked ? t("locked") : t("drifting")}`);
    if (speak) announce(locked ? `${freqText} MHz. ${t("locked")}. ${message}` : `${freqText} MHz. ${t("drifting")}.`);

    applyGain();
    if (reduceMotion) paint();
  };

  if (slider) slider.addEventListener("input", (e) => updateFrequency(e.target.value, true));
  $("tune-down")?.addEventListener("click", () => { if (slider) updateFrequency(Number(slider.value) - 0.2, true); });
  $("tune-up")?.addEventListener("click", () => { if (slider) updateFrequency(Number(slider.value) + 0.2, true); });
  document.querySelectorAll(".preset-chip").forEach((btn) => {
    btn.addEventListener("click", () => updateFrequency(btn.dataset.freq, true));
  });

  /* ---------- Side quest 05: secret keyboard sequence "404" ---------- */
  let keyBuffer = "";
  window.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
    const el = document.activeElement;
    if (el && el.matches && el.matches("input[type='text'], textarea, select")) return;
    keyBuffer = (keyBuffer + e.key).slice(-3);
    if (keyBuffer === "404") {
      secretFound = true;
      overrideUsed = true;
      updateFrequency(SECRET_FREQ, true);
    }
  });

  /* ---------- Side quest 02: "It knows the way back" ---------- */
  const renderSuggestion = () => {
    const box = $("smart-suggestion");
    const link = $("suggestion-link");
    if (!box || !link) return;
    const clean = path.toLowerCase();
    let key = "sugDefault";
    if (clean.includes("moon") || clean.includes("weather")) key = "sugWeather";
    else if (clean.includes("light") || clean.includes("ship") || clean.includes("log")) key = "sugLog";
    else if (clean.includes("abaut") || clean.includes("about") || clean.includes("home")) key = "sugAbout";
    else if (path.split("/").filter(Boolean).length > 1) key = "sugDeep";
    link.textContent = t(key, { path });
    link.href = "/";
    box.hidden = false;
  };

  /* ---------- Safe Back button (fresh tab with no history -> Home) ---------- */
  $("back-btn")?.addEventListener("click", () => {
    if (window.history.length > 1 && document.referrer) window.history.back();
    else window.location.href = "/";
  });

  /* ---------- Language ---------- */
  const applyLanguage = (next) => {
    lang = I18N[next] ? next : "en";
    document.documentElement.lang = lang;
    document.title = t("title");
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => { el.setAttribute("aria-label", t(el.dataset.i18nAria)); });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => { el.placeholder = t(el.dataset.i18nPlaceholder); });
    if (langSelect) langSelect.value = lang;
    updateVisitTag();
    updateAudioUi();
    renderSuggestion();
    updateFrequency(slider ? slider.value : 40.4);
  };
  if (langSelect) {
    langSelect.addEventListener("change", (e) => {
      safeStorage.set("station404_lang", e.target.value);
      applyLanguage(e.target.value);
    });
  }

  /* ---------- Side quest 01: Logbook of the Lost (stored on this device) ---------- */
  const gbKey = "station404_guestbook";
  const defaultLogs = [
    { route: "/weather/moon", note: "Tuned to 40.4 MHz — lunar relay silent, returning home." },
    { route: "/harbour/old-pier", note: "Found the lighthouse beam on 39.2 MHz. Safe travels!" }
  ];
  const loadLogs = () => {
    try {
      const saved = JSON.parse(safeStorage.get(gbKey) || "null");
      return Array.isArray(saved) && saved.length ? saved : defaultLogs;
    } catch { return defaultLogs; }
  };
  const renderLogs = () => {
    const list = $("guestbook-list");
    if (!list) return;
    list.innerHTML = "";
    loadLogs().slice(0, 5).forEach((entry) => {
      const li = document.createElement("li");
      const strong = document.createElement("strong");
      strong.textContent = `[${String(entry.route)}] `;
      li.appendChild(strong);
      li.appendChild(document.createTextNode(String(entry.note)));
      list.appendChild(li);
    });
  };
  $("guestbook-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("guest-note");
    const val = input ? input.value.trim() : "";
    if (!val) return;
    const logs = loadLogs();
    logs.unshift({ route: path, note: val });
    const saved = safeStorage.set(gbKey, JSON.stringify(logs.slice(0, 10)));
    input.value = "";
    renderLogs();
    setText("guestbook-status", saved ? t("saved") : t("saveFailed"));
  });

  /* ---------- Boot ---------- */
  const storedLang = safeStorage.get("station404_lang");
  const guess = ((navigator.language || "en").slice(0, 2)).toLowerCase();
  const initial = I18N[storedLang] ? storedLang : (I18N[guess] ? guess : "en");
  renderLogs();
  applyLanguage(initial);
  if (reduceMotion) paint(); else window.requestAnimationFrame(loop);
  window.addEventListener("resize", () => { if (reduceMotion) paint(); });
})();
