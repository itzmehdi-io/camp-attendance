try {
  var dark = localStorage.getItem("camp-theme") === "dark";
  if (dark) document.documentElement.classList.add("dark");
  // Set the scheme explicitly in both themes. Otherwise native form controls
  // (inputs, autofill, checkboxes) follow the OS preference and can appear dark
  // while the page itself is in light mode.
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
} catch (e) {
  document.documentElement.style.colorScheme = "light";
}
