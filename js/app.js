/**
 * AWI Women Coaching Lunches — client logic
 * Sheet connection: set WEB_APP_URL in config.js (must match deployed Apps Script Web App).
 */

(function () {
  const cfg = window.AWI_CONFIG;
  if (!cfg) {
    console.error("Missing AWI_CONFIG — load js/config.js first.");
    return;
  }

  const heroEl = document.getElementById("hero");
  const heroMedia = heroEl && heroEl.querySelector(".hero__media");
  const sessionsEl = document.getElementById("sessions");
  const form = document.getElementById("signup-form");
  const nameInput = document.getElementById("name");
  const nameHint = document.getElementById("name-hint");
  const submitBtn = document.getElementById("submit-btn");
  const sessionPickNote = document.getElementById("session-pick-note");
  const formStatus = document.getElementById("form-status");
  const loadError = document.getElementById("load-error");
  const configWarning = document.getElementById("config-warning");
  const introSlotCount = document.getElementById("intro-slot-count");

  /** @type {string | null} */
  let selectedSessionId = null;
  /** @type {Record<string, string[]>} */
  let sessionsData = {};

  const PLACEHOLDER_URL = "PASTE_YOUR_WEB_APP_URL_HERE";
  const isConfigOk =
    typeof cfg.WEB_APP_URL === "string" &&
    cfg.WEB_APP_URL.length > 10 &&
    cfg.WEB_APP_URL.indexOf(PLACEHOLDER_URL) === -1 &&
    /^https:\/\/script\.google\.com\//.test(cfg.WEB_APP_URL);

  if (introSlotCount) introSlotCount.textContent = String(cfg.MAX_SLOTS);

  /**
   * Resolve a path like "assets/hero.gif" to an absolute URL.
   * Required because background-image lives in css/styles.css; relative urls in --hero-image
   * would otherwise resolve against css/ (wrong folder) instead of the page.
   */
  function resolveAssetUrl(relativePath) {
    var normalized = String(relativePath || "").replace(/\\/g, "/");
    var baseEl = document.querySelector("base");
    var base = baseEl && baseEl.href ? baseEl.href : window.location.href;
    try {
      return new URL(normalized, base).href;
    } catch (e) {
      return normalized;
    }
  }

  // ----- Hero image (swap file in config — see HERO_IMAGE) -----
  if (heroMedia && cfg.HERO_IMAGE) {
    var heroUrl = resolveAssetUrl(cfg.HERO_IMAGE);
    heroMedia.style.setProperty("--hero-image", "url(" + JSON.stringify(heroUrl) + ")");
  }

  function showConfigWarning() {
    if (configWarning) configWarning.hidden = false;
  }

  function setLoadError(msg) {
    if (!loadError) return;
    loadError.textContent = msg;
    loadError.hidden = false;
  }

  function clearFieldHints() {
    nameHint.textContent = "";
    nameInput.removeAttribute("aria-invalid");
  }

  function validateName(value) {
    const t = value.trim();
    if (!t) return "Please enter your name.";
    if (t.length < 2) return "Name should be at least 2 characters.";
    return null;
  }

  function renderSessions() {
    if (!sessionsEl) return;
    sessionsEl.innerHTML = "";
    const max = cfg.MAX_SLOTS;

    cfg.SESSIONS.forEach(function (session) {
      const names = sessionsData[session.sessionId] || [];
      const count = names.length;
      const full = count >= max;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "session-card";
      btn.dataset.sessionId = session.sessionId;
      btn.setAttribute("aria-pressed", selectedSessionId === session.sessionId ? "true" : "false");
      if (full) {
        btn.classList.add("session-card--full");
        btn.disabled = true;
        btn.setAttribute("aria-disabled", "true");
      }
      if (selectedSessionId === session.sessionId && !full) {
        btn.classList.add("session-card--selected");
      }

      const top = document.createElement("div");
      top.className = "session-card__top";
      const left = document.createElement("div");
      const h3 = document.createElement("h3");
      h3.className = "session-card__label";
      h3.textContent = session.label;
      const p = document.createElement("p");
      p.className = "session-card__date";
      p.textContent = session.dateLine;
      left.appendChild(h3);
      left.appendChild(p);

      const badge = document.createElement("span");
      badge.className = "session-card__badge" + (full ? " session-card__badge--full" : "");
      badge.textContent = full ? "Full" : count + "/" + max + " filled";

      top.appendChild(left);
      top.appendChild(badge);

      const part = document.createElement("div");
      part.className = "session-card__participants";
      const pt = document.createElement("p");
      pt.className = "session-card__participants-title";
      pt.textContent = "Registered";
      part.appendChild(pt);

      if (names.length === 0) {
        const empty = document.createElement("p");
        empty.className = "session-card__empty";
        empty.textContent = "No signups yet — be the first.";
        part.appendChild(empty);
      } else {
        const ul = document.createElement("ul");
        ul.className = "session-card__list";
        names.forEach(function (n) {
          const li = document.createElement("li");
          li.textContent = n;
          ul.appendChild(li);
        });
        part.appendChild(ul);
      }

      btn.appendChild(top);
      btn.appendChild(part);

      if (!full) {
        btn.addEventListener("click", function () {
          selectedSessionId = session.sessionId;
          updateSessionSelection();
          sessionPickNote.textContent = "You selected: " + session.label + ".";
          submitBtn.disabled = false;
          formStatus.textContent = "";
          formStatus.className = "form-status";
        });
      }

      sessionsEl.appendChild(btn);
    });
  }

  function updateSessionSelection() {
    renderSessions();
  }

  async function fetchSignups() {
    if (!isConfigOk) {
      showConfigWarning();
      sessionsData = {};
      renderSessions();
      return;
    }

    const url =
      cfg.WEB_APP_URL +
      (cfg.WEB_APP_URL.indexOf("?") >= 0 ? "&" : "?") +
      "action=signups" +
      "&t=" +
      Date.now();
    const res = await fetch(url, { method: "GET", cache: "no-store" });
    if (!res.ok) throw new Error("Could not load signups (" + res.status + ").");
    const data = await res.json();
    if (data.error) throw new Error(data.error);
    sessionsData = data.sessions && typeof data.sessions === "object" ? data.sessions : {};
    renderSessions();
  }

  function showSuccess(sessionLabel) {
    formStatus.textContent = "You’re signed up for " + sessionLabel + ".";
    formStatus.className = "form-status form-status--success";
    nameInput.value = "";
    selectedSessionId = null;
    submitBtn.disabled = true;
    sessionPickNote.textContent = "Select a session above if you’d like to sign up for another date.";
    updateSessionSelection();
  }

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    clearFieldHints();
    formStatus.textContent = "";
    formStatus.className = "form-status";

    const nameErr = validateName(nameInput.value);

    if (nameErr) {
      nameHint.textContent = nameErr;
      nameInput.setAttribute("aria-invalid", "true");
    }
    if (nameErr) return;

    if (!selectedSessionId) {
      formStatus.textContent = "Please select a session.";
      formStatus.className = "form-status form-status--error";
      return;
    }

    const sessionMeta = cfg.SESSIONS.find(function (s) {
      return s.sessionId === selectedSessionId;
    });
    const sessionLabel = sessionMeta ? sessionMeta.label + " (" + sessionMeta.dateLine + ")" : selectedSessionId;

    submitBtn.disabled = true;
    const prevLabel = submitBtn.textContent;
    submitBtn.textContent = "Sending…";

    try {
      if (!isConfigOk) {
        showConfigWarning();
        throw new Error("Configure WEB_APP_URL in js/config.js first.");
      }

      // Use text/plain + JSON body so the browser does not send a CORS preflight (OPTIONS).
      // application/json triggers preflight; Google Apps Script Web Apps often don't answer OPTIONS → "Failed to fetch".
      const res = await fetch(cfg.WEB_APP_URL, {
        method: "POST",
        cache: "no-store",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          name: nameInput.value.trim(),
          sessionId: selectedSessionId,
        }),
      });

      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch (parseErr) {
        throw new Error("Unexpected response from server. Check your Web App deployment.");
      }

      if (!res.ok && !data.error) {
        throw new Error("Request failed (" + res.status + "). Redeploy the Web App and try again.");
      }

      if (data.error) {
        formStatus.textContent = data.error;
        formStatus.className = "form-status form-status--error";
        return;
      }

      if (data.success) {
        await fetchSignups();
        showSuccess(sessionLabel);
      } else {
        throw new Error("Signup could not be completed.");
      }
    } catch (err) {
      var msg = err && err.message ? err.message : "Something went wrong. Please try again.";
      if (msg === "Failed to fetch" || (err && err.name === "TypeError")) {
        msg =
          "Could not reach the signup server. Serve this site over http(s) (do not open index.html as a file from disk), check your connection, and confirm the Web App URL in js/config.js. If it still fails, your network may block script.google.com.";
      }
      formStatus.textContent = msg;
      formStatus.className = "form-status form-status--error";
    } finally {
      submitBtn.disabled = !selectedSessionId;
      submitBtn.textContent = prevLabel;
    }
  });

  nameInput.addEventListener("input", function () {
    if (nameHint.textContent) clearFieldHints();
  });

  if (window.location.protocol === "file:") {
    var fileBanner = document.getElementById("file-protocol-warning");
    if (fileBanner) fileBanner.hidden = false;
  }

  if (!isConfigOk) {
    showConfigWarning();
    sessionsData = {};
    renderSessions();
  } else {
    fetchSignups().catch(function (err) {
      var m = err && err.message ? err.message : "Failed to load signups.";
      if (m === "Failed to fetch" || (err && err.name === "TypeError")) {
        m =
          "Could not load signups (network/CORS). Open this page via a local server (not file://) and check js/config.js.";
      }
      setLoadError(m);
      sessionsData = {};
      renderSessions();
    });
  }
})();
