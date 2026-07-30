/*
  Пресеты цветокоррекции.
  Каждый пресет — это набор параметров, интерпретирующих визуальный референс.
  Диапазоны параметров:
  brightness, contrast, saturation, warmth, tint, highlights, shadows: -100..100
  fade, grain, vignette: 0..100
  splitToning: { shadowColor, highlightColor, strength(0..100) }

  Чтобы добавить новый пресет — просто добавь объект в массив BUILTIN_PRESETS.
*/

const BUILTIN_PRESETS = [
  {
    id: "teal-gold-rooftop",
    name: "Rooftop Gold",
    description: "Жаркий летний luxe-look: небо в бирюзу, кожа и света — в тёплое золото. Плёночный, выгоревший, дерзкий.",
    palette: ["#0f3d3e", "#1fa5a0", "#f5b942", "#e8842b"],
    params: {
      brightness: 6, contrast: 18, saturation: 12,
      warmth: 28, tint: -6,
      highlights: 22, shadows: -14,
      fade: 14, grain: 12, vignette: 10,
      splitToning: { shadowColor: "#0f5c5c", highlightColor: "#f2a93b", strength: 55 }
    }
  },
  {
    id: "cold-city-cinematic",
    name: "Night Petrol",
    description: "Холодный вечерний city-look: сине-серые, petrol и mauve оттенки, дорогой глянцевый холод.",
    palette: ["#1b2a3a", "#3d5566", "#6d5b6b", "#a68a94"],
    params: {
      brightness: -4, contrast: 10, saturation: -22,
      warmth: -26, tint: 8,
      highlights: -6, shadows: 10,
      fade: 20, grain: 6, vignette: 18,
      splitToning: { shadowColor: "#2c4a5e", highlightColor: "#b98fa0", strength: 45 }
    }
  },
  {
    id: "rural-countryside",
    name: "Countryside Matte",
    description: "Приглушённый деревенский look: desaturated зелень, оливка, серо-бежевый, мягкий винтажный воздух.",
    palette: ["#5c6b4a", "#8a8264", "#c9bfa5", "#3f3a30"],
    params: {
      brightness: 2, contrast: -8, saturation: -30,
      warmth: 6, tint: 4,
      highlights: -10, shadows: 8,
      fade: 30, grain: 10, vignette: 8,
      splitToning: { shadowColor: "#4a5238", highlightColor: "#cbb98f", strength: 35 }
    }
  },
  {
    id: "japanese-pastel",
    name: "Soft Pastel Japan",
    description: "Нежный японский pastel cinematic: оливково-зелёные, горчичные, серо-голубые тона, low contrast, glow.",
    palette: ["#7c8464", "#c9a86b", "#8a97a3", "#2e2d2c"],
    params: {
      brightness: 8, contrast: -22, saturation: -18,
      warmth: 4, tint: 6,
      highlights: 12, shadows: 16,
      fade: 38, grain: 4, vignette: 4,
      splitToning: { shadowColor: "#5f6a5a", highlightColor: "#d9c79a", strength: 30 }
    }
  },
  {
    id: "deep-forest-cinematic",
    name: "Deep Forest",
    description: "Плотный природный look: глубокая зелень, тёмный teal, moss, бордовые акценты, мягкий розовый свет.",
    palette: ["#1f3527", "#3a4a2e", "#7a2f2a", "#e0b8a8"],
    params: {
      brightness: -2, contrast: 20, saturation: 6,
      warmth: 8, tint: -4,
      highlights: 10, shadows: -20,
      fade: 10, grain: 14, vignette: 22,
      splitToning: { shadowColor: "#1f3d30", highlightColor: "#e0a98f", strength: 50 }
    }
  },
  {
    id: "indie-portrait-warm",
    name: "Indie Warm Portrait",
    description: "Тёплый портретный indie-film: кремовые света, terracotta-кожа, sage и dusty plum акценты.",
    palette: ["#e8d9bd", "#a9836b", "#8a9482", "#5b4a5f"],
    params: {
      brightness: 6, contrast: -4, saturation: -6,
      warmth: 18, tint: 2,
      highlights: 8, shadows: 6,
      fade: 20, grain: 8, vignette: 6,
      splitToning: { shadowColor: "#4d4a5a", highlightColor: "#e6cf9f", strength: 35 }
    }
  },
  {
    id: "golden-hour-retro-room",
    name: "Golden Hour Retro",
    description: "Ностальгический golden-hour интерьер: янтарный свет, glow, ретро-плёночная теплота, мягкие тени.",
    palette: ["#c97a2f", "#e8a33f", "#7a5230", "#2b1e14"],
    params: {
      brightness: 10, contrast: -6, saturation: 8,
      warmth: 34, tint: -4,
      highlights: 24, shadows: 18,
      fade: 22, grain: 16, vignette: 14,
      splitToning: { shadowColor: "#6a3d1f", highlightColor: "#f0b955", strength: 55 }
    }
  },
  {
    id: "honey-kitchen-interior",
    name: "Honey Kitchen",
    description: "Кухонный golden-hour: кремовые стены, медовый свет, спокойная бытовая теплота, мягкий контраст.",
    palette: ["#f0dcae", "#d99b4e", "#a97a55", "#5c4632"],
    params: {
      brightness: 8, contrast: -8, saturation: 4,
      warmth: 22, tint: 0,
      highlights: 16, shadows: 10,
      fade: 18, grain: 6, vignette: 6,
      splitToning: { shadowColor: "#6b5238", highlightColor: "#f2c979", strength: 40 }
    }
  },
  {
    id: "orchard-daylight",
    name: "Orchard Daylight",
    description: "Свежий природный look: сочная зелень без перегиба, персиковая кожа, кремовые света, фруктовые акценты.",
    palette: ["#6b8f3e", "#e8c15a", "#e8834a", "#b03a2e"],
    params: {
      brightness: 4, contrast: 8, saturation: 10,
      warmth: 12, tint: -2,
      highlights: 10, shadows: -4,
      fade: 8, grain: 4, vignette: 4,
      splitToning: { shadowColor: "#3f5a2a", highlightColor: "#f0d08a", strength: 30 }
    }
  }
];

function loadCustomPresets() {
  try {
    return JSON.parse(localStorage.getItem("customPresets") || "[]");
  } catch (e) {
    return [];
  }
}

function saveCustomPreset(preset) {
  const list = loadCustomPresets();
  list.push(preset);
  localStorage.setItem("customPresets", JSON.stringify(list));
}
