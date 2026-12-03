// The Management Team: click a portrait to open that person's details in a panel
// under its row. The details come from the hidden .member-detail inside each item,
// so the page still lists everything when JavaScript is off.
(() => {
  const grid = document.querySelector(".team-grid");
  const panel = document.getElementById("team-detail");
  if (!grid || !panel) return;

  const row = document.createElement("li");
  row.className = "team-row";
  row.append(panel);

  const photo = panel.querySelector(".team-panel-photo");
  const body = panel.querySelector(".team-panel-body");
  const close = panel.querySelector(".team-panel-close");
  let current = null;

  // put the panel after the last item that shares the clicked item's row
  const place = (button) => {
    row.remove();
    const item = button.closest(".member");
    const top = item.offsetTop;
    let last = item;
    for (let next = item.nextElementSibling; next && next.offsetTop === top; next = next.nextElementSibling) last = next;
    last.after(row);
    const g = grid.getBoundingClientRect();
    const b = button.getBoundingClientRect();
    panel.style.setProperty("--arrow-x", `${b.left - g.left + b.width / 2}px`);
  };

  const shut = (returnFocus) => {
    if (!current) return;
    current.setAttribute("aria-expanded", "false");
    if (returnFocus) current.focus();
    current = null;
    panel.hidden = true;
    row.remove();
  };

  const open = (button) => {
    if (current) current.setAttribute("aria-expanded", "false");
    current = button;
    const detail = button.closest(".member").querySelector(".member-detail");
    photo.replaceChildren(button.querySelector(".slot").cloneNode(true));
    body.replaceChildren(...[...detail.children].map((n) => n.cloneNode(true)));
    const name = body.querySelector("h2");
    if (name) { name.id = "team-detail-name"; panel.setAttribute("aria-labelledby", name.id); }
    button.setAttribute("aria-expanded", "true");
    panel.hidden = false;
    place(button);
  };

  grid.addEventListener("click", (e) => {
    const button = e.target.closest(".member-photo");
    if (!button) return;
    if (button === current) shut(false);
    else open(button);
  });
  close.addEventListener("click", () => shut(true));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && current) shut(true);
  });
  // the number of columns changes with the window width, so re-place an open panel
  let frame = 0;
  window.addEventListener("resize", () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => { if (current) place(current); });
  });
})();
