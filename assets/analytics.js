(() => {
  const measurementId = "G-WPXHZTXYTJ";
  const preference = "pillenpopper.analytics-opt-out";
  const previousPreference = "pillenpopper.analytics-choice";
  const disabledFlag = "ga-disable-" + measurementId;
  const footer = document.querySelector("footer .footer-inner") || document.querySelector("footer");
  const isEnglish = document.documentElement.lang === "en";
  const settings = document.createElement("button");
  const words = isEnglish
    ? ["Turn off website statistics", "Turn on website statistics"]
    : ["Webstatistieken uitzetten", "Webstatistieken aanzetten"];
  let sessionPreference;

  function optedOut() {
    if (sessionPreference !== undefined) return sessionPreference;
    try {
      if (localStorage.getItem(preference) === "true") return true;
      const previous = JSON.parse(localStorage.getItem(previousPreference));
      return previous?.allowed === false && previous.expires > Date.now();
    } catch {
      return false;
    }
  }

  function expireOldCookies() {
    for (const cookie of ["_ga", "_ga_" + measurementId.slice(2)]) {
      document.cookie = cookie + "=; Max-Age=0; Path=/";
      document.cookie = cookie + "=; Max-Age=0; Path=/; Domain=pillenpopper.com";
    }
  }

  function sendPageView() {
    if (document.getElementById("pillenpopper-ga4")) return;
    const url = new URL(location.pathname, location.origin);
    const incoming = new URLSearchParams(location.search);
    for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "utm_id"]) {
      const value = incoming.get(key);
      if (value && /^[a-z0-9._~-]{1,120}$/i.test(value)) url.searchParams.set(key, value);
    }
    const referrer = document.referrer ? new URL(document.referrer) : null;
    window.dataLayer ||= [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag("consent", "default", {
      ad_storage: "denied",
      ad_user_data: "denied", ad_personalization: "denied",
    });
    gtag("set", "ads_data_redaction", true);
    gtag("set", "url_passthrough", false);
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

  function sync() {
    const off = optedOut();
    window[disabledFlag] = off;
    settings.textContent = words[Number(off)];
    if (off) expireOldCookies();
    else sendPageView();
  }

  settings.type = "button";
  settings.className = "analytics-settings";
  settings.addEventListener("click", () => {
    const off = !optedOut();
    try {
      if (off) localStorage.setItem(preference, "true");
      else localStorage.removeItem(preference);
      localStorage.removeItem(previousPreference);
      sessionPreference = undefined;
    } catch {
      sessionPreference = off;
    }
    sync();
  });
  if (footer) {
    const policy = document.createElement("a");
    policy.href = "https://coresolutionsglobal.com/" + (isEnglish ? "" : "nl/") + "cookie-policy/#website-analytics";
    policy.textContent = isEnglish ? "Cookie Policy" : "Cookiebeleid";
    footer.append(settings, policy);
  }
  window.addEventListener("storage", (event) => {
    if (event.key === preference || event.key === null) sync();
  });
  sync();
})();

(() => {
  const attribution = document.createElement("script");
  attribution.src = "/assets/waitlist-attribution.js?v=1";
  document.head.appendChild(attribution);
})();
