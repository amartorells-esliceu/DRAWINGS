function getMousePos(event) {
  const rect = canvas.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return null;

  const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
  const y = ((event.clientY - rect.top) / rect.height) * canvas.height;

  if (x < 0 || x >= canvas.width || y < 0 || y >= canvas.height) return null;

  return {
    x: Math.min(canvas.width - 1, Math.round(x)),
    y: Math.min(canvas.height - 1, Math.round(y)),
  };
}

function clampZoom(zoom) {
  return Math.max(0.25, Math.min(8, zoom));
}

function applyViewTransform() {
  canvas.style.transform =
    "translate(" +
    view.panX +
    "px, " +
    view.panY +
    "px) scale(" +
    view.zoom +
    ")";

  const label = document.getElementById("zoomLevel");
  if (label) label.textContent = Math.round(view.zoom * 100) + "%";
}

function zoomAtCursor(clientX, clientY, factor) {
  const oldZoom = view.zoom;
  const newZoom = clampZoom(oldZoom * factor);
  if (newZoom === oldZoom) return;

  const rect = canvas.getBoundingClientRect();
  const baseLeft = rect.left - view.panX;
  const baseTop = rect.top - view.panY;
  const cursorX = clientX - baseLeft;
  const cursorY = clientY - baseTop;

  view.panX = cursorX - (cursorX - view.panX) * (newZoom / oldZoom);
  view.panY = cursorY - (cursorY - view.panY) * (newZoom / oldZoom);
  view.zoom = newZoom;
  applyViewTransform();
}

function zoomCentered(factor) {
  const rect = canvas.getBoundingClientRect();
  zoomAtCursor(rect.left + rect.width / 2, rect.top + rect.height / 2, factor);
}

function resetView() {
  view.zoom = 1;
  view.panX = 0;
  view.panY = 0;
  applyViewTransform();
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

function obtenirLimitsFigura(fig) {
  if (esFiguraDeTraç(fig)) {
    const punts = fig.points || [];
    if (punts.length === 0) return { minX: 0, maxX: 0, minY: 0, maxY: 0 };

    let minX = punts[0].x;
    let maxX = punts[0].x;
    let minY = punts[0].y;
    let maxY = punts[0].y;
    for (let i = 1; i < punts.length; i++) {
      minX = Math.min(minX, punts[i].x);
      maxX = Math.max(maxX, punts[i].x);
      minY = Math.min(minY, punts[i].y);
      maxY = Math.max(maxY, punts[i].y);
    }
    return { minX: minX, maxX: maxX, minY: minY, maxY: maxY };
  }

  const half = (fig.size || 50) / 2;
  return {
    minX: fig.x - half,
    maxX: fig.x + half,
    minY: fig.y - half,
    maxY: fig.y + half,
  };
}

function figuraIntersecaRect(fig, rect) {
  const limits = obtenirLimitsFigura(fig);
  return (
    limits.maxX >= rect.minX &&
    limits.minX <= rect.maxX &&
    limits.maxY >= rect.minY &&
    limits.minY <= rect.maxY
  );
}

function normalitzarRect(a, b) {
  return {
    minX: Math.min(a.x, b.x),
    maxX: Math.max(a.x, b.x),
    minY: Math.min(a.y, b.y),
    maxY: Math.max(a.y, b.y),
  };
}

function redraw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < figures.length; i++) {
    drawFigure(figures[i]);
  }

  if (selectionRect) {
    drawSelectionRect(selectionRect);
  }
}

function drawSelectionRect(rect) {
  const width = Math.max(rect.maxX - rect.minX, 1);
  const height = Math.max(rect.maxY - rect.minY, 1);

  ctx.save();
  ctx.fillStyle = "rgba(23, 105, 170, 0.12)";
  ctx.fillRect(rect.minX, rect.minY, width, height);
  ctx.strokeStyle = "#1769aa";
  ctx.lineWidth = 1;
  ctx.setLineDash([5, 4]);
  ctx.strokeRect(rect.minX, rect.minY, width, height);
  ctx.restore();
}

function drawFigure(fig) {
  drawFigureShape(ctx, fig, 3);

  if (isFigureSelected(fig)) drawSelection(fig, (fig.size || 50) / 2);
}

function drawFigureShape(targetCtx, fig, lineWidth) {
  const half = (fig.size || 50) / 2;
  targetCtx.fillStyle = fig.color;
  targetCtx.strokeStyle = fig.color;
  targetCtx.lineWidth = lineWidth || 3;

  if (fig.type === "CIRCLE") {
    targetCtx.beginPath();
    targetCtx.arc(fig.x, fig.y, half, 0, Math.PI * 2);
    targetCtx.fill();
  } else if (fig.type === "SQUARE") {
    targetCtx.fillRect(fig.x - half, fig.y - half, half * 2, half * 2);
  } else if (fig.type === "TRIANGLE") {
    targetCtx.beginPath();
    targetCtx.moveTo(fig.x, fig.y - half);
    targetCtx.lineTo(fig.x - half, fig.y + half);
    targetCtx.lineTo(fig.x + half, fig.y + half);
    targetCtx.closePath();
    targetCtx.fill();
  } else if (fig.type === "STAR") {
    targetCtx.beginPath();
    for (let j = 0; j < 14; j++) {
      const radius = j % 2 === 0 ? half : half * 0.4;
      const angle = (j * Math.PI) / 7 - Math.PI / 2;
      const x = fig.x + Math.cos(angle) * radius;
      const y = fig.y + Math.sin(angle) * radius;
      if (j === 0) targetCtx.moveTo(x, y);
      else targetCtx.lineTo(x, y);
    }
    targetCtx.closePath();
    targetCtx.fill();
  } else if (esFiguraDeTraç(fig)) {
    if (!fig.points || fig.points.length === 0) return;
    drawStrokeFigure(targetCtx, fig);
  }
}

function drawStrokeFigure(targetCtx, fig) {
  if (fig.type === "POINTS") {
    for (let j = 0; j < fig.points.length; j++) {
      targetCtx.beginPath();
      targetCtx.arc(fig.points[j].x, fig.points[j].y, 4, 0, Math.PI * 2);
      targetCtx.fill();
    }
  }

  targetCtx.beginPath();
  targetCtx.moveTo(fig.points[0].x, fig.points[0].y);
  for (let j = 1; j < fig.points.length; j++) {
    targetCtx.lineTo(fig.points[j].x, fig.points[j].y);
  }
  targetCtx.stroke();
}

function renderThumbnail(fig, thumbCanvas) {
  const size = 40;
  const dpr = window.devicePixelRatio || 1;
  thumbCanvas.width = Math.round(size * dpr);
  thumbCanvas.height = Math.round(size * dpr);
  thumbCanvas.style.width = size + "px";
  thumbCanvas.style.height = size + "px";

  const thumbCtx = thumbCanvas.getContext("2d");
  thumbCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  thumbCtx.clearRect(0, 0, size, size);

  const limits = obtenirLimitsFigura(fig);
  const width = Math.max(limits.maxX - limits.minX, 20);
  const height = Math.max(limits.maxY - limits.minY, 20);
  const padding = 5;
  const scale = Math.min(
    (size - padding * 2) / width,
    (size - padding * 2) / height,
  );
  const offsetX = (size - width * scale) / 2 - limits.minX * scale;
  const offsetY = (size - height * scale) / 2 - limits.minY * scale;

  thumbCtx.save();
  thumbCtx.translate(offsetX, offsetY);
  thumbCtx.scale(scale, scale);
  drawFigureShape(thumbCtx, fig, 2 / scale);
  thumbCtx.restore();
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