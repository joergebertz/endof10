const init = () => {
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

  const countries = document.getElementsByClassName("country");
  if (countries.length > 0) {
    const locale =
      document.getElementsByTagName("html")[0]?.getAttribute("lang") ?? "en";
    const regions = new Intl.DisplayNames(locale, { type: "region" });
    for (const country of countries) {
      const countryName = regions.of(country.innerText);
      if (countryName) {
        country.innerText = countryName;
      }
    }
  }
};

if (document.readyState !== "loading") {
  init();
} else {
  document.addEventListener("DOMContentLoaded", init);
}
