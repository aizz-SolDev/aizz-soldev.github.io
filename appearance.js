(() => {
  const root = document.documentElement;
  const themeToggle = document.querySelector("[data-theme-toggle]");
  const languageButtons = document.querySelectorAll("[data-language]");
  let language = localStorage.getItem("aizz-language") === "en" ? "en" : "id";

  function applyLanguage(nextLanguage) {
    language = nextLanguage === "en" ? "en" : "id";
    root.lang = language;
    localStorage.setItem("aizz-language", language);

    document.querySelectorAll("[data-copy-id][data-copy-en]").forEach((element) => {
      element.textContent = element.getAttribute(language === "en" ? "data-copy-en" : "data-copy-id");
    });
    document.querySelectorAll("[data-aria-id][data-aria-en]").forEach((element) => {
      element.setAttribute("aria-label", element.getAttribute(language === "en" ? "data-aria-en" : "data-aria-id"));
    });
    document.querySelectorAll("[data-placeholder-id][data-placeholder-en]").forEach((element) => {
      element.setAttribute("placeholder", element.getAttribute(language === "en" ? "data-placeholder-en" : "data-placeholder-id"));
    });
    languageButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.language === language));
    });

    if (themeToggle) {
      themeToggle.setAttribute("aria-label", language === "en" ? "Toggle light or dark theme" : "Ganti tema terang atau gelap");
      themeToggle.title = language === "en" ? "Toggle theme" : "Ganti tema";
    }
    document.dispatchEvent(new CustomEvent("site-language-change", { detail: { language } }));
  }

  function applyTheme(theme) {
    const nextTheme = theme === "light" ? "light" : "dark";
    root.dataset.theme = nextTheme;
    localStorage.setItem("aizz-theme", nextTheme);
    if (themeToggle) themeToggle.setAttribute("aria-pressed", String(nextTheme === "light"));
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.content = nextTheme === "light" ? "#eef4f7" : "#09131b";
  }

  languageButtons.forEach((button) => {
    button.addEventListener("click", () => applyLanguage(button.dataset.language));
  });
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      applyTheme(root.dataset.theme === "light" ? "dark" : "light");
    });
  }

  applyTheme(localStorage.getItem("aizz-theme"));
  applyLanguage(language);
})();
