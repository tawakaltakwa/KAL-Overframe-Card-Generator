const CARD_WIDTH = 1200;
const CARD_HEIGHT = 1750;

const PRESETS = {
  normal: {
    frame: "gambar/rush/fr-rush-normal.png",
    textbox: "gambar/rush/tb-rush-normal.png",
    typeLabel: "Normal",
  },
  effect: {
    frame: "gambar/rush/fr-rush-effect.png",
    textbox: "gambar/rush/tb-rush-effect.png",
    typeLabel: "Effect",
  },
  fusion: {
    frame: "gambar/rush/fr-rush-fusion.png",
    textbox: "gambar/rush/tb-rush-fusion.png",
    typeLabel: "Fusion",
  },
  ritual: {
    frame: "gambar/rush/fr-rush-ritual.png",
    textbox: "gambar/rush/tb-rush-ritual.png",
    typeLabel: "Ritual",
  },
  maximum: {
    frame: "gambar/rush/fr-rush-effect.png",
    textbox: "gambar/rush/tb-rush-maximum.png",
    typeLabel: "MAXIMUM",
  },
};

const ORBS = {
  light: "gambar/LIGHT.svg",
  dark: "gambar/DARK.svg",
  fire: "gambar/FIRE.svg",
  water: "gambar/WATER.svg",
  earth: "gambar/EARTH.svg",
  wind: "gambar/WIND.svg",
};

const LEGEND_ICON = "gambar/rush/legend.png";

const canvas = document.getElementById("card-canvas");
const ctx = canvas.getContext("2d");

const presetSelect = document.getElementById("preset-select");
const maximumPosGroup = document.getElementById("maximum-pos-group");
const maximumPosSelect = document.getElementById("maximum-pos-select");
const maximumAtkGroup = document.getElementById("maximum-atk-group");
const maximumAtkInput = document.getElementById("maximum-atk-input");
const legendGroup = document.getElementById("legend-group");
const toggleLegend = document.getElementById("toggle-legend");
const toggleDescriptor = document.getElementById("toggle-descriptor");
const cardNameInput = document.getElementById("card-name");
const attrSelect = document.getElementById("attr-select");
const raceSelect = document.getElementById("race-select");
const levelInput = document.getElementById("level-input");
const atkInput = document.getElementById("atk-input");
const defInput = document.getElementById("def-input");
const cardRuleInput = document.getElementById("card-rule");
const reqGroup = document.getElementById("req-group");
const cardReqInput = document.getElementById("card-req");
const effectTypeGroup = document.getElementById("effect-type-group");
const effectTypeRadios = document.querySelectorAll('input[name="effect-type"]');
const effectGroup = document.getElementById("effect-group");
const cardEffectInput = document.getElementById("card-effect");

const bgUpload = document.getElementById("bg-upload");
const bgResetBtn = document.getElementById("bg-reset");
const bgModeSelect = document.getElementById("bg-mode");

const toggleCharacter = document.getElementById("toggle-character");
const charUpload = document.getElementById("char-upload");
const charResetBtn = document.getElementById("char-reset");
const charPosResetBtn = document.getElementById("char-pos-reset");
const charModeSelect = document.getElementById("char-mode");
const charZoomGroup = document.getElementById("char-zoom-group");
const charZoomOutBtn = document.getElementById("char-zoom-out");
const charZoomInBtn = document.getElementById("char-zoom-in");
const charZoomLevelInput = document.getElementById("char-zoom-level");
const charCropSelect = document.getElementById("char-crop");
const toggleCharShadow = document.getElementById("toggle-char-shadow");
const charShadowGroup = document.getElementById("char-shadow-group");
const charShadowColor = document.getElementById("char-shadow-color");
const posButtons = document.querySelectorAll(".pos-btn");
const downloadBtn = document.getElementById("download-btn");

const imageCache = new Map();

const state = {
  bgImg: null,
  charImg: null,
  charX: 0,
  charY: 0,
  charZoom: 1.0,
  isDragging: false,
  dragStartX: 0,
  dragStartY: 0,
  dragInitialCharX: 0,
  dragInitialCharY: 0,
};

function loadImage(src) {
  if (!src) return Promise.resolve(null);
  if (imageCache.has(src)) {
    return Promise.resolve(imageCache.get(src));
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      imageCache.set(src, img);
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function loadUserImage(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

function drawCover(img, x, y, w, h) {
  const imgRatio = img.width / img.height;
  const targetRatio = w / h;
  let drawW, drawH, drawX, drawY;

  if (imgRatio > targetRatio) {
    drawH = h;
    drawW = h * imgRatio;
    drawX = x + (w - drawW) / 2;
    drawY = y;
  } else {
    drawW = w;
    drawH = w / imgRatio;
    drawX = x;
    drawY = y + (h - drawH) / 2;
  }

  ctx.drawImage(img, drawX, drawY, drawW, drawH);
}

function getCharacterDrawSize(img) {
  const mode = charModeSelect.value;
  if (mode === "original") {
    return { w: img.width, h: img.height };
  }
  if (mode === "stretch") {
    return { w: CARD_WIDTH, h: CARD_HEIGHT };
  }
  if (mode === "manual") {
    return {
      w: img.width * state.charZoom,
      h: img.height * state.charZoom,
    };
  }
  const imgRatio = img.width / img.height;
  const cardRatio = CARD_WIDTH / CARD_HEIGHT;

  if (mode === "fit") {
    if (imgRatio > cardRatio) {
      return { w: CARD_WIDTH, h: CARD_WIDTH / imgRatio };
    }
    return { w: CARD_HEIGHT * imgRatio, h: CARD_HEIGHT };
  }
  if (imgRatio > cardRatio) {
    return { w: CARD_HEIGHT * imgRatio, h: CARD_HEIGHT };
  }
  return { w: CARD_WIDTH, h: CARD_WIDTH / imgRatio };
}

function getCharacterDrawRect(img) {
  const { w, h } = getCharacterDrawSize(img);
  return {
    x: (CARD_WIDTH - w) / 2 + state.charX,
    y: (CARD_HEIGHT - h) / 2 + state.charY,
    w,
    h,
  };
}

function drawOutlinedText(text, x, y, options = {}) {
  const {
    fill = "#000000",
    stroke = "#ffffff",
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

function drawOrb(orbImg) {
  if (!orbImg) return { orbX: CARD_WIDTH - 80 };
  const orbSize = 140;
  const orbX = CARD_WIDTH - 64 - orbSize;
  const orbY = 66;
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
  ctx.shadowBlur = 10;
  ctx.drawImage(orbImg, orbX, orbY, orbSize, orbSize);
  ctx.restore();
  return { orbX };
}

function getFormattedCardName() {
  let text = (cardNameInput.value || "").trim();
  if (!text) return "";
  if (presetSelect.value === "maximum") {
    if (maximumPosSelect.value === "left") text += " [L]";
    if (maximumPosSelect.value === "right") text += " [R]";
  }
  return text;
}

function drawCardName(orbX) {
  const text = getFormattedCardName();
  if (!text) return;

  const startX = 84;
  const baselineY = 130;
  const maxWidth = orbX - 24 - startX;

  ctx.save();
  ctx.font = 'bold 74px "TitleSmallCaps", serif';
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";

  const measured = ctx.measureText(text).width;
  const scaleX = measured > maxWidth && measured > 0 ? maxWidth / measured : 1;

  ctx.translate(startX, baselineY);
  ctx.scale(scaleX, 1);
  drawOutlinedText(text, 0, 0, {
    lineWidth: 10,
    shadowBlur: 12,
    shadowColor: "rgba(255, 255, 255, 0.9)",
  });
  ctx.restore();
}

function getSelectedEffectType() {
  for (const r of effectTypeRadios) {
    if (r.checked) return r.value;
  }
  return "effect";
}

function getSpeciesText(presetKey) {
  const race = raceSelect.value;
  const typeLabel = PRESETS[presetKey].typeLabel;
  const parts = [race, typeLabel];

  if (presetKey === "maximum") {
    parts.push("Effect");
  } else if (presetKey === "fusion" || presetKey === "ritual") {
    const hasReq = (cardReqInput.value || "").trim().length > 0;
    const hasEff = (cardEffectInput.value || "").trim().length > 0;
    if (hasReq || hasEff) {
      parts.push("Effect");
    }
  }

  return `[${parts.join("/")}]`;
}

function drawTextboxTopBar(tbX, tbY, tbW, presetKey) {
  // Level number on star area (top-left of textbox)
  const levelVal = (levelInput.value || "").trim();
  if (levelVal) {
    ctx.save();
    ctx.font = '84px "Popstar", sans-serif';
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    drawOutlinedText(levelVal, tbX + 96, tbY + 116, {
      fill: "#ffffff",
      stroke: "#cc0000",
      lineWidth: 10,
      shadowBlur: 6,
      shadowColor: "rgba(0, 0, 0, 0.8)",
    });
    ctx.restore();
  }

  // ATK & DEF (and MAXIMUM ATK if Maximum Center)
  ctx.save();
  ctx.font = '50px "Popstar", sans-serif';
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffffff";

  const atkVal = (atkInput.value || "").trim() || "0";
  const defVal = (defInput.value || "").trim() || "0";

  if (presetKey === "maximum" && maximumPosSelect.value === "center") {
    const maxAtkVal = (maximumAtkInput.value || "").trim() || "0";
    ctx.fillText(maxAtkVal, tbX + 740, tbY + 70);
    ctx.fillText(atkVal, tbX + 366, tbY + 156);
    ctx.fillText(defVal, tbX + 740, tbY + 156);
  } else {
    ctx.fillText(atkVal, tbX + 366, tbY + 156);
    ctx.fillText(defVal, tbX + 740, tbY + 156);
  }
  ctx.restore();
}

function drawSpeciesLine(tbX, tbY, tbW, presetKey) {
  const speciesText = getSpeciesText(presetKey);
  const startX = tbX + 42;
  const maxWidth = tbW - 84;
  const y = tbY + 244;

  ctx.save();
  ctx.font = '600 34px "TitleSmallCaps", serif';
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillStyle = "#111111";

  const measured = ctx.measureText(speciesText).width;
  const scaleX = measured > maxWidth && measured > 0 ? maxWidth / measured : 1;

  ctx.translate(startX, y);
  ctx.scale(scaleX, 1);
  ctx.fillText(speciesText, 0, 0);
  ctx.restore();
}

function wrapSegmentLines(text, maxWidth) {
  const paragraphs = (text || "").replace(/\r\n/g, "\n").split("\n");
  const lines = [];

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      lines.push({ text: "", justify: false });
      continue;
    }

    const words = trimmed.split(/\s+/);
    let currentLine = "";

    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      if (ctx.measureText(testLine).width <= maxWidth) {
        currentLine = testLine;
      } else {
        if (currentLine) {
          lines.push({ text: currentLine, justify: true });
        }
        currentLine = word;
      }
    }

    if (currentLine) {
      lines.push({ text: currentLine, justify: false });
    }
  }

  return lines;
}

function drawJustifiedLine(line, x, y, maxWidth) {
  const words = line.split(/\s+/);
  if (words.length <= 1) {
    ctx.fillText(line, x, y);
    return;
  }

  const totalWordsWidth = words.reduce((sum, w) => sum + ctx.measureText(w).width, 0);
  const totalSpace = maxWidth - totalWordsWidth;
  const spacePerGap = totalSpace / (words.length - 1);

  if (spacePerGap > ctx.measureText(" ").width * 3.5) {
    ctx.fillText(line, x, y);
    return;
  }

  let cursorX = x;
  for (let i = 0; i < words.length; i++) {
    ctx.fillText(words[i], cursorX, y);
    cursorX += ctx.measureText(words[i]).width + spacePerGap;
  }
}

function drawRushMonsterDescription(tbX, tbY, tbW, tbH, presetKey) {
  const boxX = tbX + 42;
  const boxY = tbY + 302;
  const boxWidth = tbW - 84;
  const boxHeight = tbH - 320;

  const ruleClean = (cardRuleInput.value || "").trim();
  const isNormal = presetKey === "normal";

  let fullText = "";
  if (isNormal) {
    if (!ruleClean) return;
    fullText = ruleClean;
  } else {
    const reqClean = (cardReqInput.value || "").trim() || "None";
    const effClean = (cardEffectInput.value || "").trim() || "None";
    const effType = getSelectedEffectType();
    let effLabel = "[EFFECT]";
    if (effType === "multi") effLabel = "[MULTI-CHOICE EFFECT]";
    else if (effType === "continuous") effLabel = "[CONTINUOUS EFFECT]";

    const segments = [];
    if (ruleClean) segments.push(ruleClean);
    segments.push(`[REQUIREMENT] ${reqClean}`);
    segments.push(`${effLabel} ${effClean}`);
    fullText = segments.join("\n");
  }

  ctx.save();
  ctx.textBaseline = "top";
  ctx.textAlign = "left";
  ctx.fillStyle = "#111111";

  const fontStyle = isNormal ? "italic " : "";
  let fontSize = 38;
  const minFontSize = 16;
  let finalLines = [];
  let lineHeight = fontSize * 1.24;

  while (fontSize >= minFontSize) {
    ctx.font = `${fontStyle}${fontSize}px "textEffectFont", serif`;
    lineHeight = fontSize * 1.24;
    finalLines = wrapSegmentLines(fullText, boxWidth);
    if (finalLines.length * lineHeight <= boxHeight) {
      break;
    }
    fontSize -= 1;
  }

  ctx.font = `${fontStyle}${fontSize}px "textEffectFont", serif`;
  let drawY = boxY;

  for (const lineObj of finalLines) {
    if (drawY + lineHeight > boxY + boxHeight + 4) break;

    if (lineObj.text) {
      if (lineObj.justify) {
        drawJustifiedLine(lineObj.text, boxX, drawY, boxWidth);
      } else {
        ctx.fillText(lineObj.text, boxX, drawY);
      }
    }
    drawY += lineHeight;
  }

  ctx.restore();
}

function drawLegendBadge(legendImg) {
  if (!legendImg) return;
  ctx.save();
  ctx.drawImage(legendImg, 80, 190, legendImg.width, legendImg.height);
  ctx.restore();
}

async function renderCard() {
  const presetKey = presetSelect.value;
  const preset = PRESETS[presetKey];
  const orbSrc = ORBS[attrSelect.value] || ORBS.light;

  const allowLegend = presetKey === "normal" || presetKey === "effect";

  const textboxSrc =
    presetKey === "maximum" && (maximumPosSelect.value === "left" || maximumPosSelect.value === "right")
      ? "gambar/rush/tb-rush-effect.png"
      : preset.textbox;

  const [defaultBgImg, defaultCharImg, frameImg, tbImg, orbImg, legendImg] = await Promise.all([
    state.bgImg ? Promise.resolve(state.bgImg) : loadImage("gambar/hutan2.png"),
    state.charImg ? Promise.resolve(state.charImg) : loadImage("gambar/anglingdharma1.webp"),
    loadImage(preset.frame),
    loadImage(textboxSrc),
    loadImage(orbSrc),
    allowLegend && toggleLegend.checked ? loadImage(LEGEND_ICON) : Promise.resolve(null),
  ]);

  const activeCharImg = state.charImg || defaultCharImg;
  const charRect =
    toggleCharacter.checked && activeCharImg
      ? getCharacterDrawRect(activeCharImg)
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

  const activeBgImg = state.bgImg || defaultBgImg;
  if (activeBgImg) {
    if (bgModeSelect.value === "stretch") {
      ctx.drawImage(activeBgImg, 0, 0, CARD_WIDTH, CARD_HEIGHT);
    } else {
      drawCover(activeBgImg, 0, 0, CARD_WIDTH, CARD_HEIGHT);
    }
  } else {
    ctx.fillStyle = "#111318";
    ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);
  }

  if (frameImg) {
    ctx.drawImage(frameImg, 0, 0, CARD_WIDTH, CARD_HEIGHT);
  }

  if (charRect) {
    ctx.save();
    if (charCropSelect.value === "crop") {
      ctx.beginPath();
      ctx.rect(0, 0, CARD_WIDTH, CARD_HEIGHT);
      ctx.clip();
    }
    if (toggleCharShadow.checked) {
      ctx.shadowColor = charShadowColor.value;
      ctx.shadowBlur = 50;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
    }
    ctx.drawImage(activeCharImg, charRect.x, charRect.y, charRect.w, charRect.h);
    ctx.restore();
  }

  if (toggleDescriptor.checked) {
    const { orbX } = drawOrb(orbImg);
    drawCardName(orbX);

    if (toggleLegend.checked && legendImg) {
      drawLegendBadge(legendImg);
    }

    if (tbImg) {
      const tbW = tbImg.width;
      const tbH = tbImg.height;
      const tbX = Math.round((CARD_WIDTH - tbW) / 2);
      const tbY = CARD_HEIGHT - tbH - 113;

      ctx.drawImage(tbImg, tbX, tbY, tbW, tbH);
      drawTextboxTopBar(tbX, tbY, tbW, presetKey);
      drawSpeciesLine(tbX, tbY, tbW, presetKey);
      drawRushMonsterDescription(tbX, tbY, tbW, tbH, presetKey);
    }
  }

  ctx.restore();
}

function updatePresetUI() {
  const presetKey = presetSelect.value;
  const isNormal = presetKey === "normal";
  const isMaximum = presetKey === "maximum";

  const allowLegend = presetKey === "normal" || presetKey === "effect";
  legendGroup.classList.toggle("hidden", !allowLegend);

  reqGroup.classList.toggle("hidden", isNormal);
  effectTypeGroup.classList.toggle("hidden", isNormal);
  effectGroup.classList.toggle("hidden", isNormal);

  maximumPosGroup.classList.toggle("hidden", !isMaximum);
  maximumAtkGroup.classList.toggle(
    "hidden",
    !(isMaximum && maximumPosSelect.value === "center")
  );
}

function updateCharZoomUI() {
  charZoomGroup.classList.toggle("hidden", charModeSelect.value !== "manual");
}

function syncZoomInput() {
  charZoomLevelInput.value = String(Math.round(state.charZoom * 100));
}

function getCanvasCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (CARD_WIDTH / rect.width),
    y: (event.clientY - rect.top) * (CARD_HEIGHT / rect.height),
  };
}

canvas.addEventListener("pointerdown", (e) => {
  if (!toggleCharacter.checked) return;
  state.isDragging = true;
  const pos = getCanvasCoords(e);
  state.dragStartX = pos.x;
  state.dragStartY = pos.y;
  state.dragInitialCharX = state.charX;
  state.dragInitialCharY = state.charY;
  canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener("pointermove", (e) => {
  if (!state.isDragging) return;
  const pos = getCanvasCoords(e);
  state.charX = state.dragInitialCharX + (pos.x - state.dragStartX);
  state.charY = state.dragInitialCharY + (pos.y - state.dragStartY);
  renderCard();
});

function stopDragging(e) {
  if (!state.isDragging) return;
  state.isDragging = false;
  if (canvas.hasPointerCapture(e.pointerId)) {
    canvas.releasePointerCapture(e.pointerId);
  }
}

canvas.addEventListener("pointerup", stopDragging);
canvas.addEventListener("pointercancel", stopDragging);

bgUpload.addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  state.bgImg = await loadUserImage(file);
  renderCard();
});

bgResetBtn.addEventListener("click", () => {
  state.bgImg = null;
  bgUpload.value = "";
  renderCard();
});

charUpload.addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  state.charImg = await loadUserImage(file);
  state.charX = 0;
  state.charY = 0;
  renderCard();
});

charResetBtn.addEventListener("click", () => {
  state.charImg = null;
  state.charX = 0;
  state.charY = 0;
  charUpload.value = "";
  renderCard();
});

charPosResetBtn.addEventListener("click", () => {
  state.charX = 0;
  state.charY = 0;
  renderCard();
});

posButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    state.charX += Number(btn.dataset.dx || 0);
    state.charY += Number(btn.dataset.dy || 0);
    renderCard();
  });
});

charModeSelect.addEventListener("change", () => {
  updateCharZoomUI();
  renderCard();
});

charZoomOutBtn.addEventListener("click", () => {
  state.charZoom = Math.max(0.1, Number((state.charZoom - 0.1).toFixed(2)));
  syncZoomInput();
  renderCard();
});

charZoomInBtn.addEventListener("click", () => {
  state.charZoom = Math.min(10, Number((state.charZoom + 0.1).toFixed(2)));
  syncZoomInput();
  renderCard();
});

charZoomLevelInput.addEventListener("input", () => {
  const val = Number(charZoomLevelInput.value);
  if (!Number.isNaN(val) && val >= 10 && val <= 1000) {
    state.charZoom = val / 100;
    renderCard();
  }
});

toggleCharShadow.addEventListener("change", () => {
  charShadowGroup.classList.toggle("hidden", !toggleCharShadow.checked);
  renderCard();
});

presetSelect.addEventListener("change", () => {
  updatePresetUI();
  renderCard();
});

maximumPosSelect.addEventListener("change", () => {
  updatePresetUI();
  renderCard();
});

effectTypeRadios.forEach((r) => r.addEventListener("change", renderCard));

[
  attrSelect,
  raceSelect,
  toggleLegend,
  toggleDescriptor,
  bgModeSelect,
  toggleCharacter,
  charCropSelect,
  charShadowColor,
].forEach((el) => {
  el.addEventListener("change", renderCard);
});

[
  cardNameInput,
  levelInput,
  atkInput,
  defInput,
  maximumAtkInput,
  cardRuleInput,
  cardReqInput,
  cardEffectInput,
].forEach((el) => {
  el.addEventListener("input", renderCard);
});

downloadBtn.addEventListener("click", () => {
  const rawName = (cardNameInput.value || "rush-monster").trim().replace(/[^\w\-]+/g, "_");
  const link = document.createElement("a");
  link.download = `${rawName || "rush-monster"}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
});

document.fonts.ready.then(() => {
  updatePresetUI();
  updateCharZoomUI();
  renderCard();
});
