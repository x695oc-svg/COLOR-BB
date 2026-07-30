const DEFAULT_PARAMS = {
  brightness: 0, contrast: 0, saturation: 0,
  warmth: 0, tint: 0,
  highlights: 0, shadows: 0,
  fade: 0, grain: 0, vignette: 0,
  splitToning: { shadowColor: "#000000", highlightColor: "#ffffff", strength: 0 }
};

const state = {
  image: null,
  activePreset: null,
  intensity: 100,
  presets: [...BUILTIN_PRESETS, ...loadCustomPresets()]
};

const fileInput = document.getElementById("fileInput");
const uploadBtn = document.getElementById("uploadBtn");
const uploadBlock = document.getElementById("uploadBlock");
const previewBlock = document.getElementById("previewBlock");
const presetsBlock = document.getElementById("presetsBlock");
const controlsBlock = document.getElementById("controlsBlock");
const presetsGrid = document.getElementById("presetsGrid");
const intensitySlider = document.getElementById("intensitySlider");
const intensityValue = document.getElementById("intensityValue");
const resetBtn = document.getElementById("resetBtn");
const downloadBtn = document.getElementById("downloadBtn");
const canvasBefore = document.getElementById("canvasBefore");
const canvasAfter = document.getElementById("canvasAfter");
const splitLine = document.getElementById("splitLine");
const tabBtns = document.querySelectorAll(".tab-btn");
const newPresetBtn = document.getElementById("newPresetBtn");
const presetModal = document.getElementById("presetModal");
const closeModalBtn = document.getElementById("closeModalBtn");
const modalBody = document.getElementById("modalBody");
const presetNameInput = document.getElementById("presetNameInput");
const savePresetBtn = document.getElementById("savePresetBtn");

uploadBtn.addEventListener("click", () => fileInput.click());

fileInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    const img = new Image();
    img.onload = () => {
      state.image = img;
      initCanvases(img);
      uploadBlock.classList.add("hidden");
      previewBlock.classList.remove("hidden");
      presetsBlock.classList.remove("hidden");
      controlsBlock.classList.remove("hidden");
      renderPresets();
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
});

function initCanvases(img) {
  const maxW = 900;
  const scale = Math.min(1, maxW / img.width);
  const w = Math.round(img.width * scale);
  const h = Math.round(img.height * scale);
  [canvasBefore, canvasAfter].forEach(c => {
    c.width = w;
    c.height = h;
  });
  const ctxB = canvasBefore.getContext("2d");
  ctxB.drawImage(img, 0, 0, w, h);
  drawAfter();
}

function getCurrentParams() {
  if (!state.activePreset) return DEFAULT_PARAMS;
  return state.activePreset.params;
}

function mixParam(base, value, factor) {
  return base + (value - base) * factor;
}

function hexToRgb(hex) {
  const h = hex.replace("#", "");
  return {
    r: parseInt(h.substring(0, 2), 16),
    g: parseInt(h.substring(2, 4), 16),
    b: parseInt(h.substring(4, 6), 16)
  };
}

function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

function drawAfter() {
  if (!state.image) return;
  const w = canvasAfter.width, h = canvasAfter.height;
  const ctxAfter = canvasAfter.getContext("2d");
  ctxAfter.drawImage(canvasBefore, 0, 0, w, h);
  const imgData = ctxAfter.getImageData(0, 0, w, h);
  applyColorGrade(imgData, getCurrentParams(), state.intensity / 100);
  ctxAfter.putImageData(imgData, 0, 0);
}

function applyColorGrade(imageData, params, factor) {
  const data = imageData.data;
  const f = factor;

  const brightness = mixParam(0, params.brightness, f) / 100;
  const contrast = mixParam(0, params.contrast, f) / 100;
  const saturation = mixParam(0, params.saturation, f) / 100;
  const warmth = mixParam(0, params.warmth, f) / 100;
  const tint = mixParam(0, params.tint, f) / 100;
  const highlights = mixParam(0, params.highlights, f) / 100;
  const shadows = mixParam(0, params.shadows, f) / 100;
  const fade = mixParam(0, params.fade, f) / 100;
  const grain = mixParam(0, params.grain, f) / 100;
  const vignette = mixParam(0, params.vignette, f) / 100;
  const st = params.splitToning || DEFAULT_PARAMS.splitToning;
  const stStrength = mixParam(0, st.strength, f) / 100;
  const shadowRGB = hexToRgb(st.shadowColor || "#000000");
  const highlightRGB = hexToRgb(st.highlightColor || "#ffffff");

  const w = imageData.width, h = imageData.height;
  const cx = w / 2, cy = h / 2;
  const maxDist = Math.sqrt(cx * cx + cy * cy);

  for (let i = 0; i < data.length; i += 4) {
    let r = data[i] / 255, g = data[i + 1] / 255, b = data[i + 2] / 255;

    r += brightness; g += brightness; b += brightness;

    r = (r - 0.5) * (1 + contrast) + 0.5;
    g = (g - 0.5) * (1 + contrast) + 0.5;
    b = (b - 0.5) * (1 + contrast) + 0.5;

    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    r = lum + (r - lum) * (1 + saturation);
    g = lum + (g - lum) * (1 + saturation);
    b = lum + (b - lum) * (1 + saturation);

    r += warmth * 0.15;
    b -= warmth * 0.15;
    g += tint * 0.1;
    r -= tint * 0.05;
    b -= tint * 0.05;

    const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
    if (luminance > 0.5) {
      const amt = (luminance - 0.5) * 2 * highlights * 0.3;
      r += amt; g += amt; b += amt;
    } else {
      const amt = (0.5 - luminance) * 2 * shadows * 0.3;
      r += amt; g += amt; b += amt;
    }

    if (fade > 0) {
      r = r * (1 - fade * 0.35) + 0.5 * (fade * 0.35);
      g = g * (1 - fade * 0.35) + 0.5 * (fade * 0.35);
      b = b * (1 - fade * 0.35) + 0.5 * (fade * 0.35);
      const liftAmt = fade * 0.08;
      r += liftAmt; g += liftAmt; b += liftAmt;
    }

    if (stStrength > 0) {
      const lum2 = 0.299 * r + 0.587 * g + 0.114 * b;
      const shadowMask = clamp(1 - lum2 * 1.6, 0, 1) * stStrength;
      const highlightMask = clamp((lum2 - 0.4) * 1.6, 0, 1) * stStrength;
      r += (shadowRGB.r / 255 - r) * shadowMask * 0.5;
      g += (shadowRGB.g / 255 - g) * shadowMask * 0.5;
      b += (shadowRGB.b / 255 - b) * shadowMask * 0.5;
      r += (highlightRGB.r / 255 - r) * highlightMask * 0.5;
      g += (highlightRGB.g / 255 - g) * highlightMask * 0.5;
      b += (highlightRGB.b / 255 - b) * highlightMask * 0.5;
    }

    if (vignette > 0) {
      const x = (i / 4) % w;
      const y = Math.floor((i / 4) / w);
      const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2) / maxDist;
      const vAmt = clamp(dist - 0.4, 0, 1) * vignette * 0.6;
      r -= vAmt; g -= vAmt; b -= vAmt;
    }

    if (grain > 0) {
      const noise = (Math.random() - 0.5) * grain * 0.15;
      r += noise; g += noise; b += noise;
    }

    data[i] = clamp(r, 0, 1) * 255;
    data[i + 1] = clamp(g, 0, 1) * 255;
    data[i + 2] = clamp(b, 0, 1) * 255;
  }
}

function renderPresets() {
  presetsGrid.innerHTML = "";
  state.presets.forEach(preset => {
    const card = document.createElement("div");
    card.className = "preset-card" + (preset.custom ? " custom" : "");
    card.dataset.id = preset.id;
    const palette = document.createElement("div");
    palette.className = "preset-palette";
    preset.palette.forEach(color => {
      const span = document.createElement("span");
      span.style.background = color;
      palette.appendChild(span);
    });
    const name = document.createElement("div");
    name.className = "preset-name";
    name.textContent = preset.name;
    const desc = document.createElement("div");
    desc.className = "preset-desc";
    desc.textContent = preset.description;
    card.append(palette, name, desc);
    card.addEventListener("click", () => selectPreset(preset));
    presetsGrid.appendChild(card);
  });
}

function selectPreset(preset) {
  state.activePreset = preset;
  document.querySelectorAll(".preset-card").forEach(c => {
    c.classList.toggle("active", c.dataset.id === preset.id);
  });
  drawAfter();
}

intensitySlider.addEventListener("input", (e) => {
  state.intensity = Number(e.target.value);
  intensityValue.textContent = state.intensity + "%";
  drawAfter();
});

resetBtn.addEventListener("click", () => {
  state.activePreset = null;
  state.intensity = 100;
  intensitySlider.value = 100;
  intensityValue.textContent = "100%";
  document.querySelectorAll(".preset-card").forEach(c => c.classList.remove("active"));
  drawAfter();
});

downloadBtn.addEventListener("click", () => {
  const link = document.createElement("a");
  link.download = "colorgrade-result.jpg";
  link.href = canvasAfter.toDataURL("image/jpeg", 0.92);
  link.click();
});

tabBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    tabBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    const mode = btn.dataset.mode;
    if (mode === "after") {
      canvasBefore.style.display = "none";
      canvasAfter.style.display = "block";
      canvasAfter.style.clipPath = "none";
      splitLine.style.display = "none";
    } else if (mode === "before") {
      canvasBefore.style.display = "block";
      canvasAfter.style.display = "none";
      splitLine.style.display = "none";
    } else {
      canvasBefore.style.display = "block";
      canvasAfter.style.display = "block";
      canvasAfter.style.clipPath = "inset(0 0 0 50%)";
      splitLine.style.display = "block";
    }
  });
});

const PARAM_DEFS = [
  { key: "brightness", label: "Яркость", min: -100, max: 100 },
  { key: "contrast", label: "Контраст", min: -100, max: 100 },
  { key: "saturation", label: "Насыщенность", min: -100, max: 100 },
  { key: "warmth", label: "Теплота", min: -100, max: 100 },
  { key: "tint", label: "Оттенок (зел./маджента)", min: -100, max: 100 },
  { key: "highlights", label: "Света", min: -100, max: 100 },
  { key: "shadows", label: "Тени", min: -100, max: 100 },
  { key: "fade", label: "Fade (матовость)", min: 0, max: 100 },
  { key: "grain", label: "Зерно", min: 0, max: 100 },
  { key: "vignette", label: "Виньетка", min: 0, max: 100 }
];

let draftParams = null;

newPresetBtn.addEventListener("click", () => {
  draftParams = JSON.parse(JSON.stringify(DEFAULT_PARAMS));
  buildModal();
  presetModal.classList.remove("hidden");
});

closeModalBtn.addEventListener("click", () => presetModal.classList.add("hidden"));

function buildModal() {
  modalBody.innerHTML = "";
  PARAM_DEFS.forEach(def => {
    const row = document.createElement("div");
    row.className = "param-row";
    const label = document.createElement("label");
    const valueSpan = document.createElement("span");
    valueSpan.textContent = draftParams[def.key];
    label.textContent = def.label + " ";
    label.appendChild(valueSpan);
    const input = document.createElement("input");
    input.type = "range";
    input.min = def.min;
    input.max = def.max;
    input.value = draftParams[def.key];
    input.addEventListener("input", () => {
      draftParams[def.key] = Number(input.value);
      valueSpan.textContent = input.value;
    });
    row.append(label, input);
    modalBody.appendChild(row);
  });

  ["shadowColor", "highlightColor"].forEach(key => {
    const row = document.createElement("div");
    row.className = "param-row";
    const label = document.createElement("label");
    label.textContent = key === "shadowColor" ? "Split toning — тени" : "Split toning — света";
    const input = document.createElement("input");
    input.type = "color";
    input.value = draftParams.splitToning[key];
    input.addEventListener("input", () => {
      draftParams.splitToning[key] = input.value;
    });
    row.append(label, input);
    modalBody.appendChild(row);
  });

  const row = document.createElement("div");
  row.className = "param-row";
  const label = document.createElement("label");
  const valueSpan = document.createElement("span");
  valueSpan.textContent = draftParams.splitToning.strength;
  label.textContent = "Split toning — сила ";
  label.appendChild(valueSpan);
  const input = document.createElement("input");
  input.type = "range";
  input.min = 0;
  input.max = 100;
  input.value = draftParams.splitToning.strength;
  input.addEventListener("input", () => {
    draftParams.splitToning.strength = Number(input.value);
    valueSpan.textContent = input.value;
  });
  row.append(label, input);
  modalBody.appendChild(row);
}

savePresetBtn.addEventListener("click", () => {
  const name = presetNameInput.value.trim();
  if (!name) {
    presetNameInput.focus();
    return;
  }
  const preset = {
    id: "custom-" + Date.now(),
    name,
    description: "Пользовательский пресет",
    palette: ["#888888", "#aaaaaa", "#cccccc", "#eeeeee"],
    custom: true,
    params: JSON.parse(JSON.stringify(draftParams))
  };
  saveCustomPreset(preset);
  state.presets.push(preset);
  renderPresets();
  presetModal.classList.add("hidden");
  presetNameInput.value = "";
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("service-worker.js").catch(() => {});
  });
}
