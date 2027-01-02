const CARD_WIDTH = 1200;
const CARD_HEIGHT = 1750;
const DEFAULT_BG = "gambar/hutan2.png";
const DEFAULT_CHAR = "gambar/anglingdharma1.webp";
const BATTLESTAT_BG = "gambar/anime/bg-battlestat.png";
const PENDULUM_SCALE_BG = "gambar/anime/pendulum-scale.png";
const LEVEL_ICON = "gambar/CG_Star.svg";
const RANK_ICON = "gambar/Rank_Star.svg";

const SPELL_ICONS = {
  normal: null,
  quickplay: "gambar/anime/st-quickplay.png",
  equip: "gambar/anime/st-equip.png",
  continuous: "gambar/anime/st-continuous.png",
  field: "gambar/anime/st-field.png",
  ritual: "gambar/anime/st-ritual.png",
};

const TRAP_ICONS = {
  normal: null,
  continuous: "gambar/anime/st-continuous.png",
  counter: "gambar/anime/st-counter.png",
};

const PENDULUM_FRAMES = {
  normal: "gambar/anime/fr-anime-pendulum-normal.png",
  effect: "gambar/anime/fr-anime-pendulum-effect.png",
  fusion: "gambar/anime/fr-anime-pendulum-fusion.png",
  ritual: "gambar/anime/fr-anime-pendulum-ritual.png",
  synchro: "gambar/anime/fr-anime-pendulum-synchro.png",
  xyz: "gambar/anime/fr-anime-pendulum-xyz.png",
  link: "gambar/anime/fr-anime-pendulum-link.png",
};

const ANIME_PRESETS = {
  spell: { kind: "spell", frame: "gambar/anime/fr-anime-spell.png" },
  trap: { kind: "trap", frame: "gambar/anime/fr-anime-trap.png" },
  normal: { kind: "monster", frame: "gambar/anime/fr-anime-normal.png" },
  effect: { kind: "monster", frame: "gambar/anime/fr-anime-effect.png" },
  fusion: { kind: "monster", frame: "gambar/anime/fr-anime-fusion.png" },
  ritual: { kind: "monster", frame: "gambar/anime/fr-anime-ritual.png" },
  synchro: { kind: "monster", frame: "gambar/anime/fr-anime-synchro.png" },
  xyz: { kind: "monster", frame: "gambar/anime/fr-anime-xyz.png", isXyz: true },
  link: { kind: "monster", frame: "gambar/anime/fr-anime-link.png", isLink: true },
  pendulum: { kind: "pendulum" },
  token: { kind: "monster", frame: "gambar/anime/fr-anime-token.png" },
};

const LINK_ARROW_POSITIONS = {
  "top-L": { src: "gambar/arrow-top-L.png", x: 96, y: 100, w: 112, h: 112 },
  top: { src: "gambar/arrow-top.png", x: 520, y: 84, w: 160, h: 86 },
  "top-R": { src: "gambar/arrow-top-R.png", x: 992, y: 100, w: 112, h: 112 },
  left: { src: "gambar/arrow-left.png", x: 76, y: 570, w: 86, h: 160 },
  right: { src: "gambar/arrow-right.png", x: 1038, y: 570, w: 86, h: 160 },
  "bot-L": { src: "gambar/arrow-bot-L.png", x: 96, y: 1090, w: 112, h: 112 },
  bottom: { src: "gambar/arrow-bottom.png", x: 520, y: 1122, w: 160, h: 86 },
  "bot-R": { src: "gambar/arrow-bot-R.png", x: 992, y: 1090, w: 112, h: 112 },
};

const canvas = document.getElementById("card-canvas");
const ctx = canvas.getContext("2d");

const presetSelect = document.getElementById("preset-select");
const toggleDescriptor = document.getElementById("toggle-descriptor");
const toggleCharacter = document.getElementById("toggle-character");
const spellTypeGroup = document.getElementById("spell-type-group");
const spellTypeSelect = document.getElementById("spell-type-select");
const trapTypeGroup = document.getElementById("trap-type-group");
const trapTypeSelect = document.getElementById("trap-type-select");
const pendulumTypeGroup = document.getElementById("pendulum-type-group");
const pendulumTypeSelect = document.getElementById("pendulum-type-select");
const orbGroup = document.getElementById("orb-group");
const orbSelect = document.getElementById("orb-select");
const levelGroup = document.getElementById("level-group");
const levelInput = document.getElementById("level-input");
const rankGroup = document.getElementById("rank-group");
const rankInput = document.getElementById("rank-input");
const scaleGroup = document.getElementById("scale-group");
const scaleInput = document.getElementById("scale-input");
const linkGroup = document.getElementById("link-group");
const linkArrowCbs = document.querySelectorAll(".link-arrow-cb");
const linkCountLabel = document.getElementById("link-count-label");
const statsGroup = document.getElementById("stats-group");
const atkInput = document.getElementById("atk-input");
const defGroup = document.getElementById("def-group");
const defInput = document.getElementById("def-input");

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

function getEffectiveConfig() {
  const presetKey = presetSelect.value;
  const preset = ANIME_PRESETS[presetKey] || ANIME_PRESETS.normal;
  if (preset.kind === "pendulum") {
    const pType = pendulumTypeSelect.value || "normal";
    return {
      kind: "pendulum",
      frame: PENDULUM_FRAMES[pType] || PENDULUM_FRAMES.normal,
      isXyz: pType === "xyz",
      isLink: pType === "link",
      isPendulum: true,
    };
  }
  return {
    kind: preset.kind,
    frame: preset.frame,
    isXyz: Boolean(preset.isXyz),
    isLink: Boolean(preset.isLink),
    isPendulum: false,
  };
}

function syncPresetUI() {
  const cfg = getEffectiveConfig();
  const isSpell = cfg.kind === "spell";
  const isTrap = cfg.kind === "trap";
  const isMonsterLike = cfg.kind === "monster" || cfg.kind === "pendulum";

  spellTypeGroup.classList.toggle("hidden", !isSpell);
  trapTypeGroup.classList.toggle("hidden", !isTrap);
  pendulumTypeGroup.classList.toggle("hidden", !cfg.isPendulum);
  orbGroup.classList.toggle("hidden", !isMonsterLike);
  levelGroup.classList.toggle("hidden", !isMonsterLike || cfg.isXyz || cfg.isLink);
  rankGroup.classList.toggle("hidden", !isMonsterLike || !cfg.isXyz);
  scaleGroup.classList.toggle("hidden", !cfg.isPendulum);
  linkGroup.classList.toggle("hidden", !isMonsterLike || !cfg.isLink);
  statsGroup.classList.toggle("hidden", !isMonsterLike);
  defGroup.classList.toggle("hidden", !isMonsterLike || cfg.isLink);
}

function getCharacterRect(img, mode) {
  if (!img) return null;
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;

  if (mode === "stretch") {
    return { x: charOffsetX, y: charOffsetY, w: CARD_WIDTH, h: CARD_HEIGHT };
  }

  if (mode === "fit") {
    const scale = Math.min(CARD_WIDTH / iw, CARD_HEIGHT / ih);
    const w = iw * scale;
    const h = ih * scale;
    return {
      x: (CARD_WIDTH - w) / 2 + charOffsetX,
      y: (CARD_HEIGHT - h) / 2 + charOffsetY,
      w,
      h,
    };
  }

  if (mode === "manual") {
    const w = iw * charZoom;
    const h = ih * charZoom;
    return {
      x: (CARD_WIDTH - w) / 2 + charOffsetX,
      y: (CARD_HEIGHT - h) / 2 + charOffsetY,
      w,
      h,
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

function drawSpellTrapDescriptor(orbImg, subIconImg) {
  if (!orbImg) return;
  const size = 112;
  const y = 1460;

  if (subIconImg) {
    const gap = 140;
    const totalW = size * 2 + gap;
    const startX = (CARD_WIDTH - totalW) / 2;
    ctx.drawImage(orbImg, startX, y, size, size);
    ctx.drawImage(subIconImg, startX + size + gap, y, size, size);
  } else {
    const x = (CARD_WIDTH - size) / 2;
    ctx.drawImage(orbImg, x, y, size, size);
  }
}

function drawMonsterRow(orbImg, starImg, starCount) {
  const orbSize = 96;
  const starSize = 73;
  const gap = 5;
  const extraOrbGap = 23;
  const orbY = 1358;
  const starY = orbY + (orbSize - starSize) / 2;

  if (starImg && starCount > 0) {
    const clamped = Math.max(1, Math.min(12, starCount));
    const totalW = clamped * starSize + (clamped - 1) * gap + gap + extraOrbGap + orbSize;
    let cursorX = (CARD_WIDTH - totalW) / 2;

    for (let i = 0; i < clamped; i++) {
      ctx.drawImage(starImg, cursorX, starY, starSize, starSize);
      cursorX += starSize + gap;
    }
    if (orbImg) {
      ctx.drawImage(orbImg, cursorX + extraOrbGap, orbY, orbSize, orbSize);
    }
  } else if (orbImg) {
    ctx.drawImage(orbImg, (CARD_WIDTH - orbSize) / 2, orbY, orbSize, orbSize);
  }
}

function drawTextWithWhiteShadow(text, x, y) {
  ctx.save();
  ctx.lineJoin = "round";
  ctx.miterLimit = 2;
  ctx.shadowColor = "#ffffff";
  ctx.shadowBlur = 22;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.95)";
  ctx.lineWidth = 6;
  ctx.strokeText(text, x, y);
  ctx.shadowColor = "transparent";
  ctx.fillStyle = "#000000";
  ctx.fillText(text, x, y);
  ctx.restore();
}

function drawBattleStats(statImg, atkVal, rightVal, rightIsLink) {
  if (statImg) {
    const bx = (CARD_WIDTH - 1028) / 2;
    const by = 1480;
    ctx.drawImage(statImg, bx, by, 1028, 194);
  }

  const centerY = 1480 + 110;
  const leftCenterX = 320;
  const rightCenterX = 880;

  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.font = '136px "TitleSmallCaps", serif';
  drawTextWithWhiteShadow((atkVal || "").trim() || "0", leftCenterX, centerY + 4);

  if (rightIsLink) {
    ctx.font = '128px "Popstar", serif';
    drawTextWithWhiteShadow(rightVal, rightCenterX, centerY - 10);
  } else {
    ctx.font = '136px "TitleSmallCaps", serif';
    drawTextWithWhiteShadow((rightVal || "").trim() || "0", rightCenterX, centerY + 4);
  }
  ctx.restore();
}

function drawPendulumScale(scaleImg, scaleValue, isLink = false) {
  const w = 515;
  const h = 121;
  const x = (CARD_WIDTH - w) / 2;
  const y = isLink ? 980 : 1110;

  if (scaleImg) {
    ctx.drawImage(scaleImg, x, y, w, h);
  }

  const num = Number.isFinite(scaleValue) ? Math.max(0, Math.min(13, scaleValue)) : 4;
  ctx.save();
  ctx.font = '140px "TitleSmallCaps", serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  drawTextWithWhiteShadow(String(num), CARD_WIDTH / 2, y + h / 2 + 4);
  ctx.restore();
}

function getActiveLinkArrows() {
  return Array.from(linkArrowCbs)
    .filter((cb) => cb.checked)
    .map((cb) => cb.value);
}

async function renderCard() {
  const cfg = getEffectiveConfig();
  const bgSrc = customBgUrl || DEFAULT_BG;
  const charSrc = toggleCharacter.checked ? customCharUrl || DEFAULT_CHAR : null;

  const activeArrows = cfg.isLink ? getActiveLinkArrows() : [];
  if (linkCountLabel) {
    linkCountLabel.textContent = `LINK ${activeArrows.length}`;
  }

  const spellSubSrc = cfg.kind === "spell" ? SPELL_ICONS[spellTypeSelect.value] : null;
  const trapSubSrc = cfg.kind === "trap" ? TRAP_ICONS[trapTypeSelect.value] : null;
  const orbSrc =
    cfg.kind === "spell"
      ? "gambar/SPELL.svg"
      : cfg.kind === "trap"
        ? "gambar/TRAP.svg"
        : orbSelect.value;

  const starSrc = cfg.isXyz ? RANK_ICON : LEVEL_ICON;

  try {
    const [bgImg, frameImg, charImg, orbImg, subIconImg, starImg, statImg, scaleImg, ...arrowImgs] =
      await Promise.all([
        loadImage(bgSrc),
        loadImage(cfg.frame),
        loadImage(charSrc),
        toggleDescriptor.checked ? loadImage(orbSrc) : Promise.resolve(null),
        toggleDescriptor.checked && (spellSubSrc || trapSubSrc)
          ? loadImage(spellSubSrc || trapSubSrc)
          : Promise.resolve(null),
        toggleDescriptor.checked && (cfg.kind === "monster" || cfg.kind === "pendulum") && !cfg.isLink
          ? loadImage(starSrc)
          : Promise.resolve(null),
        toggleDescriptor.checked && (cfg.kind === "monster" || cfg.kind === "pendulum")
          ? loadImage(BATTLESTAT_BG)
          : Promise.resolve(null),
        toggleDescriptor.checked && cfg.isPendulum
          ? loadImage(PENDULUM_SCALE_BG)
          : Promise.resolve(null),
        ...(toggleDescriptor.checked && cfg.isLink
          ? activeArrows.map((key) => loadImage(LINK_ARROW_POSITIONS[key]?.src))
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

    // 4. Descriptor
    if (toggleDescriptor.checked) {
      if (cfg.isPendulum) {
        drawPendulumScale(scaleImg, parseInt(scaleInput.value, 10), cfg.isLink);
      }
      if (cfg.kind === "spell" || cfg.kind === "trap") {
        drawSpellTrapDescriptor(orbImg, subIconImg);
      } else {
        if (cfg.isLink) {
          drawMonsterRow(orbImg, null, 0);
          activeArrows.forEach((key, idx) => {
            const pos = LINK_ARROW_POSITIONS[key];
            const img = arrowImgs[idx];
            if (img && pos) {
              ctx.drawImage(img, pos.x, pos.y, pos.w, pos.h);
            }
          });
          drawBattleStats(statImg, atkInput.value, `L-${activeArrows.length}`, true);
        } else {
          const count = cfg.isXyz
            ? parseInt(rankInput.value, 10) || 4
            : parseInt(levelInput.value, 10) || 4;
          drawMonsterRow(orbImg, starImg, count);
          drawBattleStats(statImg, atkInput.value, defInput.value, false);
        }
      }
    }

    ctx.restore();
  } catch (err) {
    console.error("Gagal merender kartu anime:", err);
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

function syncCharModeUI() {
  const isManual = charModeSelect.value === "manual";
  charZoomGroup.classList.toggle("hidden", !isManual);
  charZoomLevel.value = String(Math.round(charZoom * 100));
}

function applyCharZoom(factor) {
  charZoom = Math.min(10, Math.max(0.1, charZoom * factor));
  charZoomLevel.value = String(Math.round(charZoom * 100));
  renderCard();
}

charModeSelect.addEventListener("change", () => {
  syncCharModeUI();
  renderCard();
});

charZoomIn.addEventListener("click", () => applyCharZoom(1.25));
charZoomOut.addEventListener("click", () => applyCharZoom(1 / 1.25));

charZoomLevel.addEventListener("change", () => {
  const pct = parseFloat(charZoomLevel.value);
  if (Number.isNaN(pct)) {
    charZoomLevel.value = String(Math.round(charZoom * 100));
    return;
  }
  charZoom = Math.min(10, Math.max(0.1, pct / 100));
  charZoomLevel.value = String(Math.round(charZoom * 100));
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

pendulumTypeSelect.addEventListener("change", () => {
  syncPresetUI();
  renderCard();
});

toggleCharShadow.addEventListener("change", () => {
  charShadowGroup.classList.toggle("hidden", !toggleCharShadow.checked);
  renderCard();
});

[
  toggleDescriptor,
  toggleCharacter,
  spellTypeSelect,
  trapTypeSelect,
  orbSelect,
  charCropSelect,
  charShadowColor,
  bgModeSelect,
].forEach((el) => el.addEventListener("change", renderCard));

[levelInput, rankInput, scaleInput, atkInput, defInput].forEach((el) =>
  el.addEventListener("input", renderCard)
);

linkArrowCbs.forEach((cb) => cb.addEventListener("change", renderCard));

generateBtn.addEventListener("click", () => {
  const presetName = presetSelect.value || "anime";
  const link = document.createElement("a");
  link.download = `overframe-anime-${presetName}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
});

syncPresetUI();
syncCharModeUI();
renderCard();

Promise.allSettled([
  document.fonts.load('120px "TitleSmallCaps"'),
  document.fonts.load('104px "Popstar"'),
  document.fonts.ready,
]).then(() => {
  renderCard();
});
