function getMousePos(event) {
  const rect = canvas.getBoundingClientRect();
  const contentWidth = canvas.clientWidth;
  const contentHeight = canvas.clientHeight;
  const x =
    ((event.clientX - rect.left - canvas.clientLeft) / contentWidth) *
    canvas.width;
  const y =
    ((event.clientY - rect.top - canvas.clientTop) / contentHeight) *
    canvas.height;

  if (x < 0 || x >= canvas.width || y < 0 || y >= canvas.height) return null;

  return {
    x: Math.min(canvas.width - 1, Math.round(x)),
    y: Math.min(canvas.height - 1, Math.round(y)),
  };
}

function resizeCanvasDisplay() {
  const wrap = canvas.parentElement;
  const wrapStyle = window.getComputedStyle(wrap);
  const canvasStyle = window.getComputedStyle(canvas);
  const otherChildren = Array.from(wrap.children).filter(
    (child) =>
      child !== canvas && window.getComputedStyle(child).display !== "none",
  );
  const borderWidth =
    parseFloat(canvasStyle.borderLeftWidth) +
    parseFloat(canvasStyle.borderRightWidth);
  const borderHeight =
    parseFloat(canvasStyle.borderTopWidth) +
    parseFloat(canvasStyle.borderBottomWidth);
  const availableWidth =
    wrap.clientWidth -
    parseFloat(wrapStyle.paddingLeft) -
    parseFloat(wrapStyle.paddingRight);
  const availableHeight =
    wrap.clientHeight -
    parseFloat(wrapStyle.paddingTop) -
    parseFloat(wrapStyle.paddingBottom) -
    otherChildren.reduce(
      (height, child) => height + child.getBoundingClientRect().height,
      0,
    ) -
    otherChildren.length * parseFloat(wrapStyle.rowGap);

  if (availableWidth <= borderWidth || availableHeight <= borderHeight) return;

  const scale = Math.min(
    (availableWidth - borderWidth) / canvas.width,
    (availableHeight - borderHeight) / canvas.height,
  );
  canvas.style.width = `${canvas.width * scale + borderWidth}px`;
  canvas.style.height = `${canvas.height * scale + borderHeight}px`;
}

function figuraTePunts(fig, posicioPunt) {
  if (!fig.points || fig.points.length === 0) return false;

  for (let i = 0; i < fig.points.length; i++) {
    const punt = fig.points[i];
    if (Math.hypot(posicioPunt.x - punt.x, posicioPunt.y - punt.y) <= 8) return true;
    if (i > 0) {
      const anterior = fig.points[i - 1];
      const dx = punt.x - anterior.x;
      const dy = punt.y - anterior.y;
      const longitud = dx * dx + dy * dy;
      const t = longitud === 0 ? 0 : Math.max(
        0,
        Math.min(1, ((posicioPunt.x - anterior.x) * dx + (posicioPunt.y - anterior.y) * dy) / longitud),
      );
      if (Math.hypot(posicioPunt.x - anterior.x - t * dx, posicioPunt.y - anterior.y - t * dy) <= 8) return true;
    }
  }
  return false;
}

function esFiguraDeTraç(fig) {
  return fig.type === "FREEHAND" || fig.type === "POINTS";
}

function redraw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < figures.length; i++) {
    drawFigure(figures[i]);
  }
}

function drawFigure(fig) {
  const half = (fig.size || 50) / 2;
  ctx.fillStyle = fig.color;
  ctx.strokeStyle = fig.color;
  ctx.lineWidth = 3;

  if (fig.type === "CIRCLE") {
    ctx.beginPath();
    ctx.arc(fig.x, fig.y, half, 0, Math.PI * 2);
    ctx.fill();
  } else if (fig.type === "SQUARE") {
    ctx.fillRect(fig.x - half, fig.y - half, half * 2, half * 2);
  } else if (fig.type === "TRIANGLE") {
    ctx.beginPath();
    ctx.moveTo(fig.x, fig.y - half);
    ctx.lineTo(fig.x - half, fig.y + half);
    ctx.lineTo(fig.x + half, fig.y + half);
    ctx.closePath();
    ctx.fill();
  } else if (fig.type === "STAR") {
    ctx.beginPath();
    for (let j = 0; j < 14; j++) {
      const radius = j % 2 === 0 ? half : half * 0.4;
      const angle = (j * Math.PI) / 7 - Math.PI / 2;
      const x = fig.x + Math.cos(angle) * radius;
      const y = fig.y + Math.sin(angle) * radius;
      if (j === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  } else if (esFiguraDeTraç(fig)) {
    if (!fig.points || fig.points.length === 0) return;
    drawStrokeFigure(fig);
  }

  if (fig === selectedFigure) drawSelection(fig, half);
}

function drawStrokeFigure(fig) {
  if (fig.type === "POINTS") {
    for (let j = 0; j < fig.points.length; j++) {
      ctx.beginPath();
      ctx.arc(fig.points[j].x, fig.points[j].y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.beginPath();
  ctx.moveTo(fig.points[0].x, fig.points[0].y);
  for (let j = 1; j < fig.points.length; j++) {
    ctx.lineTo(fig.points[j].x, fig.points[j].y);
  }
  ctx.stroke();
}

function drawSelection(fig, half) {
  ctx.strokeStyle = "#000000";
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);

  if (esFiguraDeTraç(fig)) {
    let minX = fig.points[0].x;
    let maxX = fig.points[0].x;
    let minY = fig.points[0].y;
    let maxY = fig.points[0].y;

    for (let j = 1; j < fig.points.length; j++) {
      minX = Math.min(minX, fig.points[j].x);
      maxX = Math.max(maxX, fig.points[j].x);
      minY = Math.min(minY, fig.points[j].y);
      maxY = Math.max(maxY, fig.points[j].y);
    }

    const marge = 8;
    ctx.strokeRect(
      minX - marge,
      minY - marge,
      Math.max(maxX - minX, 1) + marge * 2,
      Math.max(maxY - minY, 1) + marge * 2,
    );
  } else {
    ctx.strokeRect(
      fig.x - half - 4,
      fig.y - half - 4,
      half * 2 + 8,
      half * 2 + 8,
    );
  }

  ctx.setLineDash([]);
}