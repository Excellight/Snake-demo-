// Camera-based canvas renderer. Adventure shows a moving window into its larger world.
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d", { alpha: false });
const CELL = 30;
let renderScale = 1;
let cameraX = 0;
let cameraY = 0;

function resizeGameCanvas() {
  if (!canvas) return;
  const frame = canvas.parentElement;
  const rect = frame.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.max(1, Math.round(rect.width * dpr));
  const height = Math.max(1, Math.round(rect.height * dpr));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  drawGame();
}

const canvasObserver = new ResizeObserver(resizeGameCanvas);
canvasObserver.observe(canvas.parentElement);
window.addEventListener("resize", resizeGameCanvas);

function drawGame() {
  if (!canvas || !ctx || !snake) return;
  const world = getCurrentWorld();
  const palette = world.palette;
  const adventure = Boolean(run && run.mode === "adventure");
  const targetColumns = adventure ? 20 : 20;
  const targetRows = adventure ? 28 : 20;
  // CELL is the size of one world tile in drawing units. Include it when
  // calculating the camera scale; otherwise the world is drawn far outside
  // the canvas (the game still runs, but the player sees a blank board).
  renderScale = Math.max(0.01, Math.min(
    canvas.width / (targetColumns * CELL),
    canvas.height / (targetRows * CELL)
  ));
  const viewColumns = canvas.width / (renderScale * CELL);
  const viewRows = canvas.height / (renderScale * CELL);

  const head = snake[0] || { x: COLS / 2, y: ROWS / 2 };
  cameraX = adventure ? head.x + 0.5 - viewColumns / 2 : (COLS - viewColumns) / 2;
  cameraY = adventure ? head.y + 0.5 - viewRows / 2 : (ROWS - viewRows) / 2;
  cameraX = Math.max(0, Math.min(Math.max(0, COLS - viewColumns), cameraX));
  cameraY = Math.max(0, Math.min(Math.max(0, ROWS - viewRows), cameraY));

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = palette.board;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(
    renderScale, 0, 0, renderScale,
    -cameraX * CELL * renderScale,
    -cameraY * CELL * renderScale
  );

  ctx.strokeStyle = palette.grid;
  ctx.lineWidth = 1 / renderScale;
  const startX = Math.max(0, Math.floor(cameraX));
  const endX = Math.min(COLS, Math.ceil(cameraX + viewColumns));
  const startY = Math.max(0, Math.floor(cameraY));
  const endY = Math.min(ROWS, Math.ceil(cameraY + viewRows));
  for (let x = startX; x <= endX; x++) {
    ctx.beginPath(); ctx.moveTo(x * CELL, cameraY * CELL); ctx.lineTo(x * CELL, (cameraY + viewRows) * CELL); ctx.stroke();
  }
  for (let y = startY; y <= endY; y++) {
    ctx.beginPath(); ctx.moveTo(cameraX * CELL, y * CELL); ctx.lineTo((cameraX + viewColumns) * CELL, y * CELL); ctx.stroke();
  }

  // Adventure's true world boundary is drawn only when it enters the camera view.
  if (adventure) {
    ctx.strokeStyle = palette.wallLight;
    ctx.lineWidth = 3 / renderScale;
    ctx.strokeRect(1.5, 1.5, COLS * CELL - 3, ROWS * CELL - 3);
  }

  obstacles.forEach(({ x, y }, i) => {
    ctx.fillStyle = i % 2 ? palette.wallAlt : palette.wall;
    ctx.fillRect(x * CELL + 2, y * CELL + 2, CELL - 4, CELL - 4);
    ctx.fillStyle = palette.wallLight;
    ctx.fillRect(x * CELL + 4, y * CELL + 4, CELL - 8, 3);
  });

  if (food) drawCollectible(food);
  snake.forEach((segment, i) => {
    const color = getSkin().color;
    const inset = i === 0 ? 3 : 4;
    ctx.fillStyle = color;
    ctx.fillRect(segment.x * CELL + inset, segment.y * CELL + inset, CELL - inset * 2, CELL - inset * 2);
    if (i > 0) {
      ctx.fillStyle = "rgba(255,255,255,.13)";
      ctx.fillRect(segment.x * CELL + inset + 3, segment.y * CELL + inset + 3, CELL - inset * 2 - 6, 3);
    } else drawSnakeEyes(segment);
  });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

function drawSnakeEyes(head) {
  const eye = 3;
  const points = dir.x === 1 ? [[21, 8], [21, 19]]
    : dir.x === -1 ? [[6, 8], [6, 19]]
      : dir.y === -1 ? [[8, 6], [19, 6]] : [[8, 21], [19, 21]];
  ctx.fillStyle = "#182017";
  points.forEach(([x, y]) => ctx.fillRect(head.x * CELL + x, head.y * CELL + y, eye, eye));
}

function drawCollectible(item) {
  const cx = item.x * CELL + CELL / 2;
  const cy = item.y * CELL + CELL / 2;
  const pulse = 1 + Math.sin(Date.now() / 170) * 0.07;
  if (item.type === "apple") {
    ctx.fillStyle = "#ff8069";
    ctx.beginPath(); ctx.arc(cx, cy + 2, 9 * pulse, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#c55247"; ctx.fillRect(cx - 2, cy - 9, 4, 3);
    ctx.fillStyle = "#b6f36a"; ctx.fillRect(cx + 2, cy - 10, 5, 2);
  } else {
    const styles = { golden: ["#ffd36a", "✦"], speed: ["#71d9ff", "»"], slow: ["#c59bff", "◷"], shield: ["#84edc0", "◇"], bonus: ["#ff94cb", "+"] };
    const [color, glyph] = styles[item.type] || styles.bonus;
    ctx.shadowColor = color; ctx.shadowBlur = 12; ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(cx, cy, 10 * pulse, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0; ctx.fillStyle = "#162016"; ctx.font = "bold 12px monospace";
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(glyph, cx, cy + 1);
    ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
  }
}
