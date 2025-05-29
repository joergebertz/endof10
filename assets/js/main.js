const redirectToLanguage = (lang) => {
  const languageLink = document.querySelector('a[hreflang="' + lang + '"]');
  if (languageLink) {
    window.location.href =
      languageLink.href + window.location.search + window.location.hash;
  }
};

const autoredirectOnLanguageMismatch = () => {
  const websiteLang = document
    .getElementsByTagName("html")[0]
    ?.getAttribute("lang");

  // 'lang' is stored when a user clicks on a translation link (see: themes/endof10/layouts/partials/footer.html)
  const storedLang = localStorage.getItem("lang");
  if (websiteLang === storedLang) {
    return;
  } else if (storedLang) {
    redirectToLanguage(storedLang);
    // there is a storedLang, so don't search for browser defaults.t
    return;
  }
  // no stored language, search for first match
  const availableLanguages = new Set();
  document
    .querySelectorAll("a[hreflang]")
    .forEach((e) => availableLanguages.add(e.getAttribute("hreflang")));
  // if ["de-DE-pirat", "en"] is given, first try "de-DE-pirat", then "de-DE", then "de", then "en"
  for (const locale of navigator.languages) {
    const parts = locale.split("-");
    for (let i = parts.length; i > 0; i--) {
      const lang = parts.slice(0, i).join("-");
      if (websiteLang.startsWith(lang)) {
        // already there
        return;
      }
      if (availableLanguages.has(lang)) {
        redirectToLanguage(lang);
        return;
      }
    }
  }
  // the favorite languages are all not supported, keep the current language
};

const addSearch = () => {
  const searchableLists = document.getElementsByClassName("searchable");
  for (const searchableList of searchableLists) {
    const searchInput = document.createElement("input");
    searchInput.type = "text";
    searchInput.placeholder = searchableList.dataset.placeholder;
    searchInput.addEventListener("input", (event) => {
      const value = event.target.value.toLowerCase();
      for (let i = 0; i < searchableList.children.length; i++) {
        const item = searchableList.children[i];
        // innerText behaves differently if an element is displayed,
        // omitting hidden data that we want to include in the
        // search. Thus, set everything to "none" before assesing it.
        item.style.display = "none";
        if (item.innerText.toLowerCase().includes(value)) {
          item.style.display = "block";
        }
      }
    });
    const searchDiv = document.createElement("div");
    searchDiv.className = "search";
    searchDiv.append(searchInput);
    searchableList.parentNode.insertBefore(searchDiv, searchableList);
  }
};

const translateCountries = (locale) => {
  const countries = document.getElementsByClassName("country");
  if (countries.length > 0) {
    const regions = new Intl.DisplayNames(locale, { type: "region" });
    const regionsEN = new Intl.DisplayNames("en", { type: "region" });
    for (const country of countries) {
      const countryCode = country.innerText;
      try {
        const countryName = regions.of(countryCode);
        if (countryName) {
          country.innerText = countryName;
        }
        const countryNameEN = regionsEN.of(countryCode);
        if (countryNameEN && countryNameEN !== countryName) {
          const div = document.createElement("span");
          div.append(`${countryCode} ${countryNameEN}`);
          div.classList.add("searchonly");
          country.append(div);
        }
      } catch (e) {
        console.error(`Failed to load country name for ${countryCode}:`, e);
      }
    }
  }
};

const translateLanguages = (locale) => {
  const list = document.getElementsByClassName("inLanguage");
  if (list.length > 0) {
    const languages = new Intl.DisplayNames(locale, {
      type: "language",
    });
    for (const el of list) {
      const [icon, langcode] = el.innerText.split(" ");
      el.innerText = icon + " " + languages.of(langcode);
    }
  }
};

const executeFailSafe = (func) => {
  try {
    func();
  } catch (error) {
    console.error(error);
  }
};

const init = () => {
  executeFailSafe(() => autoredirectOnLanguageMismatch());
  executeFailSafe(() => addSearch());

  const locale =
    document.getElementsByTagName("html")[0]?.getAttribute("lang") ??
    navigator?.language ??
    "en";
  executeFailSafe(() => translateCountries(locale));
  executeFailSafe(() => translateLanguages(locale));
};

if (document.readyState !== "loading") {
  init();
} else {
  document.addEventListener("DOMContentLoaded", init);
}
