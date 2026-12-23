(() => {
  const measurementId = "G-WPXHZTXYTJ";
  const storageKey = "pillenpopper.analytics-choice";
  const disabledFlag = "ga-disable-" + measurementId;
  const lifetime = 180 * 24 * 60 * 60 * 1000;
  const footer = document.querySelector("footer .footer-inner") || document.querySelector("footer");
  if (!footer) return;

  const english = document.documentElement.lang === "en";
  const words = english ? {
    title: "Website statistics",
    description: "May we use Google Analytics to measure page visits and where visitors come from? Choosing no has no effect on the waitlist.",
    detail: "If you agree, Google Analytics uses cookies and receives technical visit data. We do not send your waitlist email address. You can change your choice at any time using Website statistics in the footer.",
    accept: "Allow statistics", reject: "Decline statistics", privacy: "Privacy policy",
  } : {
    title: "Webstatistieken",
    description: "Mogen we Google Analytics gebruiken om te meten welke pagina’s worden bezocht en hoe bezoekers ons vinden? Je keuze heeft geen invloed op de wachtlijst.",
    detail: "Bij toestemming gebruikt Google Analytics cookies en ontvangt Google technische bezoekgegevens. Je wachtlijstadres sturen we niet mee. Je kunt je keuze altijd wijzigen via Webstatistieken onderaan de pagina.",
    accept: "Statistieken toestaan", reject: "Statistieken weigeren", privacy: "Privacybeleid",
  };

  function readChoice() {
    try {
      const record = JSON.parse(localStorage.getItem(storageKey));
      return record?.expires > Date.now() ? record.allowed : undefined;
    } catch {
      return undefined;
    }
  }

  function gtag() {
    (window.dataLayer ||= []).push(arguments);
  }

  function startAnalytics() {
    if (window[disabledFlag] === false && document.getElementById("pillenpopper-ga4")) return;
    window[disabledFlag] = false;
    if (document.getElementById("pillenpopper-ga4")) {
      gtag("consent", "update", {analytics_storage: "granted"});
      gtag("event", "page_view");
      return;
    }
    const url = new URL(location.pathname, location.origin);
    const incoming = new URLSearchParams(location.search);
    for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "utm_id"]) {
      const value = incoming.get(key);
      if (value && /^[a-z0-9._~-]{1,120}$/i.test(value)) url.searchParams.set(key, value);
    }
    const referrer = document.referrer ? new URL(document.referrer) : null;
    gtag("consent", "default", {
      analytics_storage: "denied", ad_storage: "denied",
      ad_user_data: "denied", ad_personalization: "denied",
    });
    gtag("consent", "update", {analytics_storage: "granted"});
    gtag("js", new Date());
    gtag("config", measurementId, {
      page_location: url.href,
      page_referrer: referrer ? referrer.origin + referrer.pathname : "",
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    const script = document.createElement("script");
    script.id = "pillenpopper-ga4";
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + measurementId;
    document.head.appendChild(script);
  }

  function stopAnalytics() {
    window[disabledFlag] = true;
    if (!document.getElementById("pillenpopper-ga4")) return;
    gtag("consent", "update", {analytics_storage: "denied"});
    for (const cookie of ["_ga", "_ga_" + measurementId.slice(2)]) {
      document.cookie = cookie + "=; Max-Age=0; Path=/";
      document.cookie = cookie + "=; Max-Age=0; Path=/; Domain=pillenpopper.com";
    }
  }

  const settings = document.createElement("button");
  settings.className = "analytics-settings";
  settings.type = "button";
  settings.textContent = words.title;
  settings.setAttribute("aria-controls", "analytics-choice");
  footer.appendChild(settings);

  const banner = document.createElement("section");
  banner.className = "analytics-choice";
  banner.id = "analytics-choice";
  banner.setAttribute("aria-labelledby", "analytics-title");
  const heading = document.createElement("h2");
  heading.id = "analytics-title";
  heading.textContent = words.title;
  const description = document.createElement("p");
  description.textContent = words.description;
  const detail = document.createElement("p");
  detail.textContent = words.detail + " ";
  const privacy = document.createElement("a");
  privacy.href = "https://coresolutionsglobal.com/" + (english ? "" : "nl/") + "privacy-policy/";
  privacy.textContent = words.privacy;
  detail.appendChild(privacy);

  const actions = document.createElement("div");
  actions.className = "analytics-actions";
  function option(label, allow) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.addEventListener("click", () => {
      try {
        localStorage.setItem(storageKey, JSON.stringify({allowed: allow, expires: Date.now() + lifetime}));
      } catch {
        // The current page still respects the choice when storage is disabled.
      }
      showChoices(false);
      if (allow) startAnalytics(); else stopAnalytics();
      if (openedFromSettings) settings.focus();
    });
    actions.appendChild(button);
    return button;
  }
  const decline = option(words.reject, false);
  option(words.accept, true);
  banner.append(heading, description, detail, actions);
  document.body.appendChild(banner);

  let openedFromSettings = false;
  function showChoices(open) {
    banner.hidden = !open;
    settings.setAttribute("aria-expanded", String(open));
  }
  settings.addEventListener("click", () => {
    openedFromSettings = true;
    showChoices(banner.hidden);
    if (!banner.hidden) decline.focus();
  });
  const choice = readChoice();
  showChoices(choice === undefined);
  if (choice === true) startAnalytics(); else stopAnalytics();
  window.addEventListener("storage", (event) => {
    if (event.key !== storageKey) return;
    const current = readChoice();
    showChoices(current === undefined);
    if (current === true) startAnalytics(); else stopAnalytics();
  });
})();
