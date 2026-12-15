// Loaded in <head> so the saved theme applies before the first paint.
(function () {
  var root = document.documentElement;
  var media = window.matchMedia("(prefers-color-scheme: dark)");

  function saved() {
    try { return localStorage.getItem("theme"); } catch (e) { return null; }
  }

  function current() {
    return root.dataset.theme || (media.matches ? "dark" : "light");
  }

  var stored = saved();
  if (stored === "light" || stored === "dark") root.dataset.theme = stored;

  function label(button) {
    var next = current() === "dark" ? "light" : "dark";
    button.setAttribute("aria-label", "Use the " + next + " theme");
  }

  document.addEventListener("DOMContentLoaded", function () {
    var button = document.querySelector(".theme-toggle");
    var heroSource = document.querySelector(".hero-picture source");

    function update() {
      if (button) label(button);
      // Respect a saved/manual choice as well as the system colour scheme.
      if (heroSource) heroSource.media = current() === "dark" ? "(prefers-color-scheme: dark)" : "not all";
    }

    update();
    media.addEventListener("change", update);
    if (!button) return;
    button.addEventListener("click", function () {
      var next = current() === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      try { localStorage.setItem("theme", next); } catch (e) {}
      update();
    });
  });
})();
