const tools = [
  {
    id: "text",
    title: "Text Cleaner",
    category: "Text",
    description: "Clean, normalize, sort, and deduplicate text without uploading it anywhere."
  },
  {
    id: "json",
    title: "JSON Formatter",
    category: "Developer",
    description: "Format, minify, and validate JSON locally."
  },
  {
    id: "qr",
    title: "Share Card",
    category: "Sharing",
    description: "Turn links, notes, or short messages into a downloadable PNG card."
  },
  {
    id: "password",
    title: "Password Generator",
    category: "Security",
    description: "Create strong random passwords with no server involved."
  },
  {
    id: "units",
    title: "Unit Converter",
    category: "Reference",
    description: "Convert common length, weight, temperature, and data values."
  },
  {
    id: "color",
    title: "Color Converter",
    category: "Design",
    description: "Convert HEX colors to RGB and HSL with a live preview."
  },
  {
    id: "time",
    title: "Timestamp Converter",
    category: "Developer",
    description: "Convert Unix timestamps into readable local and UTC dates."
  }
];

const unitSets = {
  length: {
    meter: 1,
    kilometer: 1000,
    centimeter: 0.01,
    millimeter: 0.001,
    inch: 0.0254,
    foot: 0.3048,
    yard: 0.9144,
    mile: 1609.344
  },
  weight: {
    gram: 1,
    kilogram: 1000,
    milligram: 0.001,
    ounce: 28.349523125,
    pound: 453.59237,
    stone: 6350.29318
  },
  data: {
    byte: 1,
    kilobyte: 1000,
    megabyte: 1000000,
    gigabyte: 1000000000,
    kibibyte: 1024,
    mebibyte: 1048576,
    gibibyte: 1073741824
  }
};

const el = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];

const toast = el("#toast");
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 1800);
}

function renderToolList(filter = "") {
  const list = el("#toolList");
  const normalized = filter.trim().toLowerCase();
  list.innerHTML = "";

  tools
    .filter((tool) => `${tool.title} ${tool.category}`.toLowerCase().includes(normalized))
    .forEach((tool) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "tool-tab";
      button.textContent = tool.title;
      button.dataset.tool = tool.id;
      button.setAttribute("role", "tab");
      button.setAttribute("aria-selected", tool.id === "text" ? "true" : "false");
      button.addEventListener("click", () => activateTool(tool.id));
      list.append(button);
    });
}

function activateTool(id) {
  const tool = tools.find((item) => item.id === id);
  if (!tool) return;

  el("#activeCategory").textContent = tool.category;
  el("#activeTitle").textContent = tool.title;
  el("#activeDescription").textContent = tool.description;

  all(".tool-tab").forEach((tab) => {
    tab.setAttribute("aria-selected", String(tab.dataset.tool === id));
  });

  all(".tool-panel").forEach((panel) => {
    panel.classList.toggle("is-active", panel.dataset.toolPanel === id);
  });
}

function copyValue(targetId) {
  const target = el(`#${targetId}`);
  const value = "value" in target ? target.value : target.textContent;
  if (!value) {
    showToast("Nothing to copy yet.");
    return;
  }
  navigator.clipboard.writeText(value).then(
    () => showToast("Copied to clipboard."),
    () => showToast("Clipboard access was blocked.")
  );
}

function updateTextStats() {
  const value = el("#textOutput").value || el("#textInput").value;
  const words = value.trim() ? value.trim().split(/\s+/).length : 0;
  const lines = value ? value.split(/\r?\n/).length : 0;
  el("#textStats").textContent = `${value.length} characters | ${words} words | ${lines} lines`;
}

function runTextAction(action) {
  const input = el("#textInput").value;
  let output = input;

  if (action === "trim") output = input.split(/\r?\n/).map((line) => line.trim()).join("\n");
  if (action === "spaces") output = input.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n");
  if (action === "lower") output = input.toLowerCase();
  if (action === "upper") output = input.toUpperCase();
  if (action === "title") {
    output = input.toLowerCase().replace(/\b[\p{L}\p{N}]/gu, (char) => char.toUpperCase());
  }
  if (action === "sort") output = input.split(/\r?\n/).sort((a, b) => a.localeCompare(b)).join("\n");
  if (action === "unique") {
    const seen = new Set();
    output = input
      .split(/\r?\n/)
      .filter((line) => {
        const key = line.trim();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .join("\n");
  }

  el("#textOutput").value = output;
  updateTextStats();
}

function processJson(mode) {
  const input = el("#jsonInput").value.trim();
  if (!input) {
    el("#jsonOutput").value = "";
    el("#jsonStatus").textContent = "Waiting for JSON input.";
    return;
  }

  try {
    const parsed = JSON.parse(input);
    el("#jsonOutput").value = mode === "minify" ? JSON.stringify(parsed) : JSON.stringify(parsed, null, 2);
    el("#jsonStatus").textContent = "Valid JSON.";
    el("#jsonStatus").style.color = "var(--good)";
  } catch (error) {
    el("#jsonOutput").value = "";
    el("#jsonStatus").textContent = error.message;
    el("#jsonStatus").style.color = "var(--bad)";
  }
}

function generatePassword() {
  const length = Math.max(8, Math.min(80, Number(el("#passwordLength").value) || 18));
  const groups = [
    el("#includeUpper").checked ? "ABCDEFGHJKLMNPQRSTUVWXYZ" : "",
    el("#includeLower").checked ? "abcdefghijkmnopqrstuvwxyz" : "",
    el("#includeNumbers").checked ? "23456789" : "",
    el("#includeSymbols").checked ? "!@#$%^&*()-_=+[]{};:,.?" : ""
  ].filter(Boolean);

  if (!groups.length) {
    el("#passwordStatus").textContent = "Select at least one character group.";
    return;
  }

  const alphabet = groups.join("");
  const bytes = new Uint32Array(length);
  crypto.getRandomValues(bytes);

  let password = groups.map((group, index) => group[bytes[index] % group.length]).join("");
  for (let index = password.length; index < length; index += 1) {
    password += alphabet[bytes[index] % alphabet.length];
  }

  password = password
    .split("")
    .map((char) => ({ char, sort: crypto.getRandomValues(new Uint32Array(1))[0] }))
    .sort((a, b) => a.sort - b.sort)
    .map((item) => item.char)
    .join("");

  el("#passwordOutput").textContent = password;
  const entropy = Math.round(length * Math.log2(alphabet.length));
  const score = Math.min(100, Math.round((entropy / 120) * 100));
  const meter = el("#passwordMeter");
  meter.style.width = `${score}%`;
  meter.style.background = score > 75 ? "var(--good)" : score > 45 ? "var(--accent)" : "var(--bad)";
  el("#passwordStatus").textContent = `Estimated entropy: ${entropy} bits.`;
}

function populateUnits() {
  const category = el("#unitCategory").value;
  const units = category === "temperature" ? ["celsius", "fahrenheit", "kelvin"] : Object.keys(unitSets[category]);
  for (const select of [el("#unitFrom"), el("#unitTo")]) {
    select.innerHTML = "";
    units.forEach((unit) => {
      const option = document.createElement("option");
      option.value = unit;
      option.textContent = unit;
      select.append(option);
    });
  }
  el("#unitTo").selectedIndex = Math.min(1, units.length - 1);
  updateUnitResult();
}

function convertTemperature(value, from, to) {
  let celsius = value;
  if (from === "fahrenheit") celsius = (value - 32) * (5 / 9);
  if (from === "kelvin") celsius = value - 273.15;
  if (to === "fahrenheit") return celsius * (9 / 5) + 32;
  if (to === "kelvin") return celsius + 273.15;
  return celsius;
}

function updateUnitResult() {
  const category = el("#unitCategory").value;
  const value = Number(el("#unitValue").value);
  const from = el("#unitFrom").value;
  const to = el("#unitTo").value;
  if (!Number.isFinite(value)) {
    el("#unitResult").textContent = "Enter a valid number.";
    return;
  }

  const result =
    category === "temperature"
      ? convertTemperature(value, from, to)
      : (value * unitSets[category][from]) / unitSets[category][to];

  el("#unitResult").textContent = `${formatNumber(value)} ${from} = ${formatNumber(result)} ${to}`;
}

function formatNumber(value) {
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 8 }).format(value);
}

function parseHexColor(value) {
  const cleaned = value.trim().replace(/^#/, "");
  const expanded =
    cleaned.length === 3
      ? cleaned
          .split("")
          .map((char) => char + char)
          .join("")
      : cleaned;

  if (!/^[\da-f]{6}$/i.test(expanded)) return null;
  return {
    r: parseInt(expanded.slice(0, 2), 16),
    g: parseInt(expanded.slice(2, 4), 16),
    b: parseInt(expanded.slice(4, 6), 16),
    hex: `#${expanded.toLowerCase()}`
  };
}

function rgbToHsl({ r, g, b }) {
  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const lightness = (max + min) / 2;
  const delta = max - min;
  let hue = 0;
  let saturation = 0;

  if (delta) {
    saturation = delta / (1 - Math.abs(2 * lightness - 1));
    if (max === red) hue = 60 * (((green - blue) / delta) % 6);
    if (max === green) hue = 60 * ((blue - red) / delta + 2);
    if (max === blue) hue = 60 * ((red - green) / delta + 4);
  }

  return {
    h: Math.round((hue + 360) % 360),
    s: Math.round(saturation * 100),
    l: Math.round(lightness * 100)
  };
}

function updateColor() {
  const color = parseHexColor(el("#colorInput").value);
  if (!color) {
    el("#colorOutput").innerHTML = '<span style="color: var(--bad)">Enter a valid HEX color.</span>';
    return;
  }

  const hsl = rgbToHsl(color);
  el("#colorPreview").style.background = color.hex;
  el("#colorOutput").innerHTML = [
    ["HEX", color.hex],
    ["RGB", `rgb(${color.r}, ${color.g}, ${color.b})`],
    ["HSL", `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`]
  ]
    .map(([label, value]) => `<div class="output-row"><strong>${label}</strong><span>${value}</span></div>`)
    .join("");
}

function updateTime() {
  const raw = Number(el("#timestampInput").value);
  if (!Number.isFinite(raw)) {
    el("#timeOutput").textContent = "Enter a valid Unix timestamp.";
    return;
  }
  const milliseconds = raw > 9999999999 ? raw : raw * 1000;
  const date = new Date(milliseconds);
  if (Number.isNaN(date.getTime())) {
    el("#timeOutput").textContent = "Timestamp is out of range.";
    return;
  }
  el("#timeOutput").innerHTML = [
    ["Local", date.toLocaleString()],
    ["UTC", date.toUTCString()],
    ["ISO", date.toISOString()]
  ]
    .map(([label, value]) => `<div class="output-row"><strong>${label}</strong><span>${value}</span></div>`)
    .join("");
}

function drawQr(text) {
  const canvas = el("#qrCanvas");
  const context = canvas.getContext("2d");
  context.fillStyle = "#fffdfa";
  context.fillRect(0, 0, canvas.width, canvas.height);

  if (!text.trim()) {
    context.fillStyle = "#667278";
    context.font = "24px sans-serif";
    context.textAlign = "center";
    context.fillText("Share card preview", canvas.width / 2, canvas.height / 2);
    el("#qrStatus").textContent = "Enter text to generate a share card.";
    return;
  }

  context.fillStyle = "#315f72";
  context.fillRect(0, 0, canvas.width, 92);
  context.fillStyle = "#f7f3ea";
  context.font = "700 28px sans-serif";
  context.textAlign = "left";
  context.fillText("PocketKit Share", 32, 56);

  context.fillStyle = "#172126";
  context.font = "24px sans-serif";
  wrapCanvasText(context, text.trim(), 32, 145, canvas.width - 64, 34, 5);

  context.fillStyle = "#d26b4a";
  context.fillRect(32, canvas.height - 54, canvas.width - 64, 4);
  context.fillStyle = "#667278";
  context.font = "16px sans-serif";
  context.fillText("Generated locally in your browser", 32, canvas.height - 24);
  el("#qrStatus").textContent = "Share card generated locally.";
}

function wrapCanvasText(context, text, x, y, maxWidth, lineHeight, maxLines) {
  const words = text.split(/\s+/);
  const lines = [];
  let line = "";

  words.forEach((word) => {
    const test = line ? `${line} ${word}` : word;
    if (context.measureText(test).width <= maxWidth) {
      line = test;
      return;
    }
    if (line) lines.push(line);
    line = word;
  });
  if (line) lines.push(line);

  lines.slice(0, maxLines).forEach((item, index) => {
    const suffix = index === maxLines - 1 && lines.length > maxLines ? "..." : "";
    context.fillText(`${item}${suffix}`, x, y + index * lineHeight);
  });
}

function downloadQr() {
  const link = document.createElement("a");
  link.href = el("#qrCanvas").toDataURL("image/png");
  link.download = "pocketkit-code.png";
  link.click();
}

function initPwa() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  let installPrompt;
  const button = el("#installButton");
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installPrompt = event;
    button.hidden = false;
  });
  button.addEventListener("click", async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt = null;
    button.hidden = true;
  });
}

function init() {
  renderToolList();
  el("#toolSearch").addEventListener("input", (event) => renderToolList(event.target.value));

  all("[data-text-action]").forEach((button) => {
    button.addEventListener("click", () => runTextAction(button.dataset.textAction));
  });
  el("#textInput").addEventListener("input", updateTextStats);

  el("#formatJson").addEventListener("click", () => processJson("format"));
  el("#minifyJson").addEventListener("click", () => processJson("minify"));

  all("[data-copy-target]").forEach((button) => {
    button.addEventListener("click", () => copyValue(button.dataset.copyTarget));
  });

  el("#generatePassword").addEventListener("click", generatePassword);
  all("#passwordLength, #includeUpper, #includeLower, #includeNumbers, #includeSymbols").forEach((input) => {
    input.addEventListener("input", generatePassword);
  });

  el("#unitCategory").addEventListener("change", populateUnits);
  all("#unitValue, #unitFrom, #unitTo").forEach((input) => input.addEventListener("input", updateUnitResult));

  el("#colorInput").addEventListener("input", updateColor);
  el("#timestampInput").addEventListener("input", updateTime);
  el("#nowTimestamp").addEventListener("click", () => {
    el("#timestampInput").value = Math.floor(Date.now() / 1000);
    updateTime();
  });

  el("#qrInput").addEventListener("input", (event) => drawQr(event.target.value));
  el("#downloadQr").addEventListener("click", downloadQr);

  updateTextStats();
  generatePassword();
  populateUnits();
  updateColor();
  el("#timestampInput").value = Math.floor(Date.now() / 1000);
  updateTime();
  drawQr("");
  initPwa();
}

init();
