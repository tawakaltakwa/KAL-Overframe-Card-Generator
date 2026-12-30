const CARD_WIDTH = 1200;
const CARD_HEIGHT = 1750;
const CANVAS_WIDTH = CARD_WIDTH * 3;
const CANVAS_HEIGHT = CARD_HEIGHT;
const canvas = document.getElementById("card-canvas");
const ctx = canvas.getContext("2d");
const ORBS = { light: "gambar/LIGHT.svg", dark: "gambar/DARK.svg", fire: "gambar/FIRE.svg", water: "gambar/WATER.svg", earth: "gambar/EARTH.svg", wind: "gambar/WIND.svg" };
const cards = [
  { key: "l", offset: 0, position: "left", suffix: " [L]", char: null, userChar: null, x: 0, y: 0, charZoom: 1 },
  { key: "c", offset: CARD_WIDTH, position: "center", suffix: "", char: null, userChar: null, x: 0, y: 0, charZoom: 1 },
  { key: "r", offset: CARD_WIDTH * 2, position: "right", suffix: " [R]", char: null, userChar: null, x: 0, y: 0, charZoom: 1 },
];
const cache = new Map();
let dragging = null;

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
function getMode() { return "fit"; }
function getDrawSize(img, card) {
  const mode = getMode();
  if (mode === "original") return { w: img.width, h: img.height };
  if (mode === "manual") return { w: img.width * card.charZoom, h: img.height * card.charZoom };
  if (mode === "stretch") return { w: CARD_WIDTH, h: CARD_HEIGHT };
  const ratio = img.width / img.height;
  const cardRatio = CARD_WIDTH / CARD_HEIGHT;
  if (mode === "fit") {
    return ratio > cardRatio ? { w: CARD_WIDTH, h: CARD_WIDTH / ratio } : { w: CARD_HEIGHT * ratio, h: CARD_HEIGHT };
  }
  return ratio > cardRatio ? { w: CARD_HEIGHT * ratio, h: CARD_HEIGHT } : { w: CARD_WIDTH, h: CARD_WIDTH / ratio };
}
function clampPosition(card) {
  const img = card.userChar || card.char;
  if (!img) return;
  const size = getDrawSize(img, card);
  const minX = CARD_WIDTH / 2 - size.w / 2;
  const maxX = CARD_WIDTH / 2 + size.w / 2;
  const minY = CARD_HEIGHT / 2 - size.h / 2;
  const maxY = CARD_HEIGHT / 2 + size.h / 2;
  card.x = clamp(card.x, -(size.w / 2), size.w / 2);
  card.y = clamp(card.y, -(size.h / 2), size.h / 2);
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
  let fontSize = 34;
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
async function renderCard() {
  const background = await loadImage("gambar/rush/langit-bg.png");
  const frame = await loadImage("gambar/rush/fr-rush-effect.png");
  const texts = { l: await loadImage("gambar/rush/tb-rush-effect.png"), c: await loadImage("gambar/rush/tb-rush-maximum.png"), r: await loadImage("gambar/rush/tb-rush-effect.png") };
  const defaultChars = {
    l: await loadImage("gambar/rush/kalari-l.webp"),
    c: await loadImage("gambar/rush/langah-full.webp"),
    r: await loadImage("gambar/rush/wasindri-r.webp"),
  };
  const orbs = Object.fromEntries(await Promise.all(Object.entries(ORBS).map(async ([key, src]) => [key, await loadImage(src)])));
  for (const card of cards) {
    card.char = defaultChars[card.key];
    const img = card.userChar || card.char;
    if (img) {
      const size = getDrawSize(img, card);
      card.x = clamp(card.x, -(size.w / 2), size.w / 2);
      card.y = clamp(card.y, -(size.h / 2), size.h / 2);
    }
  }
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  if (background) ctx.drawImage(background, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  else { ctx.fillStyle = "#111318"; ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT); }
  for (const card of cards) {
    const x = card.offset;
    if (frame) ctx.drawImage(frame, x, 0, CARD_WIDTH, CARD_HEIGHT);
    const img = card.userChar || card.char;
    if (img) {
      const size = getDrawSize(img, card);
      const drawX = x + (CARD_WIDTH - size.w) / 2 + card.x;
      const drawY = (CARD_HEIGHT - size.h) / 2 + card.y;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, 0, CARD_WIDTH, CARD_HEIGHT);
      ctx.clip();
      ctx.drawImage(img, drawX, drawY, size.w, size.h);
      ctx.restore();
    }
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
}
function getCanvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (CANVAS_WIDTH / rect.width),
    y: (event.clientY - rect.top) * (CANVAS_HEIGHT / rect.height),
  };
}
function hitCard(point) {
  const index = Math.floor(point.x / CARD_WIDTH);
  if (index < 0 || index > 2) return null;
  const card = cards[index];
  const img = card.userChar || card.char;
  if (!img) return null;
  const size = getDrawSize(img, card);
  const left = card.offset + (CARD_WIDTH - size.w) / 2 + card.x;
  const top = (CARD_HEIGHT - size.h) / 2 + card.y;
  return point.x >= left && point.x <= left + size.w && point.y >= top && point.y <= top + size.h ? card : null;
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
}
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
  link.download = "rush-combined-maximum.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
});
document.querySelectorAll("input, select, textarea").forEach((element) => {
  element.addEventListener(element.tagName === "INPUT" && element.type === "file" ? "change" : "input", renderCard);
  if (element.type === "radio") element.addEventListener("change", renderCard);
});
document.fonts.ready.then(renderCard);
