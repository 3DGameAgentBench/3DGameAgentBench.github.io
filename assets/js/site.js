import { initMotion } from "./motion.js?v=home-controls-20261031";

const $ = selector => document.querySelector(selector);
const icon = name => `<svg aria-hidden="true"><use href="#i-${name}"/></svg>`;
if (document.querySelector(".hero")) {
  const legacy = {
    "#explore": "#leaderboard",
    "#approach": "#highlights",
    "#advisors": "./team.html",
    "#team": "./team.html",
    "#contribute": "./contribute.html",
    "#citation": "./citation.html",
  };
  const redirectLegacy = () => {
    if (legacy[location.hash]) location.replace(legacy[location.hash]);
  };
  redirectLegacy();
  addEventListener("hashchange", redirectLegacy);
}
// Clicking the brand mark shows an enlarged copy of the logo. The mark sits
// inside the home link, so swallow that one click and keep the wordmark link.
const logoZoomTargets = document.querySelectorAll("[data-logo-zoom]");
if (logoZoomTargets.length) {
  const dialog = document.createElement("div");
  dialog.className = "logo-zoom";
  dialog.hidden = true;
  dialog.setAttribute("role", "dialog");
  dialog.setAttribute("aria-modal", "true");
  dialog.setAttribute("aria-label", "3DGameAgentBench logo");
  dialog.innerHTML = `<button class="logo-zoom-close" type="button" aria-label="Close logo view">
      <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 6 12 12M6 18 18 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
    </button><div class="logo-zoom-art" aria-hidden="true"></div>`;
  document.body.append(dialog);
  const art = dialog.querySelector(".logo-zoom-art");
  const closeButton = dialog.querySelector(".logo-zoom-close");
  let opener;
  const close = () => {
    dialog.hidden = true;
    document.documentElement.classList.remove("is-logo-zoomed");
    opener?.focus({ preventScroll: true });
  };
  const open = source => {
    const glyph = source.querySelector("svg, img");
    if (!glyph) return;
    const copy = glyph.cloneNode(true);
    copy.removeAttribute("width");
    copy.removeAttribute("height");
    copy.removeAttribute("loading");
    art.classList.toggle("is-bitmap", glyph.tagName === "IMG");
    art.replaceChildren(copy);
    dialog.setAttribute("aria-label", glyph.getAttribute("alt") || "3DGameAgentBench logo");
    dialog.hidden = false;
    document.documentElement.classList.add("is-logo-zoomed");
    opener = source;
    closeButton.focus({ preventScroll: true });
  };
  for (const target of logoZoomTargets) {
    target.addEventListener("click", event => {
      // Keep an enclosing link from navigating when the logo itself is clicked.
      event.preventDefault();
      event.stopPropagation();
      open(target);
    });
  }
  closeButton.addEventListener("click", close);
  dialog.addEventListener("click", event => {
    if (event.target === dialog) close();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !dialog.hidden) close();
  });
}

// Header GitHub and Paper icons are not published yet: show a short notice
// instead of navigating, and keep the message in a live region for screen readers.
const comingSoon = document.querySelectorAll("[data-coming-soon]");
if (comingSoon.length) {
  const notice = document.createElement("span");
  notice.className = "coming-soon-notice";
  notice.setAttribute("role", "status");
  notice.setAttribute("aria-live", "polite");
  document.body.append(notice);
  let reset;
  const phrase = () => document.documentElement.lang === "zh-CN"
    ? { template: label => `${label}即将上线。`, fallback: "该链接" }
    : { template: label => `${label} is coming soon.`, fallback: "This link" };
  const announce = (button, event) => {
    event.preventDefault();
    clearTimeout(reset);
    const words = phrase();
    notice.textContent = words.template(button.dataset.label || words.fallback);
    const rect = button.getBoundingClientRect();
    const x = Math.min(Math.max(12, Math.round(rect.right - 190)), Math.max(12, window.innerWidth - 220));
    const y = rect.bottom + 48 > window.innerHeight
      ? Math.max(12, Math.round(rect.top - 44))
      : Math.round(rect.bottom + 8);
    notice.style.setProperty("--notice-x", `${x}px`);
    notice.style.setProperty("--notice-y", `${y}px`);
    notice.classList.add("is-visible");
    reset = setTimeout(() => notice.classList.remove("is-visible"), 2400);
  };
  // Resolve the notice label from the active language, so switching to Chinese
  // after load still yields Chinese copy.
  const labelFor = button => {
    const key = button.dataset.i18nLabel;
    const table = document.documentElement.lang === "zh-CN" ? "zh" : "en";
    const copy = globalThis.__siteI18n?.copy?.[table]?.[key];
    return copy || button.getAttribute("aria-label")?.replace(/, coming soon$/, "").replace(/，即将上线$/, "") || "";
  };
  for (const button of comingSoon) {
    button.addEventListener("click", event => {
      button.dataset.label = labelFor(button);
      announce(button, event);
    });
  }
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && notice.classList.contains("is-visible")) {
      notice.classList.remove("is-visible");
    }
  });
}

const menu = $("#menu-toggle");
if (menu) {
  const closeMenu = () => {
    $("#navigation").classList.remove("is-open");
    menu.setAttribute("aria-expanded", "false");
    menu.setAttribute("aria-label", "Open navigation");
    menu.innerHTML = icon("menu");
  };
  menu.addEventListener("click", () => {
    const open = menu.getAttribute("aria-expanded") !== "true";
    $("#navigation").classList.toggle("is-open", open);
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    menu.innerHTML = icon(open ? "close" : "menu");
    if (open) $("#navigation a")?.focus({ preventScroll: true });
  });
  document.querySelectorAll("#navigation a, .header-actions .nav-github").forEach(link => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
      closeMenu();
      menu.focus({ preventScroll: true });
    }
  });
  matchMedia("(min-width: 961px)").addEventListener("change", closeMenu);
}

const copyCitation = $("#copy-citation");
if (copyCitation) {
  let reset;
  copyCitation.hidden = false;
  copyCitation.addEventListener("click", async () => {
    const code = $("#citation-bibtex");
    const label = $("#copy-citation-label");
    const status = $("#citation-copy-status");
    clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(`${code.textContent.trim()}\n`);
      label.textContent = "Copied";
      status.textContent = "BibTeX copied.";
      reset = setTimeout(() => { label.textContent = "Copy BibTeX"; status.textContent = ""; }, 2200);
    } catch {
      code.parentElement.focus({ preventScroll: true });
      const range = document.createRange(); range.selectNodeContents(code);
      const selection = getSelection(); selection.removeAllRanges(); selection.addRange(range);
      label.textContent = "Copy BibTeX";
      status.textContent = "Entry selected. Press Ctrl+C or ⌘C to copy.";
    }
  });
}

// Keep the native email link usable without JS; offer browser alternatives when
// an embedded browser or an unconfigured mail handler cannot open a composer.
const contact = $('.site-footer a[href^="mailto:"]');
if (contact) {
  const email = contact.getAttribute("href").slice("mailto:".length);
  const wrapper = document.createElement("span");
  wrapper.className = "footer-contact";
  contact.before(wrapper);
  wrapper.append(contact);

  const panel = document.createElement("span");
  panel.id = "contact-options";
  panel.className = "contact-options";
  panel.hidden = true;
  panel.setAttribute("role", "group");
  panel.setAttribute("aria-label", "Email 3DGameAgentBench");
  panel.innerHTML = `<span class="contact-caption">Get in touch</span>
    <a class="contact-address"></a>
    <span class="contact-actions"><a class="contact-gmail" target="_blank" rel="noopener noreferrer">Open Gmail ${icon("north")}</a><button class="contact-copy" type="button">Copy email</button></span>
    <span class="contact-status" role="status"></span>`;
  wrapper.append(panel);
  const address = panel.querySelector(".contact-address");
  address.href = contact.href;
  address.textContent = email;
  address.title = "Open your email app";
  panel.querySelector(".contact-gmail").href = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`;
  contact.setAttribute("aria-controls", panel.id);
  contact.setAttribute("aria-expanded", "false");
  const positionPanel = () => {
    panel.style.setProperty("--contact-offset", "0px");
    const rect = panel.getBoundingClientRect();
    const left = Math.max(16, Math.min(contact.getBoundingClientRect().right - rect.width, innerWidth - rect.width - 16));
    panel.style.setProperty("--contact-offset", `${left - rect.left}px`);
  };
  const closeContact = () => {
    panel.hidden = true;
    contact.setAttribute("aria-expanded", "false");
  };
  contact.addEventListener("click", event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    // Deliberately do not preventDefault: Contact still invokes mailto.
    panel.hidden = false;
    contact.setAttribute("aria-expanded", "true");
    positionPanel();
  });
  document.addEventListener("click", event => {
    if (!wrapper.contains(event.target)) closeContact();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !panel.hidden) {
      closeContact();
      contact.focus({ preventScroll: true });
    }
  });
  wrapper.addEventListener("focusout", event => {
    if (event.relatedTarget && !wrapper.contains(event.relatedTarget)) closeContact();
  });
  addEventListener("resize", () => { if (!panel.hidden) positionPanel(); });
  const copy = panel.querySelector(".contact-copy");
  const status = panel.querySelector(".contact-status");
  let resetContact;
  copy.addEventListener("click", async () => {
    clearTimeout(resetContact);
    try {
      await navigator.clipboard.writeText(email);
      copy.textContent = "Copied";
      status.textContent = "Email copied.";
      resetContact = setTimeout(() => { copy.textContent = "Copy email"; status.textContent = ""; }, 2200);
    } catch {
      copy.textContent = "Copy email";
      address.focus({ preventScroll: true });
      const range = document.createRange(); range.selectNodeContents(address);
      const selection = getSelection(); selection.removeAllRanges(); selection.addRange(range);
      status.textContent = "Email selected. Copy it to your clipboard.";
    }
  });
}
initMotion();

if (document.body.classList.contains("home-page")) {
  // Leaderboard and motion modules only load when their markup is on the page.
  if (document.querySelector("#leaderboard .plot-table")) {
    import("./leaderboard.js?v=single-board-20261127").then(({ initLeaderboard }) => initLeaderboard());
  }
  if (document.querySelector(".home-page .track-panel")) {
    import("./home-motion.js?v=script-media-20261128").then(({ initHomeMotion }) => initHomeMotion());
  }
}
