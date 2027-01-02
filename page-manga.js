const CARD_WIDTH = 1200;
const CARD_HEIGHT = 1750;

const FRAME_SRC = "gambar/manga/fr-manga.png";
const STAR_SRC = "gambar/manga/star.png";
const DEFAULT_CHARS = {
  white: "gambar/manga/art-default-tr.png",
  black: "gambar/manga/art-default-tr.png",
};

const WIN_X = 150;
const WIN_Y = 380;
const WIN_W = 900;
const WIN_H = 900;
const WIN_CX = WIN_X + WIN_W / 2;
const WIN_CY = WIN_Y + WIN_H / 2;

const canvas = document.getElementById("card-canvas");
const ctx = canvas.getContext("2d");

const presetSelect = document.getElementById("preset-select");
const cardNameInput = document.getElementById("card-name");
const levelGroup = document.getElementById("level-group");
const levelInput = document.getElementById("level-input");
const atkGroup = document.getElementById("atk-group");
const atkInput = document.getElementById("atk-input");
const defGroup = document.getElementById("def-group");
const defInput = document.getElementById("def-input");
const effectGroup = document.getElementById("effect-group");
const cardEffectInput = document.getElementById("card-effect");
const bgColorSelect = document.getElementById("bg-color");
const charGrayscale = document.getElementById("char-grayscale");
const charUpload = document.getElementById("char-upload");
const charReset = document.getElementById("char-reset");
const charPosReset = document.getElementById("char-pos-reset");
const charModeSelect = document.getElementById("char-mode");
const charCropSelect = document.getElementById("char-crop");
const charZoomGroup = document.getElementById("char-zoom-group");
const charZoomLevel = document.getElementById("char-zoom-level");
const charZoomIn = document.getElementById("char-zoom-in");
const charZoomOut = document.getElementById("char-zoom-out");
const posButtons = document.querySelectorAll(".pos-btn");
const generateBtn = document.getElementById("generate-btn");

const imageCache = new Map();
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

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function getCharCenter() {
  if (charModeSelect.value === "generic") {
    return { cx: WIN_CX + charOffsetX, cy: WIN_CY + charOffsetY };
  }
  return { cx: CARD_WIDTH / 2 + charOffsetX, cy: CARD_HEIGHT / 2 + charOffsetY };
}

function clampCharPosition() {
  // center of char must stay inside card bounds
  const { cx, cy } = getCharCenter();
  const clampedCx = clamp(cx, 0, CARD_WIDTH);
  const clampedCy = clamp(cy, 0, CARD_HEIGHT);
  charOffsetX += clampedCx - cx;
  charOffsetY += clampedCy - cy;
}

function getCharacterRect(img) {
  if (!img) return null;
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  const mode = charModeSelect.value;

  if (mode === "generic") {
    const scale = Math.min(WIN_W / iw, WIN_H / ih);
    const w = iw * scale;
    const h = ih * scale;
    return {
      x: WIN_CX - w / 2 + charOffsetX,
      y: WIN_CY - h / 2 + charOffsetY,
      w,
      h,
    };
  }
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

function drawOutlinedText(text, x, y, options = {}) {
  const {
    fill = "#000000",
    stroke = "#ffffff",
    lineWidth = 6,
    shadowBlur = 0,
    shadowColor = "transparent",
  } = options;
  ctx.save();
  ctx.lineJoin = "round";
  ctx.miterLimit = 2;
  ctx.shadowColor = shadowColor;
  ctx.shadowBlur = shadowBlur;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 2;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.strokeText(text, x, y);
  ctx.shadowColor = "transparent";
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function drawCardName() {
  const text = (cardNameInput.value || "").trim();
  if (!text) return;
  ctx.save();
  ctx.font = 'small-caps bold 96px "TitleSmallCaps", serif';
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  const maxWidth = 960;
  const measured = ctx.measureText(text).width;
  const scaleX = measured > maxWidth ? maxWidth / measured : 1;
  ctx.translate(90, 205);
  ctx.scale(scaleX, 1);
  drawOutlinedText(text, 0, 0, { lineWidth: 10, shadowBlur: 0 });
  ctx.restore();
}

const STAR_BORDER = 4;
const CHAR_BORDER = 2;
const silhouetteCache = new Map();

function getSilhouette(img, color = "#ffffff") {
  if (!img) return null;
  const cacheKey = `${color}:${img.src || img}`;
  if (silhouetteCache.has(cacheKey)) return silhouetteCache.get(cacheKey);
  const c = document.createElement("canvas");
  c.width = img.naturalWidth || img.width;
  c.height = img.naturalHeight || img.height;
  const cctx = c.getContext("2d");
  cctx.drawImage(img, 0, 0);
  cctx.globalCompositeOperation = "source-in";
  cctx.fillStyle = color;
  cctx.fillRect(0, 0, c.width, c.height);
  silhouetteCache.set(cacheKey, c);
  return c;
}

function drawImageWithBorder(img, x, y, w, h, border, color = "#ffffff") {
  const sil = getSilhouette(img, color);
  if (sil && border > 0) {
    for (const ox of [-border, 0, border]) {
      for (const oy of [-border, 0, border]) {
        if (ox !== 0 || oy !== 0) {
          ctx.drawImage(sil, x + ox, y + oy, w, h);
        }
      }
    }
  }
  ctx.drawImage(img, x, y, w, h);
}

function drawStars(img, count, alignRight) {
  if (!img || count <= 0) return;
  const clamped = Math.max(1, Math.min(12, count));
  const leftEdge = 96;
  const rightEdge = 1112;
  const size = 68;
  const gap = (rightEdge - leftEdge - 12 * size) / 11;
  const startX = alignRight
    ? rightEdge - clamped * size - (clamped - 1) * gap
    : leftEdge;
  for (let i = 0; i < clamped; i++) {
    drawImageWithBorder(img, startX + i * (size + gap), 222, size, size, STAR_BORDER);
  }
}

function drawLevelOrType(presetKey, starImg) {
  if (presetKey === "normal" || presetKey === "effect") {
    const level = parseInt(levelInput.value, 10) || 0;
    drawStars(starImg, level, true);
    return;
  }
  const label = presetKey === "spell" ? "(Spell Card)" : "(Trap Card)";
  ctx.save();
  ctx.font = '60px "textEffectFont", serif';
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "center";
  drawOutlinedText(label, 600, 290, { lineWidth: 10, shadowBlur: 0 });
  ctx.restore();
}

function wrapLines(text, maxWidth) {
  const paragraphs = (text || "").replace(/\r\n/g, "\n").split("\n");
  const lines = [];
  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      lines.push("");
      continue;
    }
    const words = trimmed.split(/\s+/);
    let line = "";
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width <= maxWidth || !line) line = test;
      else {
        lines.push(line);
        line = word;
      }
    }
    lines.push(line);
  }
  return lines;
}

function drawJustifiedLine(line, x, y, maxWidth) {
  const words = line.split(/\s+/).filter(Boolean);
  if (words.length <= 1) {
    drawOutlinedText(line, x, y, { lineWidth: 10, shadowBlur: 0 });
    return;
  }
  const widths = words.map((w) => ctx.measureText(w).width);
  const wordsWidth = widths.reduce((a, b) => a + b, 0);
  const gap = (maxWidth - wordsWidth) / (words.length - 1);
  let cursorX = x;
  words.forEach((w, i) => {
    drawOutlinedText(w, cursorX, y, { lineWidth: 10, shadowBlur: 0 });
    cursorX += widths[i] + gap;
  });
}

function drawDescription(presetKey) {
  if (presetKey === "normal") return;
  const text = (cardEffectInput.value || "").trim();
  if (!text) return;

  const boxX = 110;
  const boxY = 1340;
  const boxW = 980;
  const boxH = presetKey === "effect" ? 200 : 320;

  ctx.save();
  ctx.fillStyle = "#000000";
  ctx.textBaseline = "top";
  ctx.textAlign = "left";

  let fontSize = 50;
  const minFontSize = 18;
  let lines = [];
  let lineHeight = fontSize * 1.3;
  while (fontSize >= minFontSize) {
    ctx.font = `${fontSize}px "textEffectFont", serif`;
    lineHeight = fontSize * 1.3;
    lines = wrapLines(text, boxW);
    if (lines.length * lineHeight <= boxH) break;
    fontSize -= 2;
  }
  ctx.font = `${fontSize}px "textEffectFont", serif`;
  let drawY = boxY;
  for (let i = 0; i < lines.length; i++) {
    const lineY = drawY + i * lineHeight;
    if (lineY + lineHeight > boxY + boxH) break;
    if (lines[i]) {
      const isLastOfPara = i === lines.length - 1 || lines[i + 1] === "";
      if (!isLastOfPara && lines[i].split(/\s+/).length > 1) {
        drawJustifiedLine(lines[i], boxX, lineY, boxW);
      } else {
        drawOutlinedText(lines[i], boxX, lineY, { lineWidth: 10, shadowBlur: 0 });
      }
    }
  }
  ctx.restore();
}

function drawStats(presetKey) {
  const atk = (atkInput.value || "").trim() || "0";
  const def = (defInput.value || "").trim() || "0";
  ctx.save();
  ctx.fillStyle = "#000000";
  if (presetKey === "normal") {
    ctx.font = 'bold 70px "TitleSmallCaps", serif';
    ctx.textAlign = "right";
    ctx.textBaseline = "alphabetic";
    drawOutlinedText(`ATK/ ${atk}`, 1050, 1430, { lineWidth: 10, shadowBlur: 0 });
    drawOutlinedText(`DEF/ ${def}`, 1050, 1580, { lineWidth: 10, shadowBlur: 0 });
  } else if (presetKey === "effect") {
    ctx.font = 'bold 60px "TitleSmallCaps", serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    drawOutlinedText(`ATK/ ${atk}     DEF/ ${def}`, 600, 1600, { lineWidth: 10, shadowBlur: 0 });
  }
  ctx.restore();
}

function syncPresetUI() {
  const preset = presetSelect.value;
  const isMonster = preset === "normal" || preset === "effect";
  levelGroup.classList.toggle("hidden", !isMonster);
  atkGroup.classList.toggle("hidden", !isMonster);
  defGroup.classList.toggle("hidden", !isMonster);
  effectGroup.classList.toggle("hidden", preset === "normal");
}

async function renderCard() {
  const preset = presetSelect.value;
  const bgColors = { white: "#ffffff", black: "#000000", gray: "#808080" };
  const bgFill = bgColors[bgColorSelect.value] || bgColors.white;
  const defaultCharSrc = customCharUrl || DEFAULT_CHARS[bgColorSelect.value] || DEFAULT_CHARS.white;

  const [frameImg, starImg, charImg] = await Promise.all([
    loadImage(FRAME_SRC),
    loadImage(STAR_SRC),
    loadImage(defaultCharSrc),
  ]);

  clampCharPosition();

  charZoomGroup.classList.toggle("hidden", charModeSelect.value !== "manual");
  charZoomLevel.value = String(Math.round(charZoom * 100));

  const charRect = getCharacterRect(charImg);
  const expandCanvas = charCropSelect.value === "uncrop-canvas" && charRect;

  let minX = 0;
  let minY = 0;
  let outW = CARD_WIDTH;
  let outH = CARD_HEIGHT;
  if (expandCanvas) {
    minX = Math.min(0, charRect.x);
    minY = Math.min(0, charRect.y);
    outW = Math.ceil(Math.max(CARD_WIDTH, charRect.x + charRect.w) - minX);
    outH = Math.ceil(Math.max(CARD_HEIGHT, charRect.y + charRect.h) - minY);
  }

  if (canvas.width !== outW || canvas.height !== outH) {
    canvas.width = outW;
    canvas.height = outH;
  }

  ctx.clearRect(0, 0, outW, outH);
  ctx.save();
  ctx.translate(-minX, -minY);

  ctx.fillStyle = bgFill;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  if (frameImg) {
    ctx.drawImage(frameImg, 0, 0, CARD_WIDTH, CARD_HEIGHT);
  }

  if (charRect) {
    ctx.save();
    if (charCropSelect.value === "crop") {
      ctx.beginPath();
      ctx.rect(WIN_X, WIN_Y, WIN_W, WIN_H);
      ctx.clip();
    }
    if (charGrayscale.checked) ctx.filter = "grayscale(1)";
    drawImageWithBorder(
      charImg,
      charRect.x,
      charRect.y,
      charRect.w,
      charRect.h,
      CHAR_BORDER,
      "#000000"
    );
    ctx.restore();
  }

  drawCardName();
  drawLevelOrType(preset, starImg);
  drawDescription(preset);
  drawStats(preset);
  ctx.restore();
}

charUpload.addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  customCharUrl = await readFileAsDataUrl(file);
  charOffsetX = 0;
  charOffsetY = 0;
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
    clampCharPosition();
    renderCard();
  });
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
  clampCharPosition();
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

presetSelect.addEventListener("change", () => {
  syncPresetUI();
  renderCard();
});

[
  cardNameInput,
  levelInput,
  atkInput,
  defInput,
  cardEffectInput,
  bgColorSelect,
  charGrayscale,
  charModeSelect,
  charCropSelect,
].forEach((el) => {
  el.addEventListener("input", renderCard);
  el.addEventListener("change", renderCard);
});

generateBtn.addEventListener("click", () => {
  const rawName = (cardNameInput.value || "manga-card")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const link = document.createElement("a");
  link.download = `${rawName || "manga-card"}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
});

syncPresetUI();
renderCard();

Promise.allSettled([
  document.fonts.load('96px "TitleSmallCaps"'),
  document.fonts.load('46px "textEffectFont"'),
  document.fonts.load('48px "TitleSmallCaps"'),
  document.fonts.ready,
]).then(() => {
  renderCard();
});
