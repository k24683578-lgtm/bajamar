(() => {
  const $$ = (s) => document.querySelectorAll(s);
  const HTML_LANG = { es: "es", pt: "pt-PT", zh: "zh-Hant-TW" };
  const VIDEO = { es: "assets/ad-es.mp4", pt: "assets/ad-es.mp4", zh: "assets/ad-zh.mp4" };
  const KEY = "bajamar-lang";
  const video = document.getElementById("ad");

  // 瀏覽器若禁止儲存，網站仍可正常使用
  const store = {
    get() { try { return localStorage.getItem(KEY); } catch { return null; } },
    set(v) { try { localStorage.setItem(KEY, v); } catch { /* 略過 */ } },
  };

  function setLang(lang) {
    const t = window.I18N[lang];
    document.documentElement.lang = HTML_LANG[lang];
    document.title = t["meta.title"];
    document.querySelector('meta[name="description"]').content = t["meta.desc"];
    document.querySelector('meta[property="og:title"]').content = t["meta.title"];
    document.querySelector('meta[property="og:description"]').content = t["meta.desc"];
    $$("[data-i18n]").forEach((el) => { el.textContent = t[el.dataset.i18n].replaceAll("|", "\u200B"); });
    $$("[data-alt]").forEach((el) => { el.alt = t[el.dataset.alt]; });
    $$("[data-label]").forEach((el) => el.setAttribute("aria-label", t[el.dataset.label]));
    $$("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    if (video.getAttribute("src") !== VIDEO[lang]) {
      video.pause();
      video.src = VIDEO[lang];
    }
  }

  function firstLang() {
    const saved = store.get();
    if (saved && Object.hasOwn(window.I18N, saved)) return saved;
    const browser = (navigator.language || "").slice(0, 2).toLowerCase();
    return browser === "pt" || browser === "zh" ? browser : "es";
  }

  $$("[data-lang]").forEach((b) => b.addEventListener("click", () => {
    setLang(b.dataset.lang);
    store.set(b.dataset.lang);
  }));
  setLang(firstLang());

  // 示範視窗
  const modal = document.getElementById("modal");
  $$("[data-book]").forEach((b) => b.addEventListener("click", () => modal.showModal()));
  document.getElementById("modal-close").addEventListener("click", () => modal.close());
  modal.addEventListener("click", (e) => { if (e.target === modal) modal.close(); });

  // 手機選單
  const burger = document.querySelector(".burger");
  const menu = document.getElementById("menu");
  const toggle = (open) => {
    menu.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
  };
  burger.addEventListener("click", () => toggle(!menu.classList.contains("open")));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) toggle(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") toggle(false); });

  // 導覽列的預約按鈕：內容裡的大按鈕都看不到時才出現
  const nav = document.querySelector(".nav");
  const navBook = nav.querySelector("[data-book]");
  if ("IntersectionObserver" in window) {
    const seen = new Set();
    let watcher, navHeight;
    const watch = () => {
      if (nav.offsetHeight === navHeight) return;
      navHeight = nav.offsetHeight;
      if (watcher) watcher.disconnect();
      seen.clear();
      // 扣掉導覽列的高度，被它蓋住的按鈕算看不到
      watcher = new IntersectionObserver((entries) => {
        entries.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
        navBook.classList.toggle("away", seen.size > 0);
      }, { rootMargin: `-${navHeight}px 0px 0px 0px` });
      $$("main [data-book]").forEach((b) => watcher.observe(b));
    };
    watch();
    window.addEventListener("resize", watch);
  } else {
    navBook.classList.remove("away");
  }

  // 捲動淡入
  if ("IntersectionObserver" in window) {
    document.documentElement.classList.add("anim");
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { threshold: 0.12 });
    $$(".reveal").forEach((el) => io.observe(el));
  }
})();
