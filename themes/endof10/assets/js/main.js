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
};

if (document.readyState !== "loading") {
  init();
} else {
  document.addEventListener("DOMContentLoaded", init);
}
