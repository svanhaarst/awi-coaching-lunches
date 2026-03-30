/**
 * AWI Women Coaching Lunches — frontend configuration
 *
 * EDIT HERE:
 * - WEB_APP_URL: Paste your deployed Google Apps Script Web App URL (ends with /exec).
 * - HERO_IMAGE: Path to your banner image (replace assets/hero.jpg with your file).
 * - SESSIONS / MAX_SLOTS: Must match Code.gs in google-apps-script/Code.gs
 */
window.AWI_CONFIG = {
  /** @type {string} Your deployed Web App URL from Apps Script → Deploy → Web app */
  WEB_APP_URL: "https://script.google.com/macros/s/AKfycbxk-mg0Dqg_9IiaGdZHaPxvWVmu1Pv44A0oTtOQ0L5e-YG7uM4p7Yero4ny-3tGkwzv/exec",

  /** @type {string} Hero/banner — use a real image file (.jpg, .png, .gif, .webp). Extension must match format. */
  HERO_IMAGE: "assets/hero.gif",

  /**
   * Session list — edit dates/labels here (keep sessionId in sync with google-apps-script/Code.gs)
   * @type {{ sessionId: string, label: string, dateLine: string }[]}
   */
  SESSIONS: [
    { sessionId: "2026-05-29", label: "Spring session", dateLine: "Friday 29 May · 12:00–13:00" },
    { sessionId: "2026-09-18", label: "Autumn session", dateLine: "Friday 18 September · 12:00–13:00" },
    { sessionId: "2026-11-27", label: "Late autumn session", dateLine: "Friday 27 November · 12:00–13:00" },
  ],

  /** Max participants per session — must match MAX_PER_SESSION in Code.gs */
  MAX_SLOTS: 5,
};
