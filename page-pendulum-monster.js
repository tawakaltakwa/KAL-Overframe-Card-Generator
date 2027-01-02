const CARD_WIDTH = 1200;
const CARD_HEIGHT = 1750;

const PENDULUM_PRESETS = {
  normal: {
    frame: "gambar/fr-m-pendulum-normal-half.png",
    frameGeneric: "gambar/fr-generic-pendulum-normal.png",
    frameTransparent: "gambar/fr-g-pendulum-tr-normal.png",
    speciesEffect: "Normal",
    speciesExtra: "",
    showLevel: true,
    showRank: false,
    showExtraInput: false,
    showEffectCb: false,
    descItalic: true,
  },
  effect: {
    frame: "gambar/fr-m-pendulum-effect-half.png",
    frameGeneric: "gambar/fr-generic-pendulum-effect.png",
    frameTransparent: "gambar/fr-g-pendulum-tr-effect.png",
    speciesEffect: "Effect",
    speciesExtra: "",
    showLevel: true,
    showRank: false,
    showExtraInput: true,
    showEffectCb: false,
  },
  fusion: {
    frame: "gambar/fr-m-pendulum-fusion-half.png",
    frameGeneric: "gambar/fr-generic-pendulum-fusion.png",
    frameTransparent: "gambar/fr-g-pendulum-tr-fusion.png",
    speciesEffect: "",
    speciesExtra: "Fusion",
    showLevel: true,
    showRank: false,
    showExtraInput: false,
    showEffectCb: true,
  },
  synchro: {
    frame: "gambar/fr-m-pendulum-synchro-half.png",
    frameGeneric: "gambar/fr-generic-pendulum-synchro.png",
    frameTransparent: "gambar/fr-g-pendulum-tr-synchro.png",
    speciesEffect: "",
    speciesExtra: "Synchro",
    showLevel: true,
    showRank: false,
    showExtraInput: false,
    showEffectCb: true,
  },
  xyz: {
    frame: "gambar/fr-m-pendulum-xyz-half.png",
    frameGeneric: "gambar/fr-generic-pendulum-xyz.png",
    frameTransparent: "gambar/fr-generic-pendulum-xyz.png",
    speciesEffect: "",
    speciesExtra: "XYZ",
    showLevel: false,
    showRank: true,
    showExtraInput: false,
    showEffectCb: true,
    hideTuner: true,
    showXyzNameFormat: true,
  },
  ritual: {
    frame: "gambar/fr-m-pendulum-ritual-half.png",
    frameGeneric: "gambar/fr-generic-pendulum-ritual.png",
    frameTransparent: "gambar/fr-g-pendulum-tr-ritual.png",
    speciesEffect: "",
    speciesExtra: "Ritual",
    showLevel: true,
    showRank: false,
    showExtraInput: false,
    showEffectCb: true,
  },
  link: {
    frame: "gambar/fr-m-pendulum-link-half.png",
    frameGeneric: "gambar/fr-generic-pendulum-link.png",
    frameTransparent: "gambar/fr-g-pendulum-tr-link.png",
    speciesEffect: "",
    speciesExtra: "Link",
    showLevel: false,
    showRank: false,
    showLink: true,
    showExtraInput: false,
    showEffectCb: true,
    hideTuner: true,
    showDef: false,
  },
};

const TEXTBOX_LAYOUTS = {
  pendulum1: {
    src: "gambar/text-box-pendulum1.png",
    srcGeneric: "gambar/text-box-generic-p1.png",
    boxX: 67,
    boxY: 1161,
    boxW: 1067,
    boxH: 497,
    leftScaleCenterX: 124,
    rightScaleCenterX: 1076,
    scaleIconY: 1188,
    scaleNumY: 1250,
    pendDescX: 196,
    pendDescY: 1200,
    pendDescW: 808,
    pendDescH: 92,
    speciesX: 94,
    speciesY: 1330,
    descX: 94,
    descY: 1380,
    descW: 1008,
    descH: 218,
    statsY: 1600,
    statsRightX: 1106,
  },
  pendulum2: {
    src: "gambar/text-box-pendulum2.png",
    srcGeneric: "gambar/text-box-generic-p2.png",
    boxX: 67,
    boxY: 1085,
    boxW: 1067,
    boxH: 575,
    leftScaleCenterX: 124,
    rightScaleCenterX: 1076,
    scaleIconY: 1138,
    scaleNumY: 1214,
    pendDescX: 196,
    pendDescY: 1118,
    pendDescW: 808,
    pendDescH: 182,
    speciesX: 94,
    speciesY: 1330,
    descX: 94,
    descY: 1380,
    descW: 1008,
    descH: 218,
    statsY: 1600,
    statsRightX: 1106,
  },
  pendulum3: {
    src: "gambar/text-box-pendulum3.png",
    srcGeneric: "gambar/text-box-generic-p3.png",
    boxX: 67,
    boxY: 1085,
    boxW: 1067,
    boxH: 575,
    leftScaleCenterX: 124,
    rightScaleCenterX: 1076,
    scaleIconY: 1168,
    scaleNumY: 1244,
    pendDescX: 196,
    pendDescY: 1118,
    pendDescW: 808,
    pendDescH: 218,
    speciesX: 94,
    speciesY: 1376,
    descX: 94,
    descY: 1430,
    descW: 1008,
    descH: 162,
    statsY: 1600,
    statsRightX: 1106,
  },
};

const LINK_ARROW_POSITIONS = {
  "top-L": { src: "gambar/arrow-top-L.png", x: 10, y: 10, w: 112, h: 112 },
  top: { src: "gambar/arrow-top.png", x: 520, y: 10, w: 160, h: 86 },
  "top-R": { src: "gambar/arrow-top-R.png", x: 1078, y: 10, w: 112, h: 112 },
  left: { src: "gambar/arrow-left.png", x: 10, y: 740, w: 86, h: 160 },
  right: { src: "gambar/arrow-right.png", x: 1104, y: 740, w: 86, h: 160 },
  "bot-L": { src: "gambar/arrow-bot-L.png", x: 10, y: 1630, w: 112, h: 112 },
  bottom: { src: "gambar/arrow-bottom.png", x: 520, y: 1654, w: 160, h: 86 },
  "bot-R": { src: "gambar/arrow-bot-R.png", x: 1078, y: 1630, w: 112, h: 112 },
};

const canvas = document.getElementById("card-canvas");
const ctx = canvas.getContext("2d");

const presetSelect = document.getElementById("preset-select");
const toggleDescriptor = document.getElementById("toggle-descriptor");
const frameStyleSelect = document.getElementById("frame-style-select");
const toggleCharacter = document.getElementById("toggle-character");
const xyzNameFormatGroup = document.getElementById("xyz-name-format-group");
const xyzNameFormatSelect = document.getElementById("xyz-name-format");
const xyzNumberGroup = document.getElementById("xyz-number-group");
const xyzNumberInput = document.getElementById("xyz-number-input");
const cardNameInput = document.getElementById("card-name");
const orbSelect = document.getElementById("orb-select");
const levelGroup = document.getElementById("level-group");
const levelInput = document.getElementById("level-input");
const rankGroup = document.getElementById("rank-group");
const rankInput = document.getElementById("rank-input");
const linkGroup = document.getElementById("link-group");
const linkArrowCbs = document.querySelectorAll(".link-arrow-cb");
const linkCountLabel = document.getElementById("link-count-label");
const scaleInput = document.getElementById("scale-input");
const textboxPresetSelect = document.getElementById("textbox-preset");
const typeMonsterSelect = document.getElementById("type-monster");
const extraGroup = document.getElementById("extra-group");
const extraSelect = document.getElementById("extra-select");
const tunerCbGroup = document.getElementById("tuner-cb-group");
const tunerCb = document.getElementById("tuner-cb");
const effectCbGroup = document.getElementById("effect-cb-group");
const effectCb = document.getElementById("effect-cb");
const atkInput = document.getElementById("atk-input");
const defGroup = document.getElementById("def-group");
const defInput = document.getElementById("def-input");
const pendulumDescInput = document.getElementById("pendulum-desc");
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

function syncPresetUI() {
  const preset = PENDULUM_PRESETS[presetSelect.value] || PENDULUM_PRESETS.effect;
  const showXyzFormat = Boolean(preset.showXyzNameFormat);
  const isXyzNumber = showXyzFormat && xyzNameFormatSelect.value === "number";

  xyzNameFormatGroup.classList.toggle("hidden", !showXyzFormat);
  xyzNumberGroup.classList.toggle("hidden", !isXyzNumber);
  levelGroup.classList.toggle("hidden", !preset.showLevel);
  rankGroup.classList.toggle("hidden", !preset.showRank);
  extraGroup.classList.toggle("hidden", !preset.showExtraInput);
  effectCbGroup.classList.toggle("hidden", !preset.showEffectCb);
  if (linkGroup) {
    linkGroup.classList.toggle("hidden", !preset.showLink);
  }
  if (defGroup) {
    defGroup.classList.toggle("hidden", preset.showDef === false);
  }
  if (tunerCbGroup) {
    tunerCbGroup.classList.toggle("hidden", Boolean(preset.hideTuner));
  }
  if (preset.hideTuner) {
    tunerCb.checked = false;
  }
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
  const isXyzNumber =
    presetSelect.value === "xyz" && xyzNameFormatSelect.value === "number";

  if (!isXyzNumber && !text) return;

  const startX = 90;
  const baselineY = 164;
  const maxWidth = orbX - 24 - startX;
  const frameStyle = frameStyleSelect.value;
  const isGeneric = frameStyle === "generic" || frameStyle === "generic-transparent";
  const nameStyle = {
    fill: "#000000",
    stroke: "#ffffff",
    lineWidth: 6,
    shadowBlur: 12,
    shadowColor: "rgba(255, 255, 255, 0.9)",
  };

  ctx.save();
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";

  if (isXyzNumber) {
    const prefix = "Number ";
    const noText = (xyzNumberInput.value || "").trim();
    const suffix = `: ${text}`;
    const fontWeight = isGeneric ? "bold " : "";
    const genericFont = `small-caps ${fontWeight}74px "TitleSmallCaps", serif`;
    const numberFont = `small-caps ${fontWeight}74px "YugiohNumbers", "TitleSmallCaps", serif`;

    const segments = [
      { str: prefix, font: genericFont, offsetY: 0 },
      { str: noText, font: numberFont, offsetY: 6 },
      { str: suffix, font: genericFont, offsetY: 0 },
    ].filter((seg) => seg.str.length > 0);

    let totalWidth = 0;
    segments.forEach((seg) => {
      ctx.font = seg.font;
      seg.width = ctx.measureText(seg.str).width;
      totalWidth += seg.width;
    });

    const scaleX = totalWidth > maxWidth && totalWidth > 0 ? maxWidth / totalWidth : 1;

    ctx.translate(startX, baselineY);
    ctx.scale(scaleX, 1);

    let cursorX = 0;
    segments.forEach((seg) => {
      ctx.font = seg.font;
      drawOutlinedText(seg.str, cursorX, seg.offsetY, nameStyle);
      cursorX += seg.width;
    });
  } else {
    ctx.font = `small-caps ${isGeneric ? "bold " : ""}74px "TitleSmallCaps", serif`;
    const measured = ctx.measureText(text).width;
    const scaleX = measured > maxWidth && measured > 0 ? maxWidth / measured : 1;

    ctx.translate(startX, baselineY);
    ctx.scale(scaleX, 1);
    drawOutlinedText(text, 0, 0, nameStyle);
  }

  ctx.restore();
}

function drawStars(img, count, alignRight) {
  if (!img || count <= 0) return;
  const clamped = Math.max(1, Math.min(12, count));
  const leftEdge = 96;
  const rightEdge = 1112;
  const size = 68;
  const gap = (rightEdge - leftEdge - 12 * size) / 11;

  if (alignRight) {
    const startX = rightEdge - clamped * size - (clamped - 1) * gap;
    for (let i = 0; i < clamped; i++) {
      ctx.drawImage(img, startX + i * (size + gap), 222, size, size);
    }
  } else {
    const startX = leftEdge;
    for (let i = 0; i < clamped; i++) {
      ctx.drawImage(img, startX + i * (size + gap), 222, size, size);
    }
  }
}

function buildSpeciesText(preset) {
  const parts = [typeMonsterSelect.value, "Pendulum"];
  if (preset.showExtraInput && extraSelect.value) {
    parts.push(extraSelect.value);
  } else if (preset.speciesExtra) {
    parts.push(preset.speciesExtra);
  }
  if (tunerCb.checked) {
    parts.push("Tuner");
  }
  if (preset.speciesEffect) {
    parts.push(preset.speciesEffect);
  } else if (preset.showEffectCb && effectCb.checked) {
    parts.push("Effect");
  }
  return `[${parts.join(" / ")}]`;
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

function drawAutoFitText(text, isItalic, initialSize, x, y, maxWidth, maxHeight) {
  const clean = (text || "").trim();
  if (!clean) return;

  const fontPrefix = isItalic ? "italic " : "";
  let fontSize = initialSize;
  let lines = [];
  let lineHeight = fontSize * 1.22;

  while (fontSize >= 16) {
    ctx.font = `${fontPrefix}${fontSize}px "textEffectFont", serif`;
    lineHeight = fontSize * 1.22;
    lines = wrapLines(clean, maxWidth);
    if (lines.length * lineHeight <= maxHeight) break;
    fontSize -= 2;
  }

  ctx.save();
  ctx.font = `${fontPrefix}${fontSize}px "textEffectFont", serif`;
  ctx.fillStyle = "#111111";
  ctx.textBaseline = "top";
  ctx.textAlign = "left";
  ctx.shadowColor = "rgba(255, 255, 255, 0.9)";
  ctx.shadowBlur = 6;
  drawJustifiedLines(lines, x, y, maxWidth, lineHeight, y + maxHeight + 4);
  ctx.restore();
}

function drawPendulumTextBoxContent(preset, layout, scaleLeftImg, scaleRightImg, linkCount = 0) {
  const rawScale = parseInt(scaleInput.value, 10);
  const scaleValue = Number.isNaN(rawScale) ? 1 : Math.max(0, Math.min(13, rawScale));
  const scaleText = String(scaleValue);

  // 1. Scale kiri & kanan
  if (scaleLeftImg) {
    const w = scaleLeftImg.naturalWidth || 77;
    const h = scaleLeftImg.naturalHeight || 59;
    ctx.drawImage(scaleLeftImg, layout.leftScaleCenterX - w / 2, layout.scaleIconY, w, h);
  }
  if (scaleRightImg) {
    const w = scaleRightImg.naturalWidth || 76;
    const h = scaleRightImg.naturalHeight || 58;
    ctx.drawImage(scaleRightImg, layout.rightScaleCenterX - w / 2, layout.scaleIconY, w, h);
  }

  ctx.save();
  ctx.font = '50px "TitleSmallCaps", serif';
  ctx.fillStyle = "#111111";
  ctx.textBaseline = "top";
  ctx.textAlign = "center";
  ctx.shadowColor = "rgba(255, 255, 255, 0.9)";
  ctx.shadowBlur = 4;
  ctx.fillText(scaleText, layout.leftScaleCenterX, layout.scaleNumY);
  ctx.fillText(scaleText, layout.rightScaleCenterX, layout.scaleNumY);
  ctx.restore();

  // 2. Deskripsi Pendulum (tengah atas)
  drawAutoFitText(
    pendulumDescInput.value,
    false,
    34,
    layout.pendDescX,
    layout.pendDescY,
    layout.pendDescW,
    layout.pendDescH
  );

  // 3. Spesies (56px TitleSmallCaps)
  const speciesText = buildSpeciesText(preset);
  ctx.save();
  ctx.font = 'small-caps 40px "TitleSmallCaps", serif';
  ctx.fillStyle = "#111111";
  ctx.textBaseline = "top";
  ctx.textAlign = "left";
  ctx.shadowColor = "rgba(255, 255, 255, 0.9)";
  ctx.shadowBlur = 4;
  ctx.fillText(speciesText, layout.speciesX, layout.speciesY);
  ctx.restore();

  // 4. Deskripsi Effect Monster (36px, auto-shrink)
  drawAutoFitText(
    cardDescInput.value,
    Boolean(preset.descItalic),
    34,
    layout.descX,
    layout.descY,
    layout.descW,
    layout.descH
  );

  // 5. Battle Stats (align kanan di bawah garis text box)
  const atkVal = (atkInput.value || "0").trim();
  const defVal = (defInput.value || "0").trim();

  ctx.save();
  ctx.fillStyle = "#111111";
  ctx.textBaseline = "top";
  ctx.textAlign = "right";
  ctx.shadowColor = "rgba(255, 255, 255, 0.9)";
  ctx.shadowBlur = 4;

  if (preset.showLink) {
    const linkText = `LINK-${linkCount}`;
    ctx.font = '42px "Popstar", sans-serif';
    const linkW = ctx.measureText(linkText).width;
    ctx.fillText(linkText, layout.statsRightX, layout.statsY + 1);

    ctx.font = '44px "TitleSmallCaps", serif';
    ctx.fillText(`ATK/ ${atkVal}`, layout.statsRightX - linkW - 24, layout.statsY);
  } else {
    ctx.font = '44px "TitleSmallCaps", serif';
    ctx.fillText(`ATK/ ${atkVal}  DEF/ ${defVal}`, layout.statsRightX, layout.statsY);
  }
  ctx.restore();
}

async function renderCard() {
  const preset = PENDULUM_PRESETS[presetSelect.value] || PENDULUM_PRESETS.effect;
  const layout = TEXTBOX_LAYOUTS[textboxPresetSelect.value] || TEXTBOX_LAYOUTS.pendulum1;
  const bgSrc = customBgUrl || "gambar/hutan2.png";
  const charSrc = customCharUrl || "gambar/anglingdharma2.webp";

  charZoomGroup.classList.toggle("hidden", charModeSelect.value !== "manual");
  charZoomLevel.value = String(Math.round(charZoom * 100));
  charShadowGroup.classList.toggle("hidden", !toggleCharShadow.checked);

  const activeArrows = Array.from(linkArrowCbs)
    .filter((cb) => cb.checked)
    .map((cb) => cb.value);
  if (linkCountLabel) {
    linkCountLabel.textContent = `LINK-${activeArrows.length}`;
  }

  const frameStyle = frameStyleSelect.value;
  const isGeneric = frameStyle === "generic" || frameStyle === "generic-transparent";
  const frameSrc = frameStyle === "generic-transparent"
    ? preset.frameTransparent
    : isGeneric
      ? preset.frameGeneric
      : preset.frame;
  const textBoxSrc = isGeneric ? layout.srcGeneric : layout.src;

  try {
    const [
      bgImg,
      frameImg,
      charImg,
      orbImg,
      textBoxImg,
      scaleLeftImg,
      scaleRightImg,
      levelImg,
      rankImg,
      ...arrowImgs
    ] = await Promise.all([
      loadImage(bgSrc),
      loadImage(frameSrc),
      loadImage(charSrc),
      loadImage(orbSelect.value),
      loadImage(textBoxSrc),
      loadImage("gambar/scale-kiri.png"),
      loadImage("gambar/scale-kanan.png"),
      preset.showLevel ? loadImage("gambar/CG_Star.svg") : Promise.resolve(null),
      preset.showRank ? loadImage("gambar/Rank_Star.svg") : Promise.resolve(null),
      ...(preset.showLink
        ? activeArrows.map((key) => loadImage(LINK_ARROW_POSITIONS[key].src))
        : []),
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

    // 4 & 5. Descriptor & Deskripsi
    if (toggleDescriptor.checked) {
      const orbX = 1010;
      const orbY = 90;
      if (orbImg) {
        ctx.drawImage(orbImg, orbX, orbY, 100, 100);
      }
      drawCardName(cardNameInput.value, orbX);

      if (preset.showLevel) {
        drawStars(levelImg, parseInt(levelInput.value, 10) || 4, true);
      } else if (preset.showRank) {
        drawStars(rankImg, parseInt(rankInput.value, 10) || 4, false);
      }

      if (textBoxImg) {
        ctx.drawImage(textBoxImg, layout.boxX, layout.boxY, layout.boxW, layout.boxH);
      }
      drawPendulumTextBoxContent(preset, layout, scaleLeftImg, scaleRightImg, activeArrows.length);

      if (preset.showLink) {
        activeArrows.forEach((key, idx) => {
          const pos = LINK_ARROW_POSITIONS[key];
          const img = arrowImgs[idx];
          if (img && pos) {
            ctx.drawImage(img, pos.x, pos.y, pos.w, pos.h);
          }
        });
      }
    }

    ctx.restore();
  } catch (err) {
    console.error("Gagal merender kartu pendulum monster:", err);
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
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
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

presetSelect.addEventListener("change", () => {
  syncPresetUI();
  renderCard();
});

xyzNameFormatSelect.addEventListener("change", () => {
  syncPresetUI();
  renderCard();
});

[
  toggleDescriptor,
  frameStyleSelect,
  toggleCharacter,
  orbSelect,
  textboxPresetSelect,
  typeMonsterSelect,
  extraSelect,
  tunerCb,
  effectCb,
  charModeSelect,
  charCropSelect,
  bgModeSelect,
].forEach((el) => el.addEventListener("change", renderCard));

linkArrowCbs.forEach((cb) => cb.addEventListener("change", renderCard));

[cardNameInput, xyzNumberInput, levelInput, rankInput, scaleInput, atkInput, defInput, pendulumDescInput, cardDescInput].forEach(
  (el) => el.addEventListener("input", renderCard)
);

generateBtn.addEventListener("click", () => {
  const rawName = (cardNameInput.value || "overframe-pendulum-monster")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const link = document.createElement("a");
  link.download = `${rawName || "overframe-pendulum-monster"}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
});

syncPresetUI();
renderCard();

Promise.allSettled([
  document.fonts.load('120px "TitleSmallCaps"'),
  document.fonts.load('120px "YugiohNumbers"'),
  document.fonts.load('38px "textEffectFont"'),
  document.fonts.load('italic 36px "textEffectFont"'),
  document.fonts.load('38px "Popstar"'),
  document.fonts.ready,
]).then(() => {
  renderCard();
});
