/* Fit the chapter at its normal width, then zoom that same layout beside the menu. */
export function setupViewportFit(redraw) {
  const stage = document.getElementById("story-stage");
  const content = document.getElementById("dashboard-content");
  const pager = document.querySelector(".story-pagination");
  let fullWidth = 0;
  let chapterScale = 1;
  let activePanel;
  let viewportHeight = 0;
  let queued = false;
  let needsRedraw = false;

  function layoutMenu() {
    if (!fullWidth || content.hidden) return 1;
    const menuScale = Math.min(1, content.clientWidth / fullWidth);
    stage.style.zoom = String(chapterScale * menuScale);
    return menuScale;
  }

  function fit() {
    if (content.hidden) return;
    const desktop = innerWidth >= 1000 && innerHeight >= 560;
    const changed = document.body.classList.contains("compact-desktop") !== desktop;
    document.body.classList.toggle("compact-desktop", desktop);
    const redrawRequested = needsRedraw;
    needsRedraw = false;
    if (!desktop) {
      fullWidth = 0;
      chapterScale = 1;
      stage.style.width = "";
      stage.style.zoom = "";
      stage.style.removeProperty("--fit-chart-font");
      document.body.dataset.storyScale = "1";
      if (changed || redrawRequested) redraw();
      return;
    }

    // The menu uses a left margin. Add it back to measure the undocked layout.
    const width = content.clientWidth + parseFloat(getComputedStyle(content).marginLeft);
    const available = Math.max(220,
      innerHeight - (stage.getBoundingClientRect().top + window.scrollY) -
      pager.offsetHeight - 18);
    const panel = stage.querySelector("[data-chapter]:not([hidden])");
    const expanded = panel?.querySelector("details[open]:not(.comparison-panel)");
    const widthChanged = width !== fullWidth;
    const resetScale = widthChanged || panel !== activePanel ||
      viewportHeight !== innerHeight || expanded;
    activePanel = panel;
    viewportHeight = innerHeight;
    fullWidth = width;
    if (widthChanged || (resetScale && chapterScale !== 0.92)) {
      chapterScale = 0.92;
      applyScale();
      redraw();
    } else if (redrawRequested) {
      redraw();
    }

    // Measure at the same scale with or without the menu. Only actual viewport
    // changes or taller content can require reflowing the charts.
    const minimumScale = innerWidth < 1100 ? 0.77 : 0.8;
    for (let pass = 0; !expanded && pass < 4; pass++) {
      const menuScale = layoutMenu();
      const height = stage.getBoundingClientRect().height / menuScale;
      if (height <= available) break;
      const next = Math.max(minimumScale, Math.floor(chapterScale * (available - 3) / height * 1000) / 1000);
      if (next >= chapterScale) break;
      chapterScale = next;
      applyScale();
      redraw();
    }
  }

  function applyScale() {
    stage.style.width = `${fullWidth / chapterScale}px`;
    stage.style.setProperty("--fit-chart-font", `${Math.max(14, 12 / chapterScale)}px`);
    document.body.dataset.storyScale = String(chapterScale);
    layoutMenu();
  }

  function schedule(redrawNeeded = false) {
    needsRedraw ||= redrawNeeded;
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      fit();
    });
  }
  document.body.classList.toggle("compact-desktop", innerWidth >= 1000 && innerHeight >= 560);
  window.addEventListener("resize", () => schedule(true));
  document.fonts.ready.then(() => schedule(true));
  document.addEventListener("toggle", (event) => {
    if (event.target.closest("[data-chapter]:not([hidden])")) schedule();
  }, true);
  return { schedule, layoutMenu };
}
