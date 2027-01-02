const CARD_WIDTH = 1200;
const CARD_HEIGHT = 1750;

const PRESETS = {
  "normal-spell": {
    frame: "gambar/fr-spell-half.png",
    frameGeneric: "gambar/fr-generic-spell.png",
    frameTransparent: "gambar/fr-g-tr-spell.png",
    orb: "gambar/SPELL.svg",
    typeText: "Spell Card",
    icon: null,
  },
  "ritual-spell": {
    frame: "gambar/fr-spell-half.png",
    frameGeneric: "gambar/fr-generic-spell.png",
    frameTransparent: "gambar/fr-g-tr-spell.png",
    orb: "gambar/SPELL.svg",
    typeText: "Spell Card",
    icon: "gambar/type-st-ritual.png",
  },
  "equip-spell": {
    frame: "gambar/fr-spell-half.png",
    frameGeneric: "gambar/fr-generic-spell.png",
    frameTransparent: "gambar/fr-g-tr-spell.png",
    orb: "gambar/SPELL.svg",
    typeText: "Spell Card",
    icon: "gambar/type-st-equip.png",
  },
  "continuous-spell": {
    frame: "gambar/fr-spell-half.png",
    frameGeneric: "gambar/fr-generic-spell.png",
    frameTransparent: "gambar/fr-g-tr-spell.png",
    orb: "gambar/SPELL.svg",
    typeText: "Spell Card",
    icon: "gambar/type-st-continuous.png",
  },
  "quickplay-spell": {
    frame: "gambar/fr-spell-half.png",
    frameGeneric: "gambar/fr-generic-spell.png",
    frameTransparent: "gambar/fr-g-tr-spell.png",
    orb: "gambar/SPELL.svg",
    typeText: "Spell Card",
    icon: "gambar/type-st-quickplay.png",
  },
  "field-spell": {
    frame: "gambar/fr-spell-half.png",
    frameGeneric: "gambar/fr-generic-spell.png",
    frameTransparent: "gambar/fr-g-tr-spell.png",
    orb: "gambar/SPELL.svg",
    typeText: "Spell Card",
    icon: "gambar/type-st-field.png",
  },
  "normal-trap": {
    frame: "gambar/fr-trap-half.png",
    frameGeneric: "gambar/fr-generic-trap.png",
    frameTransparent: "gambar/fr-g-tr-trap.png",
    orb: "gambar/TRAP.svg",
    typeText: "Trap Card",
    icon: null,
  },
  "continuous-trap": {
    frame: "gambar/fr-trap-half.png",
    frameGeneric: "gambar/fr-generic-trap.png",
    frameTransparent: "gambar/fr-g-tr-trap.png",
    orb: "gambar/TRAP.svg",
    typeText: "Trap Card",
    icon: "gambar/type-st-continuous.png",
  },
  "counter-trap": {
    frame: "gambar/fr-trap-half.png",
    frameGeneric: "gambar/fr-generic-trap.png",
    frameTransparent: "gambar/fr-g-tr-trap.png",
    orb: "gambar/TRAP.svg",
    typeText: "Trap Card",
    icon: "gambar/type-st-counter.png",
  },
};

const canvas = document.getElementById("card-canvas");
const ctx = canvas.getContext("2d");

const presetSelect = document.getElementById("preset-select");
const toggleDescriptor = document.getElementById("toggle-descriptor");
const frameStyleSelect = document.getElementById("frame-style-select");
const toggleCharacter = document.getElementById("toggle-character");
const cardNameInput = document.getElementById("card-name");
const cardDescInput = document.getElementById("card-desc");
const bgUpload = document.getElementById("bg-upload");
const bgReset = document.getElementById("bg-reset");
const bgModeSelect = document.getElementById("bg-mode");
const charUpload = document.getElementById("char-upload");
const charReset = document.getElementById("char-reset");
const charModeSelect = document.getElementById("char-mode");
const charCropSelect = document.getElementById("char-crop");
const toggleCharShadow = document.getElementById("toggle-char-shadow");
const charShadowGroup = document.getElementById("char-shadow-group");
const charShadowColor = document.getElementById("char-shadow-color");
const charZoomGroup = document.getElementById("char-zoom-group");
const charZoomLevel = document.getElementById("char-zoom-level");
const charZoomIn = document.getElementById("char-zoom-in");
const charZoomOut = document.getElementById("char-zoom-out");
const charPosReset = document.getElementById("char-pos-reset");
const posButtons = document.querySelectorAll(".pos-btn");
const generateBtn = document.getElementById("generate-btn");

const imageCache = new Map();
let customBgUrl = null;
let customCharUrl = null;
let charOffsetX = 0;
let charOffsetY = 0;
let charZoom = 1;
let isDraggingChar = false;
let dragStartX = 0;
let dragStartY = 0;
let dragInitialOffsetX = 0;
let dragInitialOffsetY = 0;

function loadImage(src) {
  if (!src) return Promise.resolve(null);
  if (imageCache.has(src)) return imageCache.get(src);

  const promise = new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
  imageCache.set(src, promise);
  return promise;
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function getCharacterRect(img, mode) {
  if (!img) return null;
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;

  if (mode === "stretch") {
    return { x: charOffsetX, y: charOffsetY, w: CARD_WIDTH, h: CARD_HEIGHT };
  }
  if (mode === "cover") {
    const scale = Math.max(CARD_WIDTH / iw, CARD_HEIGHT / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    return {
      x: (CARD_WIDTH - dw) / 2 + charOffsetX,
      y: (CARD_HEIGHT - dh) / 2 + charOffsetY,
      w: dw,
      h: dh,
    };
  }
  if (mode === "fit") {
    const scale = Math.min(CARD_WIDTH / iw, CARD_HEIGHT / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    return {
      x: (CARD_WIDTH - dw) / 2 + charOffsetX,
      y: (CARD_HEIGHT - dh) / 2 + charOffsetY,
      w: dw,
      h: dh,
    };
  }
  if (mode === "manual") {
    const dw = iw * charZoom;
    const dh = ih * charZoom;
    return {
      x: (CARD_WIDTH - dw) / 2 + charOffsetX,
      y: (CARD_HEIGHT - dh) / 2 + charOffsetY,
      w: dw,
      h: dh,
    };
  }
  return {
    x: (CARD_WIDTH - iw) / 2 + charOffsetX,
    y: (CARD_HEIGHT - ih) / 2 + charOffsetY,
    w: iw,
    h: ih,
  };
}

function drawBackground(bgImg, mode) {
  if (!bgImg) return;
  const iw = bgImg.naturalWidth || bgImg.width;
  const ih = bgImg.naturalHeight || bgImg.height;

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, CARD_WIDTH, CARD_HEIGHT);
  ctx.clip();

  if (mode === "cover") {
    const scale = Math.max(CARD_WIDTH / iw, CARD_HEIGHT / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    ctx.drawImage(bgImg, (CARD_WIDTH - dw) / 2, (CARD_HEIGHT - dh) / 2, dw, dh);
  } else {
    ctx.drawImage(bgImg, 0, 0, CARD_WIDTH, CARD_HEIGHT);
  }

  ctx.restore();
}

function drawOutlinedText(text, x, y, options = {}) {
  const {
    fill = "#ffffff",
    stroke = "#000000",
    lineWidth = 8,
    shadowBlur = 10,
    shadowColor = "rgba(0, 0, 0, 0.85)",
  } = options;

  ctx.save();
  ctx.lineJoin = "round";
  ctx.miterLimit = 2;
  ctx.shadowColor = shadowColor;
  ctx.shadowBlur = shadowBlur;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 3;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.strokeText(text, x, y);
  ctx.shadowColor = "transparent";
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function drawCardName(name, orbX) {
  const text = (name || "").trim();
  if (!text) return;

  const startX = 90;
  const baselineY = 164;
  const maxWidth = orbX - 24 - startX;

  const frameStyle = frameStyleSelect.value;
  const isGeneric = frameStyle === "generic" || frameStyle === "generic-transparent";

  ctx.save();
  ctx.font = `${isGeneric ? "bold " : ""}74px "TitleSmallCaps", serif`;
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";

  const measured = ctx.measureText(text).width;
  const scaleX = measured > maxWidth && measured > 0 ? maxWidth / measured : 1;

  ctx.translate(startX, baselineY);
  ctx.scale(scaleX, 1);
  drawOutlinedText(text, 0, 0, {
    lineWidth: isGeneric ? 6 : 10,
    shadowBlur: isGeneric ? 0 : 12,
    ...(isGeneric ? { stroke: "#000000", shadowColor: "transparent" } : {}),
  });
  ctx.restore();
}

function drawCardType(typeText, iconImg) {
  const rightX = 1077;
  const baselineY = 266;

  ctx.save();
  ctx.font = '44px "TitleSmallCaps", serif';
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";

  const openBracket = "[";
  const closeBracket = "]";
  const iconSize = 50;
  const iconGap = 8;

  const openW = ctx.measureText(openBracket).width;
  const labelW = ctx.measureText(typeText).width;
  const closeW = ctx.measureText(closeBracket).width;
  const iconBlockW = iconImg ? iconGap + iconSize + 4 : 0;
  const totalW = openW + labelW + iconBlockW + closeW;

  let cursorX = rightX - totalW;

  drawOutlinedText(openBracket + typeText, cursorX, baselineY, {
    fill: "#000000",
    stroke: "#ffffff",
    lineWidth: 6,
    shadowBlur: 8,
    shadowColor: "rgba(255, 255, 255, 0.9)",
  });
  cursorX += openW + labelW;

  if (iconImg) {
    const iconY = baselineY - iconSize + 12;
    ctx.drawImage(iconImg, cursorX + iconGap, iconY, iconSize, iconSize);
    cursorX += iconBlockW;
  }

  drawOutlinedText(closeBracket, cursorX, baselineY, {
    fill: "#000000",
    stroke: "#ffffff",
    lineWidth: 6,
    shadowBlur: 8,
    shadowColor: "rgba(255, 255, 255, 0.9)",
  });
  ctx.restore();
}

function wrapLines(text, maxWidth) {
  const paragraphs = text.split("\n");
  const lines = [];

  for (const para of paragraphs) {
    const words = para.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push("");
      continue;
    }

    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const candidate = current + " " + words[i];
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }
  return lines;
}

function drawJustifiedLines(lines, x, y, maxWidth, lineHeight, bottomLimit) {
  lines.forEach((line, idx) => {
    const lineY = y + idx * lineHeight;
    if (lineY + lineHeight > bottomLimit) return;

    const words = line.split(/\s+/).filter(Boolean);
    const isLastOfParagraph = idx === lines.length - 1 || lines[idx + 1] === "";
    if (words.length < 2 || isLastOfParagraph) {
      ctx.fillText(line, x, lineY);
      return;
    }

    const widths = words.map((w) => ctx.measureText(w).width);
    const wordsWidth = widths.reduce((a, b) => a + b, 0);
    const gap = (maxWidth - wordsWidth) / (words.length - 1);
    let cursorX = x;
    words.forEach((w, i) => {
      ctx.fillText(w, cursorX, lineY);
      cursorX += widths[i] + gap;
    });
  });
}

function drawDescription(descText) {
  const text = (descText || "").trim();
  if (!text) return;

  const boxX = 94;
  const boxY = 1326;
  const maxWidth = 1008;
  const maxHeight = 310;

  let fontSize = 38;
  let lines = [];
  let lineHeight = fontSize * 1.25;

  while (fontSize >= 18) {
    ctx.font = `${fontSize}px "textEffectFont", serif`;
    lineHeight = fontSize * 1.25;
    lines = wrapLines(text, maxWidth);
    if (lines.length * lineHeight <= maxHeight) {
      break;
    }
    fontSize -= 2;
  }

  ctx.save();
  ctx.font = `${fontSize}px "textEffectFont", serif`;
  ctx.fillStyle = "#111111";
  ctx.textBaseline = "top";
  ctx.textAlign = "left";
  ctx.shadowColor = "rgba(255, 255, 255, 0.9)";
  ctx.shadowBlur = 6;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;

  drawJustifiedLines(lines, boxX, boxY, maxWidth, lineHeight, boxY + maxHeight + 4);
  ctx.restore();
}

async function renderCard() {
  const preset = PRESETS[presetSelect.value] || PRESETS["normal-spell"];
  const bgSrc = customBgUrl || "gambar/hutan1.png";
  const charSrc = customCharUrl || "gambar/anglingdharma3.webp";

  charZoomGroup.classList.toggle("hidden", charModeSelect.value !== "manual");
  charZoomLevel.value = String(Math.round(charZoom * 100));
  charShadowGroup.classList.toggle("hidden", !toggleCharShadow.checked);

  const frameStyle = frameStyleSelect.value;
  const isGeneric = frameStyle === "generic" || frameStyle === "generic-transparent";
  const frameSrc = frameStyle === "generic-transparent"
    ? preset.frameTransparent
    : isGeneric
      ? preset.frameGeneric
      : preset.frame;
  const textBoxSrc = isGeneric ? "gambar/text-box-generic.png" : "gambar/text-box.png";

  try {
    const [bgImg, frameImg, charImg, orbImg, textBoxImg, iconImg] =
      await Promise.all([
        loadImage(bgSrc),
        loadImage(frameSrc),
        loadImage(charSrc),
        loadImage(preset.orb),
        loadImage(textBoxSrc),
        loadImage(preset.icon),
      ]);

    const charRect = toggleCharacter.checked
      ? getCharacterRect(charImg, charModeSelect.value)
      : null;
    const uncrop = charCropSelect.value === "uncrop" && charRect;

    const minX = uncrop ? Math.min(0, charRect.x) : 0;
    const minY = uncrop ? Math.min(0, charRect.y) : 0;
    const maxX = uncrop ? Math.max(CARD_WIDTH, charRect.x + charRect.w) : CARD_WIDTH;
    const maxY = uncrop ? Math.max(CARD_HEIGHT, charRect.y + charRect.h) : CARD_HEIGHT;

    const outW = Math.ceil(maxX - minX);
    const outH = Math.ceil(maxY - minY);

    if (canvas.width !== outW || canvas.height !== outH) {
      canvas.width = outW;
      canvas.height = outH;
    }

    ctx.clearRect(0, 0, outW, outH);
    ctx.save();
    ctx.translate(-minX, -minY);

    // 1. Background
    drawBackground(bgImg, bgModeSelect.value);

    // 2. Frame
    if (frameImg) {
      ctx.drawImage(frameImg, 0, 0, CARD_WIDTH, CARD_HEIGHT);
    }

    // 3. Character
    if (charImg && charRect) {
      if (toggleCharShadow.checked) {
        ctx.save();
        ctx.shadowColor = charShadowColor.value;
        ctx.shadowBlur = 50;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
        ctx.drawImage(charImg, charRect.x, charRect.y, charRect.w, charRect.h);
        ctx.restore();
      } else {
        ctx.drawImage(charImg, charRect.x, charRect.y, charRect.w, charRect.h);
      }
    }

    // 4. Descriptor (Orb, Nama Kartu, Type) & 5. Text Box & Deskripsi
    if (toggleDescriptor.checked) {
      const orbX = 1010;
      const orbY = 90;
      if (orbImg) {
        ctx.drawImage(orbImg, orbX, orbY, 100, 100);
      }
      drawCardName(cardNameInput.value, orbX);
      drawCardType(preset.typeText, iconImg);

      if (textBoxImg) {
        ctx.drawImage(textBoxImg, 58, 1286, 1084, 384);
      }
      drawDescription(cardDescInput.value);
    }

    ctx.restore();
  } catch (err) {
    console.error("Gagal merender kartu:", err);
  }
}

bgUpload.addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  customBgUrl = await readFileAsDataUrl(file);
  renderCard();
});

bgReset.addEventListener("click", () => {
  customBgUrl = null;
  bgUpload.value = "";
  renderCard();
});

charUpload.addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  customCharUrl = await readFileAsDataUrl(file);
  renderCard();
});

charReset.addEventListener("click", () => {
  customCharUrl = null;
  charUpload.value = "";
  charOffsetX = 0;
  charOffsetY = 0;
  charZoom = 1;
  renderCard();
});

charPosReset.addEventListener("click", () => {
  charOffsetX = 0;
  charOffsetY = 0;
  renderCard();
});

posButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    charOffsetX += Number(btn.dataset.dx || 0);
    charOffsetY += Number(btn.dataset.dy || 0);
    renderCard();
  });
});

function applyCharZoom(factor) {
  charZoom = Math.min(10, Math.max(0.1, charZoom * factor));
  renderCard();
}

charZoomIn.addEventListener("click", () => applyCharZoom(1.25));
charZoomOut.addEventListener("click", () => applyCharZoom(1 / 1.25));

charZoomLevel.addEventListener("change", () => {
  const pct = parseFloat(charZoomLevel.value);
  if (Number.isNaN(pct)) {
    charZoomLevel.value = String(Math.round(charZoom * 100));
    return;
  }
  charZoom = Math.min(10, Math.max(0.1, pct / 100));
  renderCard();
});

canvas.addEventListener("pointerdown", (e) => {
  isDraggingChar = true;
  dragStartX = e.clientX;
  dragStartY = e.clientY;
  dragInitialOffsetX = charOffsetX;
  dragInitialOffsetY = charOffsetY;
  canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener("pointermove", (e) => {
  if (!isDraggingChar) return;
  const rect = canvas.getBoundingClientRect();
  const scaleX = CARD_WIDTH / rect.width;
  const scaleY = CARD_HEIGHT / rect.height;
  charOffsetX = dragInitialOffsetX + (e.clientX - dragStartX) * scaleX;
  charOffsetY = dragInitialOffsetY + (e.clientY - dragStartY) * scaleY;
  renderCard();
});

function stopDraggingChar(e) {
  if (!isDraggingChar) return;
  isDraggingChar = false;
  if (canvas.hasPointerCapture(e.pointerId)) {
    canvas.releasePointerCapture(e.pointerId);
  }
}

canvas.addEventListener("pointerup", stopDraggingChar);
canvas.addEventListener("pointercancel", stopDraggingChar);

presetSelect.addEventListener("change", renderCard);
toggleDescriptor.addEventListener("change", renderCard);
frameStyleSelect.addEventListener("change", renderCard);
toggleCharacter.addEventListener("change", renderCard);
cardNameInput.addEventListener("input", renderCard);
cardDescInput.addEventListener("input", renderCard);
charModeSelect.addEventListener("change", renderCard);
charCropSelect.addEventListener("change", renderCard);
bgModeSelect.addEventListener("change", renderCard);
toggleCharShadow.addEventListener("change", renderCard);
charShadowColor.addEventListener("input", renderCard);

generateBtn.addEventListener("click", () => {
  const rawName = (cardNameInput.value || "overframe-card")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const link = document.createElement("a");
  link.download = `${rawName || "overframe-card"}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
});

renderCard();

Promise.allSettled([
  document.fonts.load('120px "TitleSmallCaps"'),
  document.fonts.load('38px "textEffectFont"'),
  document.fonts.ready,
]).then(() => {
  renderCard();
});
