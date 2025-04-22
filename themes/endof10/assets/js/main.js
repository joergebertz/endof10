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
      if (websiteLang.startsWith(searchString)) {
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
    searchInput.placeholder = "Search...";
    searchInput.addEventListener("input", (event) => {
      const value = event.target.value;
      for (let i = 0; i < searchableList.children.length; i++) {
        const item = searchableList.children[i];
        if (item.innerText.toLowerCase().includes(value.toLowerCase())) {
          item.style.display = "block";
        } else {
          item.style.display = "none";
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
    for (const country of countries) {
      const countryName = regions.of(country.innerText);
      if (countryName) {
        country.innerText = countryName;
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
      el.innerText = "🗣️ " + languages.of(el.innerText);
    }
  }
};

const translateTimes = (locale) => {
  const list = document.getElementsByTagName("time");
  if (list.length > 0) {
    const basicDateTime = {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    };
    const formatterStart = new Intl.DateTimeFormat(locale, {
      ...basicDateTime,
      weekday: "short",
      timeZoneName: "short",
    });
    const formatterEndDate = new Intl.DateTimeFormat(locale, basicDateTime);

    const formatterEndTime = new Intl.DateTimeFormat(locale, {
      hour: "2-digit",
      minute: "2-digit",
    });
    let lastStartDate = null;
    for (const el of list) {
      const value = el.getAttribute("datetime");
      if (!value) continue;
      const isStart = el.classList.contains("startDate");
      let formatter;
      if (isStart) {
        formatter = formatterStart;
        lastStartDate = value;
      } else if (lastStartDate?.startsWith(value.substring(0, 10))) {
        formatter = formatterEndTime;
      } else {
        formatter = formatterEndDate;
      }
      el.innerText = formatter.format(new Date(value));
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
  executeFailSafe(() => translateTimes(locale));
};

if (document.readyState !== "loading") {
  init();
} else {
  document.addEventListener("DOMContentLoaded", init);
}
