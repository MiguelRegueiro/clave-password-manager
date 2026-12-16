const $ = (s) => document.querySelector(s);
const escapeText = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
const icon = (name) => `<img alt="" src="${name}.svg">`;
const action = (name, label, fn) =>
  `<button aria-label="${label}" onclick="${fn}">${icon(name)}</button>`;
const button = (label, fn, style = "primary") =>
  `<button class="${style}" onclick="${fn}">${label}</button>`;
const colors = [
  "#4D8FFF",
  "#36B69B",
  "#A77AE8",
  "#E477A5",
  "#E0B24F",
  "#EE8066",
  "#7882E0",
  "#9299A1",
];
let accounts,
  categories,
  accents,
  web,
  pin,
  category,
  query,
  light,
  enabled,
  generated,
  lengthSetting,
  symbols,
  timer,
  theme,
  visible,
  hideTimer;
function resize() {
  const compact = innerWidth <= 670;
  const scale = Math.min(
    1.35,
    (innerHeight - (compact ? 88 : 52)) / 880,
    (innerWidth - (compact ? 32 : 260)) / 420,
  );
  const zoom = Math.max(0.65, scale);
  $("article").style.zoom = zoom;
  $("main").style.setProperty(
    "--offset",
    210 * zoom + Math.min(innerWidth * 0.05, 74) + "px",
  );
}
window.addEventListener("resize", resize);
resize();
let idleTimer;
function restartIdleTimer() {
  clearTimeout(idleTimer);
  if (!web && !$(".finger") && !$("#dots"))
    idleTimer = setTimeout(() => switchMode(false), 120000);
}
for (const event of ["pointerup", "keydown", "input", "wheel"])
  document.addEventListener(event, restartIdleTimer);
function resetDemo() {
  categories = ["Personal", "Trabajo", "Ocio"];
  accounts = [
    "GitHub",
    "Grafana",
    "Instagram",
    "Jira",
    "Drive",
    "GitHub",
    "Netflix",
    "Spotify",
  ].map((name, i) => ({
    name,
    user:
      [
        "miguel",
        "equipo",
        "miguel",
        "miguel",
        "miguel",
        "clase",
        "familia",
        "miguel",
      ][i] + "@example.com",
    site: name.toLowerCase() + ".example",
    secret: "Demo!" + name + "-" + (1254 + i),
    group: [0, 1, 2, 1, 0, 1, 2, 2][i],
  }));
  theme = 1;
  light = false;
  accents = [0, 5, 1];
  enabled = true;
  lengthSetting = 20;
  symbols = true;

  switchMode(false);
}
function switchMode(mode) {
  web = mode;
  document
    .querySelectorAll("nav button")
    .forEach((el, i) =>
      el.setAttribute("aria-pressed", String(Boolean(i) === mode)),
    );
  category = -1;
  query = "";
  web ? browser() : unlock();
}
function render(html, bright = light) {
  $("dialog")?.remove();
  $("#screen").inert = false;
  clearTimeout(hideTimer);
  $("article").classList.toggle("light", bright);
  $("output").hidden = true;
  $("#screen").innerHTML = html;
  $("#screen").scrollTop = 0;
  restartIdleTimer();
}
function toast(message) {
  clearTimeout(timer);
  $("output").textContent = message;
  $("output").hidden = false;
  timer = setTimeout(() => ($("output").hidden = true), 1800);
}
function unlock() {
  pin = null;
  render(`<div class="center"><img class="brand" src="logo.svg" alt=""><h2>Clave</h2>

    ${'<button class="finger" aria-label="Usar huella" onclick="authenticate()">' + icon("fingerprint") + "</button>"}
    <small>Huella o bloqueo del dispositivo</small>
    ${button("Usar PIN", "keypad()", "link")}
</div>`);
}
function authenticate() {
  pin = null;
  if (!web) return vault();
  const matches = accounts.flatMap((a, i) =>
    a.site === "github.example" ? [i] : [],
  );
  popup(
    "<small>Clave · github.example</small><h2>Elige una cuenta</h2>" +
      matches.map((i) => item(accounts[i], i, "browser")).join("") +
      button("Cancelar", "browser()", "link"),
  );
}
function keypad() {
  pin = "";
  const show = web ? popup : render;
  show(`<div class="center pin">
    ${icon("lock")}
    <h2>Introduce el PIN</h2>
    <small>Usa cualquier combinación de 4 dígitos</small>
    <div id="dots" role="status" aria-label="0 de 4 dígitos">${"<i></i>".repeat(4)}</div>
    <div class="pad">
      ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => button(n, "digit()", "")).join("")}
      ${action("fingerprint", "Usar huella", "authenticate()")}
      ${button(0, "digit()", "")}
      ${action("backspace", "Borrar último dígito", "digit(true)")}
    </div>
    ${button("Volver", web ? "promptFill()" : "unlock()", "link")}</div>`);
}
function digit(erase = false) {
  pin = erase ? pin.slice(1) : pin + "●";
  if (pin.length === 4) return authenticate();
  $("#dots").setAttribute("aria-label", pin.length + " de 4 dígitos");
  document
    .querySelectorAll("#dots i")
    .forEach((dot, index) =>
      dot.classList.toggle("filled", index < pin.length),
    );
}
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") $("dialog")?.close();
  if (!$("#dots")) return;
  if (/^[0-9]$/.test(e.key)) digit();
  if (e.key === "Backspace") digit(true);
});
function bar(active) {
  return (
    '<div class="bar">' +
    [
      ["shield", "Cuentas", "vault()"],
      ["key", "Generar", "generator()"],
      ["categories", "Categorías", "groups()"],
      ["settings", "Ajustes", "settings()"],
    ]
      .map(([img, label, fn], i) =>
        button(icon(img) + label, fn, i === active ? "active" : ""),
      )
      .join("") +
    "</div>"
  );
}
function item(a, i, fn = "detail") {
  return `<button class="item" onclick="${fn}(${i})"><b style="--color:${colors[accents[a.group]]}">${escapeText(a.name[0])}</b><div>${escapeText(a.name)}<small>${escapeText(a.user)}</small><small>${escapeText(categories[a.group])}</small></div>${icon("chevron")}</button>`;
}
function vault(group = category) {
  category = group;
  render(`<div class="row"><div class="search">${icon("search")}<input placeholder="Buscar cuentas" value="${escapeText(query)}" oninput="query=this.value;results()"></div>${action("lock", "Bloquear", "switchMode(false)")}</div>
    <div class="tabs">${["Todas", ...categories].map((c, i) => button(escapeText(c), "vault(" + (i - 1) + ")", category === i - 1 ? "active" : "")).join("")}</div>
    <div class="list"></div><div class="addWrap">${button(icon("plus"), "edit()", "add")}</div>${bar(0)}`);
  $(".add").setAttribute("aria-label", "Nueva cuenta");
  $(".tabs .active").scrollIntoView({ block: "nearest", inline: "nearest" });
  results();
}
function results() {
  $(".list").innerHTML =
    accounts
      .map((a, i) =>
        (category < 0 || category === a.group) &&
        [a.name, a.user, a.site]
          .join(" ")
          .toLowerCase()
          .includes(query.toLowerCase())
          ? item(a, i)
          : "",
      )
      .join("") || "Sin resultados";
}
async function copyValue(value) {
  try {
    await navigator.clipboard.writeText(value);
    toast("Copiado");
  } catch {
    toast("No se pudo copiar");
  }
}
function detail(i, visible = false) {
  const a = accounts[i];
  render(`<div>${action("back", "Volver", "vault()")}</div><h2>${escapeText(a.name)}</h2>
    <div class="box row"><div><small>Usuario</small>${escapeText(a.user)}</div>${action("copy", "Copiar usuario", "copyValue(accounts[" + i + "].user)")}</div>
    <div class="box row"><div><small>Contraseña</small>${visible ? escapeText(a.secret) : "••••••••"}</div>
    ${action(visible ? "eye_off" : "eye", "Ver u ocultar", "detail(" + i + "," + !visible + ")")}${action("copy", "Copiar contraseña", "copyValue(accounts[" + i + "].secret)")}</div>
    <div class="box"><small>Sitio web</small>${escapeText(a.site || "—")}<small>Categoría</small>${escapeText(categories[a.group])}</div>
    ${button("Editar cuenta", "edit(" + i + ")")}${button("Eliminar cuenta", "removeAccount(" + i + ")", "link")}`);
}
function removeAccount(i) {
  popup(
    `<h2>¿Eliminar esta cuenta?</h2>Se borrará de la bóveda.<div class="actions"><button onclick="this.closest('dialog').close()">Cancelar</button><button onclick="accounts.splice(${i},1);vault()">Confirmar</button></div>`,
  );
}
function edit(i = -1, secret = "") {
  const a = accounts[i] || { group: Math.max(category, 0), secret };
  render(`<div>${action("back", "Cancelar", "vault()")}</div><h2>${i < 0 ? "Nueva cuenta" : "Editar cuenta"}</h2>
    <form autocomplete="off" onsubmit="event.preventDefault();save(${i})">
    ${[
      ["user", "Usuario o correo"],
      ["secret", "Contraseña"],
      ["name", "Nombre (opcional)"],
      ["site", "Web HTTPS (opcional)"],
    ]
      .map(
        ([key, title], n) =>
          `<input aria-label="${title}" placeholder="${title}" id="${key}" maxlength="100" type="${n === 1 ? "password" : "text"}" autocomplete="${n === 1 ? "new-password" : "off"}" value="${escapeText(a[key] || "")}" ${n < 2 ? "required" : ""}>
      ${n === 1 ? `<div class="actions"><button type="button" aria-label="Mostrar contraseña" onclick="toggleField(this)">${icon("eye")}</button><button type="button" onclick="generateField()">${icon("refresh")} Generar</button></div>` : ""}`,
      )
      .join("")}
    <br>Categoría<div class="tabs">${categories.map((c, j) => `<button type="button" class="${j === a.group ? "active" : ""}" onclick="chooseGroup(this)">${escapeText(c)}</button>`).join("")}</div>
    <button class="primary">Guardar cuenta</button></form>`);
}
function toggleField(el) {
  const show = $("#secret").type === "password";
  $("#secret").type = show ? "text" : "password";
  el.innerHTML = icon(show ? "eye_off" : "eye");
  el.setAttribute(
    "aria-label",
    show ? "Ocultar contraseña" : "Mostrar contraseña",
  );
}
function chooseGroup(el) {
  $("form .active").classList.remove("active");
  el.classList.add("active");
}
function generateField() {
  $("#secret").value = password();
}
function save(i) {
  const user = $("#user").value.trim(),
    secret = $("#secret").value;
  if (!user) return toast("Introduce un usuario");
  const site = $("#site")
    .value.trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .split("/")[0];
  accounts[i < 0 ? accounts.length : i] = {
    user,
    secret,
    name: $("#name").value.trim() || site || user,
    group: [...document.querySelectorAll("form .tabs button")].indexOf(
      $("form .active"),
    ),
  };
  query = "";
  vault(-1);
  toast("Cuenta guardada");
}
function password() {
  const chars =
    "abcdefghijkmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789" +
    (symbols ? "!#@%&*" : "");
  return Array.from(
    crypto.getRandomValues(new Uint32Array(lengthSetting)),
    (n) => chars[n % chars.length],
  ).join("");
}
function generator() {
  visible = false;
  render(`<h2>Generador</h2>
    <div class="box secret"><code></code><div class="actions"><button id="eye" onclick="reveal(!visible)"></button>${action("copy", "Copiar contraseña", "copyValue(generated)")}</div></div>
    <div class="between">Longitud <b id="count"></b></div>
    <input id="length" aria-label="Longitud" type="range" min="12" max="64" value="${lengthSetting}" oninput="lengthSetting=+this.value;regenerate()">
    <label class="between symbols">Incluir símbolos<input type="checkbox" role="switch" ${symbols ? "checked" : ""} onchange="symbols=this.checked;regenerate()"></label>
    ${button(icon("refresh") + "Generar otra", "regenerate()")}${button(icon("plus") + "Guardar cuenta", "edit(-1,generated)", "secondary")}
    ${bar(1)}`);
  regenerate();
}
function reveal(show) {
  clearTimeout(hideTimer);
  visible = show;
  $("code").textContent = show ? generated : "•".repeat(lengthSetting);
  $("#eye").innerHTML = icon(show ? "eye_off" : "eye");
  $("#eye").setAttribute(
    "aria-label",
    show ? "Ocultar contraseña" : "Mostrar contraseña",
  );
  if (show) hideTimer = setTimeout(() => reveal(false), 30000);
}
function regenerate() {
  generated = password();
  $("#count").textContent = lengthSetting;
  $("#length").style.setProperty(
    "--progress",
    (100 * (lengthSetting - 12)) / 52 + "%",
  );
  reveal(visible);
}
function groups() {
  render(`<h2>Categorías</h2><div class="list">${categories
    .map((c, i) => {
      const count = accounts.filter((a) => a.group === i).length;
      return `<button class="item" onclick="categoryDialog(${i})"><b style="--color:${colors[accents[i]]}">${escapeText(c[0])}</b><div>${escapeText(c)}<small>${count} cuenta${count === 1 ? "" : "s"}</small></div>${icon("chevron")}</button>`;
    })
    .join("")}</div>
    <button aria-label="Nueva categoría" class="add" onclick="categoryDialog()">${icon("plus")}</button>${bar(2)}`);
}
function popup(html) {
  $("dialog")?.remove();
  const dialog = document.createElement("dialog");
  dialog.innerHTML = html;
  $("article").append(dialog);
  $("#screen").inert = true;
  dialog.show();
  dialog.onclose = () => {
    dialog.remove();
    $("#screen").inert = false;
  };
}
function categoryDialog(i = -1) {
  const creating = i < 0;
  popup(`<div class="between"><h2>${creating ? "Nueva categoría" : "Categoría"}</h2><button aria-label="Cerrar" class="plain" onclick="this.closest('dialog').close()">✕</button></div>
  <small>Organiza tus cuentas</small><label>Nombre<input maxlength="30" value="${escapeText(categories[i] || "")}"></label>
  <small>Color de la categoría</small><div class="swatches">${colors.map((color, j) => `<button aria-label="Color ${j + 1}" class="${(accents[i] ?? 7) === j ? "chosen" : ""}" style="background:${color}" onclick="chooseColor(this)"></button>`).join("")}</div>
  ${button(creating ? "Crear categoría" : "Guardar", "saveGroup(" + i + ")")}`);
}
function chooseColor(el) {
  $(".chosen").classList.remove("chosen");
  el.classList.add("chosen");
}
function saveGroup(i) {
  const input = $("dialog input"),
    name = input.value.trim();
  if (!name || categories.some((c, j) => j !== i && c === name)) {
    input.setCustomValidity(
      name ? "Esa categoría ya existe" : "Introduce un nombre",
    );
    input.reportValidity();
    return;
  }
  if (i < 0) i = categories.length;
  categories[i] = name;
  accents[i] = [...document.querySelectorAll(".swatches button")].indexOf(
    $(".chosen"),
  );
  $("dialog").close();
  groups();
}
function changeTheme(i) {
  theme = i;
  light =
    i === 2 || (i === 0 && matchMedia("(prefers-color-scheme:light)").matches);
  settings();
}
function settings() {
  render(`<h2>Ajustes</h2><div class="tabs theme">${["Sistema", "Oscuro", "Claro"].map((s, i) => button(s, "changeTheme(" + i + ")", theme === i ? "active" : "")).join("")}</div>
    ${button(icon("key") + "<div>Autocompletado<small>" + (enabled ? "Activo" : "Desactivado") + "</small></div>" + icon("chevron"), "enabled=!enabled;settings()", "item setting")}
    <div class="item box setting">${icon("lock")}<div>Bloqueo automático<small>Al salir · 2 min sin actividad</small></div></div>
    ${button(icon("help") + "<div>Ayuda y seguridad<small>Autocompletado, datos y recuperación</small></div>" + icon("chevron"), "help()", "item setting")}
    <small>Solo en este dispositivo · Sin copia de seguridad</small>${bar(3)}`);
}
function help() {
  popup(
    `<h2>Ayuda y seguridad</h2>Usa solo datos ficticios. Al reiniciar la demo se descartan los cambios.<br><br>En Chrome toca el campo de usuario o contraseña y confirma con la huella o un PIN de prueba.<button class="primary" onclick="this.closest('dialog').close()">Cerrar</button>`,
  );
}
const chromeBar = `<div class="chromeBar">
<svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 10L12 3L20 10V21H14V14H10V21H4Z"/></svg>
<div>${icon("settings")} github.example/login</div><b>1</b><strong>⋮</strong></div>`;
const mark = `<svg width="54" height="54" viewBox="0 0 64 64" aria-label="GitHub">
<circle cx="32" cy="32" r="31" fill="#1f2328"/>
<path fill="white" d="M23 63V54Q23 50 19 51C9 51 12 43 7 42Q11 40 14 45Q18 49 24 46L26 43Q9 41 12 25L15 20Q13 14 15 10Q19 10 25 14Q32 12 39 14Q45 10 49 10Q51 14 49 20Q54 25 52 33Q50 42 38 43Q42 45 41 51V63Z"/></svg>`;
function browser(index, signedIn = false) {
  pin = null;
  const account = accounts[index];
  const user = escapeText(account?.user || "");
  render(
    chromeBar +
      `<div class="github">${mark}
  ${
    signedIn
      ? `<h2>Sesión iniciada</h2><div class="loginCard">${user}${button("Cerrar sesión", "browser()", "login")}</div>`
      : `<h2>Iniciar sesión en GitHub</h2>
  <div class="loginCard">
  <label>Usuario o correo electrónico<input readonly onclick="promptFill()" autocomplete="off" value="${user}"></label>
  <label>Contraseña<input readonly onclick="promptFill()" autocomplete="off" value="${account ? "•".repeat(account.secret.length) : ""}"></label>
  ${button("Iniciar sesión", account ? "browser(" + index + ",true)" : "promptFill()", "login")}
  </div>
  ${account ? button("Borrar campos", "browser()", "link") : "<small>Toca un campo para usar Clave</small>"}`
  }
  </div><small class="demoNote">GitHub · Simulación local</small>`,
    true,
  );
}
function promptFill() {
  if (!enabled) return toast("Activa Autocompletado en Ajustes de Clave");
  if (!accounts.some((a) => a.site === "github.example"))
    return toast("No hay cuentas para github.example");
  popup(`<div class="biometric"><img class="brand" src="logo.svg" alt=""><b>Clave</b>
  <h2>Confirma tu identidad</h2>
  Autocompletar en github.example
  <button class="finger" aria-label="Usar huella" onclick="authenticate()">${icon("fingerprint")}</button>
  <small>Toca el sensor de huella</small>
  <div class="between">${button("Cancelar", "browser()", "link")}${button("Usar PIN", "keypad()", "link")}</div></div>`);
}
resetDemo();
