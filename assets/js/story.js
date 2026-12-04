/* Show one question at a time, while preserving links and browser history. */
export function setupStory(onChange) {
  const panels = [...document.querySelectorAll("#story-stage > [data-chapter]")];
  const ids = panels.map((panel) => panel.id);
  const links = [...document.querySelectorAll(".contents a")];
  const previous = document.getElementById("story-prev");
  const next = document.getElementById("story-next");
  const cue = document.getElementById("story-cue");
  const pagination = next.closest("nav");
  let active = "overview";
  document.body.classList.add("guided-story");
  history.scrollRestoration = "manual";

  function select(id, { push = false, focus = false, notify = true } = {}) {
    if (!ids.includes(id)) return;
    active = id;
    panels.forEach((panel) => {
      panel.hidden = panel.id !== id;
      panel.inert = panel.hidden;
      panel.classList.remove("stage-enter");
    });
    const panel = document.getElementById(id);
    // Restart only the entrance transition; the question never advances on its own.
    void panel.offsetWidth;
    panel.classList.add("stage-enter");
    const index = ids.indexOf(id);
    const position = index ? `Question ${index} of 6` : "Overview";
    document.getElementById("chapter-position").textContent = position;
    pagination.hidden = index === 0;
    next.querySelector(".direction-label").textContent = index === ids.length - 1 ? "Back to overview" : "Next question";
    cue.hidden = index === ids.length - 1;
    links.forEach((link) => {
      if (link.hash === "#" + id) link.setAttribute("aria-current", "step");
      else link.removeAttribute("aria-current");
    });
    document.body.dataset.chapter = id;
    if (push && location.hash !== "#" + id)
      history.pushState(null, "", "#" + id);
    if (notify) onChange(id);
    window.scrollTo({ top: 0, behavior: "instant" });
    if (focus) {
      const heading = panel.querySelector(".chapter-question, h1");
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }
  previous.addEventListener("click", () =>
    select(ids[Math.max(0, ids.indexOf(active) - 1)], {
      push: true,
      focus: true,
    }),
  );
  function advance() {
    select(ids[(ids.indexOf(active) + 1) % ids.length], {
      push: true,
      focus: true,
    });
  }
  next.addEventListener("click", advance);
  cue.addEventListener("click", advance);
  setupScrollAdvance(cue);
  document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (
      !link ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const id = link.hash.slice(1);
    if (!ids.includes(id)) return;
    event.preventDefault();
    select(id, { push: true, focus: true });
  });
  function restore() {
    const id = location.hash.slice(1);
    if (id === active) return;
    if (ids.includes(id)) select(id, { focus: true });
    else if (!id) select("overview", { focus: true });
  }
  window.addEventListener("popstate", restore);
  window.addEventListener("hashchange", restore);
  select(
    ids.includes(location.hash.slice(1)) ? location.hash.slice(1) : "overview",
    { notify: false },
  );
  return { current: () => active };
}

function setupScrollAdvance(cue) {
  const minimumDistance = 64;
  let wheelDistance = 0;
  let wheelTimer;
  let advancedWithWheel = false;
  let touchStart;

  function canAdvance(target) {
    if (document.body.dataset.ready !== "true" || !cue.getClientRects().length) {
      return false;
    }
    if (!(target instanceof Element) || document.querySelector("dialog[open]") ||
        target.closest("#sidebar, .table-scroll, input, select, textarea, [contenteditable]")) {
      return false;
    }
    const page = document.scrollingElement;
    return page.scrollHeight - page.clientHeight - page.scrollTop <= 3;
  }

  window.addEventListener("wheel", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey ||
        Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;

    // Wait for the trackpad's momentum to end before accepting another turn.
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => {
      advancedWithWheel = false;
      wheelDistance = 0;
    }, 220);

    if (event.deltaY <= 0) {
      wheelDistance = 0;
      return;
    }
    if (advancedWithWheel) {
      event.preventDefault();
      return;
    }
    if (!canAdvance(event.target)) {
      wheelDistance = 0;
      return;
    }
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
    wheelDistance += event.deltaY * unit;
    if (wheelDistance < minimumDistance) return;

    event.preventDefault();
    advancedWithWheel = true;
    cue.click();
  }, { passive: false });

  // A swipe that starts before the bottom should only scroll the current page.
  window.addEventListener("touchstart", (event) => {
    touchStart = event.touches.length === 1 && canAdvance(event.target)
      ? event.touches[0]
      : null;
  }, { passive: true });
  window.addEventListener("touchmove", (event) => {
    if (!touchStart || event.touches.length !== 1 || !canAdvance(event.target)) return;
    const { clientX, clientY } = event.touches[0];
    if (touchStart.clientY - clientY > Math.abs(touchStart.clientX - clientX)) {
      event.preventDefault();
    }
  }, { passive: false });
  window.addEventListener("touchend", (event) => {
    const start = touchStart;
    touchStart = null;
    if (!start || event.touches.length || !canAdvance(event.target)) return;
    const end = event.changedTouches[0];
    const distance = start.clientY - end.clientY;
    if (distance >= minimumDistance && distance > Math.abs(start.clientX - end.clientX)) {
      cue.click();
    }
  }, { passive: true });
  window.addEventListener("touchcancel", () => {
    touchStart = null;
  }, { passive: true });
}
