(() => {
  const selector = "form[data-waitlist-form]";
  const hosts = new Set(["pillenpopper.com", "coresolutionsglobal.com"]);
  const isPillenPopper = location.hostname === "pillenpopper.com";
  const gaId = isPillenPopper ? "G-WPXHZTXYTJ" : "G-MBPRCG2KGY";
  const campaignCode = "pp_flyer_01";
  const fields = {
    nl: { source: "entry.138118030", entry: "entry.1016761722", campaign: "entry.1247732198" },
    en: { source: "entry.353374286", entry: "entry.13240115", campaign: "entry.2047515639" },
  };
  const entryToken = /^(pp|csg)_(home|portfolio|landing)_(header|footer|content)_(nl|en)$/;
  const waitlistHash = /^#(wachtlijst|waitlist|wachtlijst-onderaan|waitlist-bottom|updates|updates-top)$/;
  const expiresIn = 30 * 60 * 1000;
  const memory = {};
  const viewing = new Set();
  const viewed = new WeakSet();
  const started = new WeakSet();

  function save(key, value) {
    const record = { value, expires: Date.now() + expiresIn };
    memory[key] = record;
    try {
      sessionStorage.setItem("pp.waitlist." + key, JSON.stringify(record));
    } catch {}
  }

  function get(key) {
    let record = memory[key];
    try {
      record = JSON.parse(sessionStorage.getItem("pp.waitlist." + key)) || record;
    } catch {}
    return record?.expires > Date.now() ? record.value : undefined;
  }

  function route(url) {
    return url.pathname.replace(/\/$/, "") || "/";
  }

  function landing(url) {
    return /\/portfolio\/pillenpopper\/(wachtlijst|waitlist)\/?$/.test(url.pathname);
  }

  function isFlyer(params) {
    return params.get("pp_campaign") === campaignCode ||
      (params.get("utm_source") === "spierziekten_nederland" &&
       params.get("utm_medium") === "print" &&
       params.get("utm_campaign") === "wachtlijst" &&
       params.get("utm_content") === "helpdesk_hulpmiddelen_flyer");
  }

  function rememberArrival() {
    const url = new URL(location.href);
    if (isFlyer(url.searchParams)) save("campaign", campaignCode);
    const entry = url.searchParams.get("pp_entry");
    if (entry && entryToken.test(entry)) {
      save("entry", { code: entry, route: route(url), anchor: url.hash });
    }
  }

  function entryFor(form) {
    const entry = get("entry");
    if (!entry || entry.route !== route(new URL(location.href))) return "direct";
    if (entry.anchor && entry.anchor !== "#" + form.dataset.waitlistAnchor) return "direct";
    return entry.code;
  }

  function hidden(form, name, value) {
    const existing = form.elements.namedItem(name);
    if (existing) {
      existing.value = value;
      return;
    }
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = name;
    input.value = value;
    form.appendChild(input);
  }

  function updateFields(form) {
    const f = fields[form.dataset.waitlistLocale];
    if (!f) return;
    hidden(form, f.source, form.dataset.waitlistForm);
    hidden(form, f.entry, entryFor(form));
    hidden(form, f.campaign, get("campaign") || "");
  }

  function send(name, form, entry) {
    if (!Array.isArray(window.dataLayer) || window["ga-disable-" + gaId] === true) return;
    const params = {
      send_to: gaId,
      waitlist_entry: entry || (form ? entryFor(form) : "direct"),
    };
    if (form) params.waitlist_form = form.dataset.waitlistForm;
    const campaign = get("campaign");
    if (campaign) params.waitlist_campaign = campaign;
    function gtag() { window.dataLayer.push(arguments); }
    gtag("event", name, params);
  }

  function findForm(id) {
    if (!id) return null;
    const region = document.getElementById(id);
    return region?.matches(selector) ? region : region?.querySelector(selector);
  }

  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting, intersectionRatio } of entries) {
      if (!isIntersecting || intersectionRatio < 0.5 || viewed.has(target)) continue;
      viewed.add(target);
      observer.unobserve(target);
      viewing.delete(target);
      send("waitlist_view", target);
    }
  }, { threshold: 0.5 });

  function scan() {
    if (get("campaign")) {
      document.querySelectorAll("a[hreflang], a[lang]").forEach((link) => {
        const to = new URL(link.href, location.href);
        if (!hosts.has(to.hostname) || to.protocol !== "https:" || to.searchParams.has("pp_campaign")) return;
        to.searchParams.set("pp_campaign", campaignCode);
        link.href = to.href;
      });
    }
    for (const observed of viewing) {
      if (observed.isConnected) continue;
      observer.unobserve(observed);
      viewing.delete(observed);
    }
    document.querySelectorAll(selector).forEach((form) => {
      if (viewed.has(form) || viewing.has(form)) return;
      viewing.add(form);
      updateFields(form);
      observer.observe(form);
    });
  }

  function sourceCode(link) {
    if (link.dataset.waitlistCta) return link.dataset.waitlistCta;
    const region = link.closest("header") ? "header" : link.closest("footer") ? "footer" : "content";
    return [
      isPillenPopper ? "pp" : "csg",
      isPillenPopper ? "home" : landing(location) ? "landing" : "portfolio",
      region,
      document.documentElement.lang === "nl" ? "nl" : "en",
    ].join("_");
  }

  document.addEventListener("click", (event) => {
    const link = event.target instanceof Element && event.target.closest("a[href]");
    if (!link || link.hasAttribute("download")) return;
    const to = new URL(link.href, location.href);
    if (!hosts.has(to.hostname) || to.protocol !== "https:") return;
    const from = new URL(location.href);
    const sameOrigin = from.origin === to.origin;
    const onlyAnchor = sameOrigin && route(to) === route(from) && !!to.hash;
    const campaign = get("campaign");
    if (campaign && !sameOrigin && (to.hostname === "pillenpopper.com" || to.pathname.includes("/portfolio/pillenpopper"))) {
      to.searchParams.set("pp_campaign", campaign);
    }
    const cta = !!link.dataset.waitlistCta || waitlistHash.test(to.hash) ||
      (landing(to) && to.pathname !== from.pathname && !link.hasAttribute("hreflang"));
    if (cta) {
      const code = sourceCode(link);
      if (sameOrigin) save("entry", { code, route: route(to), anchor: to.hash });
      else to.searchParams.set("pp_entry", code);
      send("waitlist_cta_click", onlyAnchor ? findForm(to.hash.slice(1)) : null, code);
      if (onlyAnchor) {
        const form = findForm(to.hash.slice(1));
        if (form) updateFields(form);
      }
    }
    if (!sameOrigin && to.href !== link.href) link.href = to.href;
  }, true);

  document.addEventListener("input", (event) => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || input.name !== "emailAddress") return;
    const form = input.form;
    if (!form?.matches(selector) || started.has(form)) return;
    started.add(form);
    send("waitlist_start", form);
  });

  document.addEventListener("submit", (event) => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || !form.matches(selector)) return;
    updateFields(form);
    send("waitlist_submit", form);
  }, true);

  rememberArrival();
  scan();
  window.addEventListener("pageshow", () => document.querySelectorAll(selector).forEach(updateFields));
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
})();
