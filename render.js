// Canvas renderer shared by every Snake Arcade mode.
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d", { alpha: false });
const CELL = 30;

function drawGame() {
  if (!canvas || !ctx || !snake) return;
  const world = getCurrentWorld();
  const palette = world.palette;
  ctx.fillStyle = palette.board;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = palette.grid;
  ctx.lineWidth = 1;
  for (let i = 0; i <= COLS; i++) {
    ctx.beginPath();
    ctx.moveTo(i * CELL + 0.5, 0);
    ctx.lineTo(i * CELL + 0.5, canvas.height);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * CELL + 0.5);
    ctx.lineTo(canvas.width, i * CELL + 0.5);
    ctx.stroke();
  }

  obstacles.forEach(({ x, y }, i) => {
    ctx.fillStyle = i % 2 ? palette.wallAlt : palette.wall;
    ctx.fillRect(x * CELL + 2, y * CELL + 2, CELL - 4, CELL - 4);
    ctx.fillStyle = palette.wallLight;
    ctx.fillRect(x * CELL + 4, y * CELL + 4, CELL - 8, 3);
  });

  if (food) drawCollectible(food);
  snake.forEach((segment, i) => {
    const color = i === 0 ? getSkin().color : getSkin().color;
    const inset = i === 0 ? 3 : 4;
    ctx.fillStyle = color;
    ctx.fillRect(segment.x * CELL + inset, segment.y * CELL + inset, CELL - inset * 2, CELL - inset * 2);
    if (i > 0) {
      ctx.fillStyle = "rgba(255,255,255,.13)";
      ctx.fillRect(segment.x * CELL + inset + 3, segment.y * CELL + inset + 3, CELL - inset * 2 - 6, 3);
    } else {
      drawSnakeEyes(segment);
    }
  });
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
    ctx.beginPath();
    ctx.arc(cx, cy + 2, 9 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#c55247";
    ctx.fillRect(cx - 2, cy - 9, 4, 3);
    ctx.fillStyle = "#b6f36a";
    ctx.fillRect(cx + 2, cy - 10, 5, 2);
  } else {
    const styles = {
      golden: ["#ffd36a", "✦"],
      speed: ["#71d9ff", "»"],
      slow: ["#c59bff", "◷"],
      shield: ["#84edc0", "◇"],
      bonus: ["#ff94cb", "+"],
    };
    const [color, glyph] = styles[item.type] || styles.bonus;
    ctx.shadowColor = color;
    ctx.shadowBlur = 12;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cy, 10 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#162016";
    ctx.font = "bold 12px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(glyph, cx, cy + 1);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
  }
}
