/* Reveal the chapter menu on hover, or open it explicitly on touch and keyboard. */
export function setupNavigation(onLayoutChange) {
  const sidebar = document.getElementById("sidebar");
  const button = document.getElementById("menu-toggle");
  const edge = document.querySelector(".sidebar-reveal");
  let opened = false;
  let pinned = false;
  let timer;
  document.body.classList.add("has-reveal-nav");

  function open() {
    clearTimeout(timer);
    if (opened) return;
    opened = true;
    sidebar.inert = false;
    sidebar.removeAttribute("aria-hidden");
    sidebar.classList.add("is-open");
    document.body.classList.add("navigation-open");
    button.setAttribute("aria-expanded", "true");
    button.setAttribute("aria-label", "Close chapter menu");
    onLayoutChange();
    if (innerWidth < 1000) window.scrollTo({ top: 0, behavior: "instant" });
  }
  function close() {
    clearTimeout(timer);
    if (!opened && sidebar.inert) return;
    if (sidebar.contains(document.activeElement)) button.focus();
    opened = pinned = false;
    sidebar.classList.remove("is-open");
    document.body.classList.remove("navigation-open");
    sidebar.inert = true;
    sidebar.setAttribute("aria-hidden", "true");
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-label", "Open chapter menu");
    onLayoutChange();
  }
  function leave() {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (
        !pinned &&
        !sidebar.matches(":hover") &&
        !button.matches(":hover") &&
        !sidebar.contains(document.activeElement)
      )
        close();
    }, 180);
  }
  for (const target of [edge, button, sidebar]) {
    target.addEventListener("pointerenter", (event) => {
      // A stacked menu must wait for the click so it cannot move the button mid-click.
      if (event.pointerType !== "touch" && innerWidth >= 1000) open();
    });
    target.addEventListener("pointerleave", leave);
  }
  sidebar.addEventListener("focusin", open);
  sidebar.addEventListener("focusout", leave);
  button.addEventListener("click", () => {
    if (opened && pinned) close();
    else {
      pinned = true;
      open();
      sidebar.querySelector("a").focus({ preventScroll: true });
    }
  });
  document.addEventListener("click", (event) => {
    if (event.target.closest(".contents a,.brand")) close();
    else if (!event.target.closest("#sidebar,#menu-toggle")) close();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && opened) {
      close();
      if (!document.querySelector("dialog[open]"))
        button.focus({ preventScroll: true });
    }
  });
  close();
  return { open, close };
}
