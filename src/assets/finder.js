const finder = document.querySelector("#finder");
const picks = document.querySelector("#picks");
const summary = document.querySelector("#summary");
const candidates = [...document.querySelector("#candidates").content.children].map(card => ({
  card, systems: JSON.parse(card.dataset.systems),
}));

function recommend() {
  const { systems, platforms, goal } = finder.elements;
  const device = platforms.value;
  const matches = [];
  for (const { card, systems: details } of candidates) {
    const data = card.dataset;
    const machine = details.find(s => s.id === systems.value);
    const has = (key, value) => data[key].split(" ").includes(value);
    if (!machine || !(has("platforms", device) || has("native", device))) continue;
    if (["ios", "android"].includes(device) && data.mobile === "none") continue;
    const accuracy = machine.accuracy || data.accuracy;
    const reason = {
      general: "Actively maintained",
      browser: has("native", "browser") && "Runs in a browser",
      firmware: data.roms === "false" && "No separate system ROMs needed",
      accuracy: ["high", "cycle-exact"].includes(accuracy) && (accuracy === "high" ? "High accuracy" : "Cycle-exact emulation"),
      touch: has("input", "touch-controls") && "Supports touch controls",
      achievements: has("features", "achievements") && "Supports achievements",
      debugger: has("tools", "debugger") && "Includes a debugger",
      netplay: has("features", "netplay") && "Supports online multiplayer",
    }[goal.value];
    if (!reason) continue;
    const direct = has("native", device);
    const viaBrowser = !direct || goal.value === "browser" || device === "browser";
    const route = viaBrowser ? "Browser" : platforms.selectedOptions[0].textContent;
    const limited = machine.support && machine.support !== "complete";
    const result = card.cloneNode(true);
    result.querySelector(".reason").textContent = [
      route, reason, limited && machine.support + " support", machine.notes,
      data.roms === "true" && "Requires system ROMs",
    ].filter(Boolean).join(" · ");
    matches.push({ result, score: (limited ? 0 : 2) + Number(direct) });
  }
  matches.sort((a, b) => b.score - a.score);
  picks.querySelector(".finder-list").replaceChildren(...matches.slice(0, 3).map(m => m.result));
  summary.textContent = matches.length ? "Top picks for " + systems.selectedOptions[0].textContent : "No verified match. Try another preference or device.";
  document.querySelector("#browse-all").href = "/emulators/?systems=" + systems.value + "&status=any";
  picks.hidden = false;
}

finder.addEventListener("submit", event => {
  event.preventDefault();
  history.replaceState(null, "", "?" + new URLSearchParams(new FormData(finder)));
  recommend();
  summary.focus();
});
finder.addEventListener("change", () => {
  picks.hidden = true;
  history.replaceState(null, "", location.pathname);
});
const selection = new URLSearchParams(location.search);
for (const field of finder.querySelectorAll("select")) {
  if ([...field.options].some(option => option.value === selection.get(field.name))) field.value = selection.get(field.name);
}
if (finder.checkValidity()) recommend();
