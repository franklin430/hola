(() => {
  const content = document.querySelector(".content");
  const homeMarkup = content.innerHTML;
  const dialog = document.querySelector("#action-dialog");
  const dialogForm = document.querySelector("#dialog-form");
  const playlistList = document.querySelector("#playlist-list");
  const toast = document.querySelector("#toast");
  const playerBar = document.querySelector("#player-bar");
  const playButton = document.querySelector("#play-button");
  const seekBar = document.querySelector("#seek-bar");
  const volumeControl = document.querySelector("#volume-control");
  const trackTitles = [
    "Tu mezcla diaria", "Nuevos descubrimientos", "Un momento tranquilo",
    "Ruta alternativa", "Voces cercanas", "El pulso de la ciudad",
    "Color de tarde", "Frecuencia abierta", "Pequeñas pausas", "Otro paisaje"
  ];
  const melodies = [
    [261.63, 329.63, 392, 329.63, 293.66, 349.23, 392, 349.23],
    [293.66, 369.99, 440, 392, 329.63, 392, 493.88, 440],
    [220, 261.63, 329.63, 293.66, 196, 246.94, 293.66, 261.63],
    [246.94, 311.13, 369.99, 311.13, 277.18, 349.23, 415.3, 349.23],
    [196, 246.94, 293.66, 329.63, 261.63, 293.66, 349.23, 293.66],
    [174.61, 220, 261.63, 293.66, 220, 261.63, 329.63, 261.63],
    [261.63, 311.13, 392, 349.23, 293.66, 349.23, 415.3, 392],
    [220, 277.18, 329.63, 369.99, 246.94, 293.66, 369.99, 329.63],
    [196, 246.94, 293.66, 261.63, 174.61, 220, 261.63, 246.94],
    [246.94, 293.66, 369.99, 440, 329.63, 369.99, 440, 392]
  ];
  const views = ["home"];
  let viewIndex = 0;
  let toastTimer;
  let audioContext;
  let masterGain;
  let playbackTimer;
  let playing = false;
  let currentTrackIndex = -1;
  let currentTitle = "";
  let currentStep = 0;
  let elapsed = 0;
  let shuffled = false;
  let repeated = false;

  const escapeHtml = (value) => value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);

  const translations = {
    "Navegación": "Navigation",
    "Spotify, inicio": "Spotify, home",
    "Tu biblioteca": "Your Library",
    "Crear playlist": "Create playlist",
    "Comprimir biblioteca": "Collapse library",
    "Expandir biblioteca": "Expand library",
    "Crea tu primera playlist": "Create your first playlist",
    "¡Es muy fácil! Te ayudamos a empezar.": "It's easy! We'll help you get started.",
    "Descubre podcasts": "Discover podcasts",
    "Encuentra historias y conversaciones para cada momento.": "Find stories and conversations for every moment.",
    "Explorar podcasts": "Browse podcasts",
    "Español": "English",
    "Volver": "Back",
    "Avanzar": "Forward",
    "Navegación del historial": "History navigation",
    "Regístrate": "Sign up",
    "Iniciar sesión": "Log in",
    "Buenas noches": "Good evening",
    "Accesos rápidos": "Quick links",
    "Éxitos para hoy": "Today's hits",
    "Descubrimientos": "Discoveries",
    "Sonidos tranquilos": "Chill sounds",
    "Ritmos latinos": "Latin rhythms",
    "Una selección de sonidos populares.": "A selection of popular sounds.",
    "Ritmos cálidos para levantar el ánimo.": "Warm rhythms to lift your mood.",
    "Sonidos para acompañar tus ideas.": "Sounds to accompany your ideas.",
    "En tendencia": "Trending",
    "Para concentrarse": "Focus",
    "Hecho para ti": "Made for you",
    "VER TODO": "SEE ALL",
    "Tu mezcla diaria": "Your daily mix",
    "Una selección personal para acompañar tu día.": "A personal selection for your day.",
    "Nuevos descubrimientos": "Fresh discoveries",
    "Artistas y sonidos que podrían gustarte.": "Artists and sounds you might like.",
    "Un momento tranquilo": "A quiet moment",
    "Música suave para bajar el ritmo.": "Easy listening for a slower pace.",
    "Ruta alternativa": "Alternative route",
    "Nuevas ideas para salir de la rutina.": "Fresh ideas to break your routine.",
    "Voces cercanas": "Voices nearby",
    "Conversaciones para escuchar sin prisa.": "Conversations to take your time with.",
    "Sonidos para explorar": "Sounds to explore",
    "El pulso de la ciudad": "City pulse",
    "Una mezcla de sonidos nuevos y familiares.": "A mix of new and familiar sounds.",
    "Color de tarde": "Afternoon colors",
    "Melodías cálidas para cualquier momento.": "Warm melodies for any moment.",
    "Frecuencia abierta": "Open frequency",
    "Ideas frescas de todas partes.": "Fresh ideas from everywhere.",
    "Pequeñas pausas": "Little breaks",
    "Un espacio para respirar y escuchar.": "Space to breathe and listen.",
    "Otro paisaje": "Another landscape",
    "Déjate llevar por algo diferente.": "Let yourself explore something different.",
    "Spotify · Demo no oficial": "Spotify · Unofficial demo",
    "Proyecto independiente, no afiliado a Spotify ni conectado a su música o cuentas.": "Independent project, not affiliated with Spotify or connected to its music or accounts.",
    "Sobre esta demo": "About this demo",
    "Invitación a registrarse": "Sign-up invitation",
    "Reproductor": "Player",
    "Elige una colección": "Choose a collection",
    "Muestra instrumental local": "Local instrumental sample",
    "Selecciona una tarjeta para escuchar": "Select a card to listen",
    "Reproducción aleatoria": "Shuffle",
    "Anterior": "Previous",
    "Reproducir": "Play",
    "Pausar": "Pause",
    "Siguiente": "Next",
    "Repetir colección": "Repeat collection",
    "Progreso de reproducción": "Playback progress",
    "Volumen": "Volume",
    "Tu navegador no admite reproducción de audio local.": "Your browser does not support local audio playback.",
    "Buscar": "Search",
    "¿Qué quieres escuchar?": "What do you want to listen to?",
    "Encuentra conversaciones, historias y nuevas ideas.": "Find conversations, stories, and fresh ideas.",
    "Historias para escuchar": "Stories to hear",
    "Relatos y voces que te acompañan.": "Stories and voices to keep you company.",
    "Ideas en voz alta": "Ideas out loud",
    "Conversaciones sobre cultura y creatividad.": "Conversations about culture and creativity.",
    "Un rato de ciencia": "A little science",
    "Preguntas curiosas, explicadas fácil.": "Curious questions, explained simply.",
    "Charlas de sobremesa": "After-dinner chats",
    "Temas cotidianos desde otra perspectiva.": "Everyday topics from a different perspective.",
    "No encontramos resultados. Prueba con otra búsqueda.": "No results found. Try a different search.",
    "Crear cuenta": "Create account",
    "Esta es una demo independiente: no está afiliada a Spotify ni conectada a cuentas o música oficial.": "This is an independent demo: it is not affiliated with Spotify or connected to official accounts or music.",
    "Demo no oficial": "Unofficial demo",
    "Esta página independiente usa el nombre Spotify solo para identificar la referencia visual. No está afiliada a Spotify y reproduce únicamente muestras instrumentales locales.": "This independent page uses the Spotify name only to identify the visual reference. It is not affiliated with Spotify and only plays locally generated instrumental samples.",
    "Idioma": "Language",
    "Ponle un nombre a tu nueva playlist.": "Choose a name for your new playlist.",
    "Nombre de la playlist": "Playlist name",
    "Mi playlist": "My playlist",
    "Crear": "Create",
    "Cerrar": "Close",
    "Aceptar": "OK",
    "Entendido": "Got it",
    "Esta colección reproduce una muestra instrumental creada localmente para esta demostración.": "This collection plays a locally generated instrumental sample.",
    "Tu idioma se cambió a español.": "Language changed to Spanish.",
    "Tu idioma se cambió a inglés.": "Language changed to English."
  };
  const reverseTranslations = Object.fromEntries(
    Object.entries(translations).map(([spanish, english]) => [english, spanish])
  );
  let language = localStorage.getItem("spotify-demo-language") || "es";

  function translateText(text) {
    const dictionary = language === "en" ? translations : reverseTranslations;
    return dictionary[text] || text;
  }

  function applyLanguage(nextLanguage = language) {
    const languageChanged = nextLanguage !== language;
    language = nextLanguage;
    if (languageChanged) localStorage.setItem("spotify-demo-language", language);
    document.documentElement.lang = language;
    document.title = language === "en"
      ? "Spotify — Web Player (unofficial demo)"
      : "Spotify — Reproductor web (demo no oficial)";

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let textNode;
    while ((textNode = walker.nextNode())) {
      if (textNode.parentElement.closest("script, style, [data-no-translate]")) continue;
      const value = textNode.nodeValue;
      const trimmed = value.trim();
      const translated = translateText(trimmed);
      if (translated !== trimmed) {
        const leading = value.match(/^\s*/)[0];
        const trailing = value.match(/\s*$/)[0];
        textNode.nodeValue = `${leading}${translated}${trailing}`;
      }
    }

    document.querySelectorAll("[aria-label], [placeholder]").forEach((element) => {
      for (const attribute of ["aria-label", "placeholder"]) {
        const value = element.getAttribute(attribute);
        if (value) element.setAttribute(attribute, translateText(value));
      }
    });
    updatePlayer();
  }

  function showToast(message) {
    toast.textContent = translateText(message);
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 3200);
  }

  function updatePlayer() {
    document.querySelector("#track-title").textContent = translateText(currentTitle || "Elige una colección");
    document.querySelector("#track-subtitle").textContent = translateText(currentTitle
      ? "Muestra instrumental local"
      : "Selecciona una tarjeta para escuchar");
    document.querySelector("#elapsed-time").textContent = `0:${String(Math.floor(elapsed)).padStart(2, "0")}`;
    seekBar.value = String(Math.min(35, elapsed));
    playerBar.classList.toggle("is-idle", !currentTitle);
    playButton.setAttribute("aria-label", translateText(playing ? "Pausar" : "Reproducir"));
    playButton.innerHTML = playing
      ? '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h4v14H7zm6 0h4v14h-4z"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m8 5 12 7-12 7V5Z"/></svg>';
  }

  function playTone(frequency, startAt, duration, level, type) {
    const oscillator = audioContext.createOscillator();
    const envelope = audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, startAt);
    envelope.gain.setValueAtTime(0.0001, startAt);
    envelope.gain.exponentialRampToValueAtTime(level, startAt + 0.025);
    envelope.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
    oscillator.connect(envelope);
    envelope.connect(masterGain);
    oscillator.start(startAt);
    oscillator.stop(startAt + duration + 0.02);
  }

  function playNextNote() {
    if (!playing) return;
    if (elapsed >= 35) {
      if (!repeated) {
        pausePlayback();
        return;
      }
      elapsed = 0;
    }
    const now = audioContext.currentTime;
    const notes = melodies[Math.max(currentTrackIndex, 0)];
    const note = notes[currentStep % notes.length];
    playTone(note, now, 0.3, 0.11, "sine");
    playTone(note / 2, now, 0.34, 0.035, "triangle");
    currentStep += 1;
    elapsed = Math.min(35, elapsed + 0.36);
    updatePlayer();
    playbackTimer = setTimeout(playNextNote, 360);
  }

  async function startPlayback() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      showToast("Tu navegador no admite reproducción de audio local.");
      return;
    }
    if (!audioContext) {
      audioContext = new AudioContextClass();
      masterGain = audioContext.createGain();
      masterGain.gain.value = Number(volumeControl.value);
      masterGain.connect(audioContext.destination);
    }
    await audioContext.resume();
    if (playing) return;
    if (elapsed >= 35) elapsed = 0;
    playing = true;
    playerBar.classList.remove("is-idle");
    updatePlayer();
    playNextNote();
  }

  function pausePlayback() {
    playing = false;
    clearTimeout(playbackTimer);
    updatePlayer();
  }

  function selectTrack(title, start = true) {
    const knownTrack = trackTitles.indexOf(title);
    currentTrackIndex = knownTrack >= 0
      ? knownTrack
      : (currentTrackIndex + 1 + trackTitles.length) % trackTitles.length;
    currentTitle = title || trackTitles[currentTrackIndex];
    currentStep = 0;
    elapsed = 0;
    if (playing) pausePlayback();
    updatePlayer();
    if (start) void startPlayback();
  }

  function moveTrack(direction) {
    if (currentTrackIndex < 0) currentTrackIndex = 0;
    else if (shuffled && direction > 0) {
      currentTrackIndex = Math.floor(Math.random() * trackTitles.length);
    } else {
      currentTrackIndex = (currentTrackIndex + direction + trackTitles.length) % trackTitles.length;
    }
    selectTrack(trackTitles[currentTrackIndex]);
  }

  function setActiveNavigation(view) {
    document.querySelectorAll(".nav-link").forEach((link) => {
      link.classList.toggle("active", link.dataset.view === view);
    });
  }

  function showView(view, addHistory = true) {
    if (view === "home") {
      content.innerHTML = homeMarkup;
    } else if (view === "search") {
      content.innerHTML = `
        <h1>Buscar</h1>
        <label class="search-box">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.8" cy="10.8" r="7.3" stroke="currentColor" stroke-width="1.8"/><path d="m16.2 16.2 4.3 4.3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
          <input id="search-input" type="search" placeholder="¿Qué quieres escuchar?" autocomplete="off">
        </label>
        <div class="search-results" id="search-results"></div>`;
      renderSearch("");
      document.querySelector("#search-input").focus();
    } else if (view === "podcasts") {
      content.innerHTML = `
        <h1>Explorar podcasts</h1>
        <p class="empty-results">Encuentra conversaciones, historias y nuevas ideas.</p>
        <div class="search-results">
          <article class="search-result"><h2>Historias para escuchar</h2><p>Relatos y voces que te acompañan.</p></article>
          <article class="search-result"><h2>Ideas en voz alta</h2><p>Conversaciones sobre cultura y creatividad.</p></article>
          <article class="search-result"><h2>Un rato de ciencia</h2><p>Preguntas curiosas, explicadas fácil.</p></article>
          <article class="search-result"><h2>Charlas de sobremesa</h2><p>Temas cotidianos desde otra perspectiva.</p></article>
        </div>`;
    }
    applyLanguage(language);
    setActiveNavigation(view);
    if (addHistory && views[viewIndex] !== view) {
      views.splice(viewIndex + 1);
      views.push(view);
      viewIndex = views.length - 1;
    }
    if (view === "search") {
      document.querySelector("#search-input").addEventListener("input", (event) => {
        renderSearch(event.target.value);
      });
    }
    document.querySelector(".main-panel").scrollTop = 0;
  }

  function renderSearch(query) {
    const terms = [
      ["Tu mezcla diaria", "Una selección personal para acompañar tu día."],
      ["Nuevos descubrimientos", "Artistas y sonidos que podrían gustarte."],
      ["Un momento tranquilo", "Música suave para bajar el ritmo."],
      ["Ruta alternativa", "Nuevas ideas para salir de la rutina."],
      ["Voces cercanas", "Conversaciones para escuchar sin prisa."],
      ["Éxitos para hoy", "Una selección de sonidos populares."],
      ["Ritmos latinos", "Ritmos cálidos para levantar el ánimo."],
      ["Para concentrarse", "Sonidos para acompañar tus ideas."]
    ];
    const results = document.querySelector("#search-results");
    if (!results) return;
    const normalizedQuery = query.trim().toLocaleLowerCase(language);
    const matches = terms.filter(([title, description]) =>
      `${title} ${description} ${translateText(title)} ${translateText(description)}`
        .toLocaleLowerCase(language).includes(normalizedQuery)
    );
    results.innerHTML = matches.length
      ? matches.map(([title, description]) => `
        <article class="search-result" tabindex="0" role="button" data-item="${escapeHtml(title)}">
          <h2>${escapeHtml(title)}</h2><p>${escapeHtml(description)}</p>
        </article>`).join("")
      : '<p class="empty-results">No encontramos resultados. Prueba con otra búsqueda.</p>';
    applyLanguage(language);
  }

  function openDialog(kind, item = "") {
    const title = document.querySelector("#dialog-title");
    const message = document.querySelector("#dialog-message");
    const fields = document.querySelector("#dialog-fields");
    const submit = document.querySelector("#dialog-submit");
    dialogForm.dataset.kind = kind;
    fields.innerHTML = "";
    submit.hidden = false;
    if (kind === "create-playlist") {
      title.textContent = "Crear playlist";
      message.innerHTML = "<p>Ponle un nombre a tu nueva playlist.</p>";
      fields.innerHTML = '<input name="playlist-name" aria-label="Nombre de la playlist" placeholder="Mi playlist" maxlength="60" required>';
      submit.textContent = "Crear";
    } else if (kind === "login" || kind === "signup") {
      title.textContent = kind === "login" ? "Iniciar sesión" : "Crear cuenta";
      message.innerHTML = "<p>Esta es una demo independiente: no está afiliada a Spotify ni conectada a cuentas o música oficial.</p>";
      submit.textContent = "Entendido";
    } else if (kind === "about") {
      title.textContent = "Demo no oficial";
      message.innerHTML = "<p>Esta página independiente usa el nombre Spotify solo para identificar la referencia visual. No está afiliada a Spotify y reproduce únicamente muestras instrumentales locales.</p>";
      submit.textContent = "Entendido";
    } else if (kind === "language") {
      title.textContent = "Idioma";
      message.innerHTML = "<p>Elige el idioma de la interfaz.</p>";
      fields.innerHTML = `
        <div class="language-options">
          <button class="pill" type="button" data-action="set-language" data-language="es" data-no-translate>Español</button>
          <button class="pill" type="button" data-action="set-language" data-language="en" data-no-translate>English</button>
        </div>`;
      submit.hidden = true;
    } else {
      title.textContent = item;
      message.innerHTML = "<p>Esta colección reproduce una muestra instrumental creada localmente para esta demostración.</p>";
      submit.textContent = "Entendido";
    }
    dialog.showModal();
    applyLanguage(language);
    fields.querySelector("input")?.focus();
  }

  document.addEventListener("click", (event) => {
    const target = event.target.closest("[data-view], [data-action], [data-item]");
    if (!target) return;
    event.preventDefault();
    if (target.dataset.view) {
      showView(target.dataset.view);
    } else if (target.dataset.action === "create-playlist") {
      openDialog("create-playlist");
    } else if (target.dataset.action === "toggle-library") {
      const library = document.querySelector(".library-panel");
      const collapsed = library.classList.toggle("is-collapsed");
      target.setAttribute("aria-expanded", String(!collapsed));
      target.setAttribute("aria-label", translateText(collapsed ? "Expandir biblioteca" : "Comprimir biblioteca"));
    } else if (target.dataset.action === "login" || target.dataset.action === "signup" || target.dataset.action === "language") {
      openDialog(target.dataset.action);
    } else if (target.dataset.action === "about") {
      openDialog("about");
    } else if (target.dataset.action === "set-language") {
      applyLanguage(target.dataset.language);
      dialog.close();
      showToast(language === "en" ? "Tu idioma se cambió a inglés." : "Tu idioma se cambió a español.");
    } else if (target.dataset.action === "close-dialog") {
      dialog.close();
    } else if (target.dataset.action === "back" && viewIndex > 0) {
      viewIndex -= 1;
      showView(views[viewIndex], false);
    } else if (target.dataset.action === "forward" && viewIndex < views.length - 1) {
      viewIndex += 1;
      showView(views[viewIndex], false);
    } else if (target.dataset.item) {
      selectTrack(target.dataset.item);
    }
  });

  document.addEventListener("keydown", (event) => {
    if ((event.key === "Enter" || event.key === " ") && event.target.matches('[data-item][role="button"]')) {
      event.preventDefault();
      selectTrack(event.target.dataset.item);
    }
  });

  playButton.addEventListener("click", () => {
    if (playing) pausePlayback();
    else {
      if (!currentTitle) selectTrack(trackTitles[0], false);
      void startPlayback();
    }
  });
  document.querySelector("#previous-button").addEventListener("click", () => {
    if (elapsed > 3) {
      elapsed = 0;
      currentStep = 0;
      updatePlayer();
      if (playing) {
        pausePlayback();
        void startPlayback();
      }
    } else {
      moveTrack(-1);
    }
  });
  document.querySelector("#next-button").addEventListener("click", () => moveTrack(1));
  document.querySelector("#shuffle-button").addEventListener("click", (event) => {
    shuffled = !shuffled;
    event.currentTarget.setAttribute("aria-pressed", String(shuffled));
  });
  document.querySelector("#repeat-button").addEventListener("click", (event) => {
    repeated = !repeated;
    event.currentTarget.setAttribute("aria-pressed", String(repeated));
  });
  seekBar.addEventListener("input", () => {
    elapsed = Number(seekBar.value);
    currentStep = Math.floor(elapsed / 0.36);
    updatePlayer();
  });
  volumeControl.addEventListener("input", () => {
    if (masterGain) masterGain.gain.setValueAtTime(Number(volumeControl.value), audioContext.currentTime);
  });

  dialogForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (dialogForm.dataset.kind === "create-playlist") {
      const input = dialogForm.elements.namedItem("playlist-name");
      const name = input.value.trim();
      if (!name) {
        input.focus();
        return;
      }
      const playlist = document.createElement("p");
      playlist.className = "library-title";
      playlist.textContent = name;
      playlistList.append(playlist);
      dialog.close();
      showToast(language === "en"
        ? `Playlist "${name}" created in this session.`
        : `Playlist "${name}" creada en esta sesión.`);
    } else {
      dialog.close();
    }
  });

  applyLanguage(language);
})();
