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
    if (!button) return;
    label(button);
    media.addEventListener("change", function () { label(button); });
    button.addEventListener("click", function () {
      var next = current() === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      try { localStorage.setItem("theme", next); } catch (e) {}
      label(button);
    });
  });
})();
