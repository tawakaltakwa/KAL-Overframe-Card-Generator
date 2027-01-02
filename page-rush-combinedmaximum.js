const CARD_WIDTH = 1200;
const CARD_HEIGHT = 1750;
const CANVAS_WIDTH = CARD_WIDTH * 3;
const CANVAS_HEIGHT = CARD_HEIGHT;
const canvas = document.getElementById("card-canvas");
const ctx = canvas.getContext("2d");
const ORBS = { light: "gambar/LIGHT.svg", dark: "gambar/DARK.svg", fire: "gambar/FIRE.svg", water: "gambar/WATER.svg", earth: "gambar/EARTH.svg", wind: "gambar/WIND.svg" };
const cards = [
  { key: "l", offset: 0, position: "left", suffix: " [L]", char: null, userChar: null, x: 0, y: 0, charZoom: 1, mode: "fit", crop: "crop" },
  { key: "c", offset: CARD_WIDTH, position: "center", suffix: "", char: null, userChar: null, x: 0, y: 0, charZoom: 1, mode: "fit", crop: "crop" },
  { key: "r", offset: CARD_WIDTH * 2, position: "right", suffix: " [R]", char: null, userChar: null, x: 0, y: 0, charZoom: 1, mode: "fit", crop: "crop" },
];
const cache = new Map();
let dragging = null;
let charZoom = 1;

function $(id) { return document.getElementById(id); }
function loadImage(src) {
  if (!src) return Promise.resolve(null);
  if (cache.has(src)) return Promise.resolve(cache.get(src));
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => { cache.set(src, img); resolve(img); };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}
function loadUserImage(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  });
}
function clamp(value, min, max) { return Math.min(max, Math.max(min, value)); }
function value(card, suffix) { return $(`${suffix}-${card.key}`).value.trim(); }
function getMode() { return $("char-mode-global").value; }
function getDrawSize(img, card) {
  const mode = getMode();
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (mode === "original") return { w: iw, h: ih };
  if (mode === "manual") return { w: iw * charZoom, h: ih * charZoom };
  if (mode === "stretch") return { w: CARD_WIDTH, h: CARD_HEIGHT };
  const ratio = iw / ih;
  const cardRatio = CARD_WIDTH / CARD_HEIGHT;
  if (mode === "fit") {
    return ratio > cardRatio ? { w: CARD_WIDTH, h: CARD_WIDTH / ratio } : { w: CARD_HEIGHT * ratio, h: CARD_HEIGHT };
  }
  return ratio > cardRatio ? { w: CARD_HEIGHT * ratio, h: CARD_HEIGHT } : { w: CARD_WIDTH, h: CARD_WIDTH / ratio };
}
function clampPosition(card) {
  card.x = clamp(card.x, -CARD_WIDTH / 2, CARD_WIDTH / 2);
  card.y = clamp(card.y, -CARD_HEIGHT / 2, CARD_HEIGHT / 2);
}
function drawOutlinedText(text, x, y, options = {}) {
  const { fill = "#000000", stroke = "#ffffff", lineWidth = 8, shadowBlur = 10, shadowColor = "rgba(0, 0, 0, 0.85)" } = options;
  ctx.save();
  ctx.lineJoin = "round";
  ctx.shadowColor = shadowColor;
  ctx.shadowBlur = shadowBlur;
  ctx.shadowOffsetY = 3;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.strokeText(text, x, y);
  ctx.shadowColor = "transparent";
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
  ctx.restore();
}
function drawCover(img, x, y, w, h) {
  const ratio = img.width / img.height;
  const target = w / h;
  if (ratio > target) {
    const drawH = h, drawW = h * ratio;
    ctx.drawImage(img, x + (w - drawW) / 2, y, drawW, drawH);
  } else {
    const drawW = w, drawH = w / ratio;
    ctx.drawImage(img, x, y + (h - drawH) / 2, drawW, drawH);
  }
}
function wrapSegmentLines(text, maxWidth) {
  const paragraphs = (text || "").replace(/\r\n/g, "\n").split("\n");
  const lines = [];
  for (const paragraph of paragraphs) {
    const trimmed = paragraph.trim();
    if (!trimmed) {
      lines.push({ text: "", justify: false });
      continue;
    }
    const words = trimmed.split(/\s+/);
    let currentLine = "";
    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      if (ctx.measureText(testLine).width <= maxWidth) currentLine = testLine;
      else {
        if (currentLine) lines.push({ text: currentLine, justify: true });
        currentLine = word;
      }
    }
    if (currentLine) lines.push({ text: currentLine, justify: false });
  }
  return lines;
}
function drawJustifiedLine(line, x, y, maxWidth) {
  const words = line.split(/\s+/);
  if (words.length <= 1) {
    ctx.fillText(line, x, y);
    return;
  }
  const totalWordsWidth = words.reduce((sum, word) => sum + ctx.measureText(word).width, 0);
  const spacePerGap = (maxWidth - totalWordsWidth) / (words.length - 1);
  if (spacePerGap > ctx.measureText(" ").width * 3.5) {
    ctx.fillText(line, x, y);
    return;
  }
  let cursorX = x;
  for (const word of words) {
    ctx.fillText(word, cursorX, y);
    cursorX += ctx.measureText(word).width + spacePerGap;
  }
}
function getEffectType(card) {
  const selected = document.querySelector(`input[name="effect-type-${card.key}"]:checked`);
  return selected?.value || "effect";
}
function getEffectLabel(type) {
  if (type === "multi") return "[MULTI-CHOICE EFFECT]";
  if (type === "continuous") return "[CONTINUOUS EFFECT]";
  return "[EFFECT]";
}
function drawDescription(x, y, w, h, card) {
  const rule = value(card, "rule");
  const segments = [];
  if (rule) segments.push(rule);
  segments.push(`[REQUIREMENT] ${value(card, "req") || "None"}`);
  segments.push(`${getEffectLabel(getEffectType(card))} ${value(card, "effect") || "None"}`);
  const fullText = segments.join("\n");
  const boxX = x + 100;
  const boxY = y + 300;
  const boxWidth = w - 84;
  const boxHeight = h - 320;
  ctx.save();
  ctx.fillStyle = "#111111";
  ctx.textBaseline = "top";
  ctx.textAlign = "left";
  let fontSize = 38;
  const minFontSize = 16;
  let finalLines = [];
  let lineHeight = fontSize * 1.24;
  while (fontSize >= minFontSize) {
    ctx.font = `${fontSize}px "textEffectFont", serif`;
    lineHeight = fontSize * 1.24;
    finalLines = wrapSegmentLines(fullText, boxWidth);
    if (finalLines.length * lineHeight <= boxHeight) break;
    fontSize -= 1;
  }
  ctx.font = `${fontSize}px "textEffectFont", serif`;
  let drawY = boxY;
  for (const line of finalLines) {
    if (drawY + lineHeight > boxY + boxHeight + 4) break;
    if (line.text) {
      if (line.justify) drawJustifiedLine(line.text, boxX, drawY, boxWidth);
      else ctx.fillText(line.text, boxX, drawY);
    }
    drawY += lineHeight;
  }
  ctx.restore();
}
let customBgImg = null;
const bgUploadEl = document.getElementById("bg-upload");
const bgResetEl = document.getElementById("bg-reset");
const bgModeEl = document.getElementById("bg-mode");

if (bgUploadEl) {
  bgUploadEl.addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    customBgImg = await loadUserImage(file);
    renderCard();
  });
}
if (bgResetEl) {
  bgResetEl.addEventListener("click", () => {
    customBgImg = null;
    if (bgUploadEl) bgUploadEl.value = "";
    renderCard();
  });
}
if (bgModeEl) {
  bgModeEl.addEventListener("change", renderCard);
}

async function renderCard() {
  const background = customBgImg || (await loadImage("gambar/rush/langit-bg.png"));
  const frameMode = $("frame-mode-global") ? $("frame-mode-global").value : "default";
  const frames =
    frameMode === "partial-fade"
      ? {
          l: await loadImage("gambar/rush/fr-rush-max-fade1-l.png"),
          c: await loadImage("gambar/rush/fr-rush-max-fade1-c.png"),
          r: await loadImage("gambar/rush/fr-rush-max-fade1-r.png"),
        }
      : frameMode === "open-neighbor"
        ? {
            l: await loadImage("gambar/rush/fr-rush-max-open1-l.png"),
            c: await loadImage("gambar/rush/fr-rush-max-open1-c.png"),
            r: await loadImage("gambar/rush/fr-rush-max-open1-r.png"),
          }
        : {
            l: await loadImage("gambar/rush/fr-rush-effect.png"),
            c: await loadImage("gambar/rush/fr-rush-effect.png"),
            r: await loadImage("gambar/rush/fr-rush-effect.png"),
          };
  const texts = { l: await loadImage("gambar/rush/tb-rush-effect.png"), c: await loadImage("gambar/rush/tb-rush-maximum.png"), r: await loadImage("gambar/rush/tb-rush-effect.png") };
  const defaultChars = {
    l: await loadImage("gambar/rush/kalari-l.webp"),
    c: await loadImage("gambar/rush/langah-full.webp"),
    r: await loadImage("gambar/rush/wasindri-r.webp"),
  };
  const orbs = Object.fromEntries(await Promise.all(Object.entries(ORBS).map(async ([key, src]) => [key, await loadImage(src)])));
  for (const card of cards) {
    card.char = defaultChars[card.key];
    clampPosition(card);
  }
  $("char-zoom-group-global").classList.toggle("hidden", getMode() !== "manual");
  $("char-zoom-level-global").value = String(Math.round(charZoom * 100));

  const isUncrop = $("char-crop-global").value === "uncrop";
  let minX = 0;
  let minY = 0;
  let maxX = CANVAS_WIDTH;
  let maxY = CANVAS_HEIGHT;

  const showCharacter = $("toggle-character-global") ? $("toggle-character-global").checked : true;
  const showDescriptor = $("toggle-descriptor-global") ? $("toggle-descriptor-global").checked : true;

  if (isUncrop && showCharacter) {
    for (const card of cards) {
      const img = card.userChar || card.char;
      if (!img) continue;
      const size = getDrawSize(img, card);
      const drawX = card.offset + (CARD_WIDTH - size.w) / 2 + card.x;
      const drawY = (CARD_HEIGHT - size.h) / 2 + card.y;
      minX = Math.min(minX, drawX);
      minY = Math.min(minY, drawY);
      maxX = Math.max(maxX, drawX + size.w);
      maxY = Math.max(maxY, drawY + size.h);
    }
  }

  const outW = Math.ceil(maxX - minX);
  const outH = Math.ceil(maxY - minY);
  if (canvas.width !== outW || canvas.height !== outH) {
    canvas.width = outW;
    canvas.height = outH;
  }

  const wrapper = canvas.parentElement;
  if (wrapper) {
    const availW = wrapper.clientWidth || window.innerWidth;
    const availH = Math.max(200, window.innerHeight - 48);
    const baseScale = Math.min(availW / CANVAS_WIDTH, availH / CANVAS_HEIGHT);
    canvas.style.maxWidth = "none";
    canvas.style.maxHeight = "none";
    canvas.style.width = `${Math.round(outW * baseScale)}px`;
    canvas.style.height = `${Math.round(outH * baseScale)}px`;
  }

  ctx.clearRect(0, 0, outW, outH);
  ctx.save();
  ctx.translate(-minX, -minY);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.clip();
  if (background) {
    if (bgModeEl && bgModeEl.value === "cover") {
      drawCover(background, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    } else {
      ctx.drawImage(background, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    }
  }
  else { ctx.fillStyle = "#111318"; ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT); }
  ctx.restore();
  for (const card of cards) {
    const frame = frames[card.key];
    if (frame) ctx.drawImage(frame, card.offset, 0, CARD_WIDTH, CARD_HEIGHT);
  }
  const charOrder = ["l", "r", "c"]
    .map((key) => cards.find((item) => item.key === key))
    .filter(Boolean);
  for (const card of charOrder) {
    if (!showCharacter) break;
    const x = card.offset;
    const img = card.userChar || card.char;
    if (img) {
      const size = getDrawSize(img, card);
      const drawX = x + (CARD_WIDTH - size.w) / 2 + card.x;
      const drawY = (CARD_HEIGHT - size.h) / 2 + card.y;
      ctx.save();
      if ($("char-crop-global").value === "crop") {
        ctx.beginPath();
        ctx.rect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        ctx.clip();
      }
      if ($("toggle-char-shadow-global") && $("toggle-char-shadow-global").checked) {
        ctx.shadowColor = $("char-shadow-color-global") ? $("char-shadow-color-global").value : "#00ffff";
        ctx.shadowBlur = 50;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
      }
      ctx.drawImage(img, drawX, drawY, size.w, size.h);
      ctx.restore();
    }
  }
  for (const card of cards) {
    if (!showDescriptor) break;
    const x = card.offset;
    const tb = texts[card.key];
    if (tb) {
      const tbX = x + Math.round((CARD_WIDTH - tb.width) / 2);
      const tbY = CARD_HEIGHT - tb.height - 113;
      ctx.drawImage(tb, tbX, tbY);
      ctx.save();
      ctx.font = '84px "Popstar", sans-serif';
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";
      drawOutlinedText(value(card, "level") || "0", tbX + 96, tbY + 116, { fill: "#fff", stroke: "#cc0000", lineWidth: 10, shadowBlur: 6, shadowColor: "rgba(0,0,0,.8)" });
      ctx.font = '50px "Popstar", sans-serif';
      ctx.textAlign = "left";
      ctx.fillStyle = "#fff";
      const atk = value(card, "atk") || "0";
      const def = value(card, "def") || "0";
      if (card.position === "center") {
        ctx.fillText(value(card, "maximum-atk") || "0", tbX + 740, tbY + 70);
        ctx.fillText(atk, tbX + 366, tbY + 156);
        ctx.fillText(def, tbX + 740, tbY + 156);
      } else {
        ctx.fillText(atk, tbX + 366, tbY + 156);
        ctx.fillText(def, tbX + 740, tbY + 156);
      }
      ctx.restore();
      ctx.save();
      ctx.font = '600 34px "TitleSmallCaps", serif';
      ctx.fillStyle = "#111";
      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      const species = `[${value(card, "race") || "Warrior"}/Maximum Monster/Effect]`;
      const speciesX = tbX + 42;
      const maxWidth = tb.width - 84;
      const measured = ctx.measureText(species).width;
      ctx.translate(speciesX, tbY + 244);
      ctx.scale(measured > maxWidth ? maxWidth / measured : 1, 1);
      ctx.fillText(species, 0, 0);
      ctx.restore();
      const name = value(card, "name") || "";
      if (name) {
        const orb = orbs[$(`attr-${card.key}`).value] || orbs.light;
        ctx.save();
        if (orb) ctx.drawImage(orb, x + 998, 64, 140, 140);
        ctx.font = 'bold 74px "TitleSmallCaps", serif';
        ctx.textBaseline = "alphabetic";
        ctx.textAlign = "left";
        const fullName = `${name}${card.suffix}`;
        const startX = x + 84;
        const maxNameWidth = (orb ? x + 1000 : x + CARD_WIDTH - 104) - startX - 24;
        const nameWidth = ctx.measureText(fullName).width;
        ctx.translate(startX, 130);
        ctx.scale(nameWidth > maxNameWidth && nameWidth > 0 ? maxNameWidth / nameWidth : 1, 1);
        drawOutlinedText(fullName, 0, 0, { lineWidth: 10, shadowBlur: 12, shadowColor: "rgba(255,255,255,.9)" });
        ctx.restore();
      }
      drawDescription(x, tbY, tb.width, tb.height, card);
    }
  }
  ctx.restore();
}
function getCanvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (CANVAS_WIDTH / rect.width),
    y: (event.clientY - rect.top) * (CANVAS_HEIGHT / rect.height),
  };
}
function hitCard(point) {
  let best = null;
  let bestDistance = Infinity;
  for (const card of cards) {
    const img = card.userChar || card.char;
    if (!img) continue;
    const size = getDrawSize(img, card);
    const centerX = card.offset + CARD_WIDTH / 2 + card.x;
    const centerY = CARD_HEIGHT / 2 + card.y;
    const distance = Math.hypot(point.x - centerX, point.y - centerY);
    const hitRadius = Math.max(size.w, size.h, CARD_WIDTH, CARD_HEIGHT) / 2;
    if (distance <= hitRadius && distance < bestDistance) {
      best = card;
      bestDistance = distance;
    }
  }
  return best;
}
canvas.addEventListener("pointerdown", (event) => {
  const point = getCanvasPoint(event);
  const card = hitCard(point);
  if (!card) return;
  dragging = { card, startX: point.x, startY: point.y, initialX: card.x, initialY: card.y, id: event.pointerId };
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener("pointermove", (event) => {
  if (!dragging || event.pointerId !== dragging.id) return;
  const point = getCanvasPoint(event);
  dragging.card.x = dragging.initialX + point.x - dragging.startX;
  dragging.card.y = dragging.initialY + point.y - dragging.startY;
  clampPosition(dragging.card);
  renderCard();
});
function stopDrag(event) {
  if (dragging && event.pointerId === dragging.id) {
    if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
    dragging = null;
  }
}
canvas.addEventListener("pointerup", stopDrag);
canvas.addEventListener("pointercancel", stopDrag);
for (const card of cards) {
  $(`char-upload-${card.key}`).addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    card.userChar = await loadUserImage(file);
    card.x = 0;
    card.y = 0;
    clampPosition(card);
    renderCard();
  });
  $(`char-reset-${card.key}`).addEventListener("click", () => {
    card.userChar = null;
    $(`char-upload-${card.key}`).value = "";
    card.x = 0;
    card.y = 0;
    clampPosition(card);
    renderCard();
  });
  $(`char-pos-reset-${card.key}`).addEventListener("click", () => {
    card.x = 0;
    card.y = 0;
    clampPosition(card);
    renderCard();
  });
}
$("char-mode-global").addEventListener("change", () => {
  $("char-zoom-group-global").classList.toggle("hidden", getMode() !== "manual");
  cards.forEach(clampPosition);
  renderCard();
});
$("char-crop-global").addEventListener("change", renderCard);
if ($("toggle-char-shadow-global")) {
  $("toggle-char-shadow-global").addEventListener("change", () => {
    if ($("char-shadow-group-global")) {
      $("char-shadow-group-global").classList.toggle("hidden", !$("toggle-char-shadow-global").checked);
    }
    renderCard();
  });
}
if ($("char-shadow-color-global")) {
  $("char-shadow-color-global").addEventListener("change", renderCard);
}
$("char-zoom-out-global").addEventListener("click", () => {
  charZoom = Math.max(0.1, Number((charZoom - 0.1).toFixed(2)));
  $("char-zoom-level-global").value = String(Math.round(charZoom * 100));
  cards.forEach(clampPosition);
  renderCard();
});
$("char-zoom-in-global").addEventListener("click", () => {
  charZoom = Math.min(10, Number((charZoom + 0.1).toFixed(2)));
  $("char-zoom-level-global").value = String(Math.round(charZoom * 100));
  cards.forEach(clampPosition);
  renderCard();
});
$("char-zoom-level-global").addEventListener("input", (event) => {
  const zoom = Number(event.target.value);
  if (!Number.isNaN(zoom) && zoom >= 10 && zoom <= 1000) {
    charZoom = zoom / 100;
    cards.forEach(clampPosition);
    renderCard();
  }
});
document.querySelectorAll(".pos-btn").forEach((button) => {
  button.addEventListener("click", () => {
    const card = cards.find((item) => item.key === button.dataset.card);
    card.x += Number(button.dataset.dx || 0);
    card.y += Number(button.dataset.dy || 0);
    clampPosition(card);
    renderCard();
  });
});
$("download-btn").addEventListener("click", () => {
  const link = document.createElement("a");
  const centerName = ($("name-c") ? $("name-c").value : "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-|-$/g, "");
  link.download = `${centerName || "rush-combined-maximum"}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
});
document.querySelectorAll("input, select, textarea").forEach((element) => {
  element.addEventListener(element.tagName === "INPUT" && element.type === "file" ? "change" : "input", renderCard);
  if (element.type === "radio") element.addEventListener("change", renderCard);
});

const ruleCInput = $("rule-c");
const nameLInput = $("name-l");
const nameRInput = $("name-r");
let lastAutoRuleC = ruleCInput ? ruleCInput.value : "";

function buildRuleCText() {
  const suffixL = cards.find((card) => card.key === "l")?.suffix || "";
  const suffixR = cards.find((card) => card.key === "r")?.suffix || "";
  const nameL = nameLInput ? nameLInput.value.trim() : "";
  const nameR = nameRInput ? nameRInput.value.trim() : "";
  return `You can Maximum Summon this card together with "${nameL}${suffixL}" dan "${nameR}${suffixR}".`;
}

function syncRuleC() {
  if (!ruleCInput) return;
  const next = buildRuleCText();
  if (ruleCInput.value === lastAutoRuleC || !ruleCInput.value.trim()) {
    ruleCInput.value = next;
  }
  lastAutoRuleC = next;
  renderCard();
}

[nameLInput, nameRInput].forEach((el) => {
  if (el) el.addEventListener("input", syncRuleC);
});
syncRuleC();
document.fonts.ready.then(renderCard);
