function hasMultiSelectModifier(event) {
  return event.shiftKey || event.ctrlKey || event.metaKey;
}

function findClickedFigure(pos) {
  for (let i = figures.length - 1; i >= 0; i--) {
    const fig = figures[i];

    if (esFiguraDeTraç(fig)) {
      if (figuraTePunts(fig, pos)) return fig;
    } else {
      const radi = (fig.size || 50) / 2;
      if (Math.hypot(pos.x - fig.x, pos.y - fig.y) <= radi) return fig;
    }
  }
  return null;
}

function startFreehandFigure(pos) {
  isDrawing = true;
  afegirColorRecent(inputColor.value);
  currentFreehandFigure = {
    name: "Traç " + (figures.length + 1),
    type: "FREEHAND",
    color: inputColor.value,
    points: [pos],
  };
  figures.push(currentFreehandFigure);
  renderFigureList();
}

function addPoint(pos) {
  if (!currentPointsFigure) {
    afegirColorRecent(inputColor.value);
    currentPointsFigure = {
      name: "Punts " + (figures.length + 1),
      type: "POINTS",
      color: inputColor.value,
      points: [],
    };
    figures.push(currentPointsFigure);
  }
  currentPointsFigure.points.push(pos);
  redraw();
  renderFigureList();
  saveDrawing();
}

function addShape(pos) {
  afegirColorRecent(inputColor.value);
  figures.push({
    name: currentType + " " + (figures.length + 1),
    type: currentType,
    color: inputColor.value,
    x: pos.x,
    y: pos.y,
    size: Number(inputSize.value) || 50,
  });
  redraw();
  renderFigureList();
  saveDrawing();
}

function addFigureAt(pos) {
  if (currentType === "FREEHAND") {
    startFreehandFigure(pos);
  } else if (currentType === "POINTS") {
    addPoint(pos);
  } else {
    addShape(pos);
  }
}

function handleCanvasMouseDown(event) {
  if (event.pointerType && event.pointerType !== "mouse") {
    event.preventDefault();
  }

  if (canvas.setPointerCapture && event.pointerId !== undefined) {
    try {
      canvas.setPointerCapture(event.pointerId);
    } catch (error) {
      // El punter pot haver-se alliberat abans de capturar-lo.
    }
  }

  if (toolMode === "pan" || event.button === 1 || isSpaceDown) {
    event.preventDefault();
    isPanning = true;
    panStart = {
      x: event.clientX,
      y: event.clientY,
      panX: view.panX,
      panY: view.panY,
    };
    canvas.classList.add("panning");
    return;
  }

  const pos = getMousePos(event);
  if (!pos) return;

  if (toolMode === "eyedropper") {
    const color = agafarColorDeCanvas(pos);
    if (color) {
      inputColor.value = color;
      afegirColorRecent(color);
    }
    seleccionarEina("SELECT", "btnSelect");
    return;
  }

  const clicked = findClickedFigure(pos);
  if (clicked) {
    if (hasMultiSelectModifier(event)) {
      toggleFigureSelection(clicked);
      return;
    }

    if (!isFigureSelected(clicked)) {
      setSelectedFigures([clicked]);
    }

    isDragging = true;
    lastDragPos = pos;
    iniciarEdicio();
    inputColor.value = clicked.color;
    inputSize.value = clicked.size || 50;
    redraw();
    renderFigureList();
    return;
  }

  if (toolMode === "draw") {
    if (!hasMultiSelectModifier(event)) clearSelection();
    guardarPasUndo();
    addFigureAt(pos);
    return;
  }

  // Eina de selecció: comença un rectangle de selecció.
  if (!hasMultiSelectModifier(event)) clearSelection();
  selectionBase = hasMultiSelectModifier(event) ? selectedFigures.slice() : [];
  isSelecting = true;
  selectionStart = pos;
  selectionRect = normalitzarRect(pos, pos);
  redraw();
}

function moveSelectedFigures(pos) {
  const dx = pos.x - lastDragPos.x;
  const dy = pos.y - lastDragPos.y;
  if (dx === 0 && dy === 0) return;

  for (let i = 0; i < selectedFigures.length; i++) {
    const fig = selectedFigures[i];
    if (esFiguraDeTraç(fig)) {
      for (let j = 0; j < fig.points.length; j++) {
        fig.points[j].x += dx;
        fig.points[j].y += dy;
      }
    } else {
      fig.x += dx;
      fig.y += dy;
    }
  }
  lastDragPos = pos;
  redraw();
}

function handleCanvasMouseMove(event) {
  if (isPanning && panStart) {
    view.panX = panStart.panX + (event.clientX - panStart.x);
    view.panY = panStart.panY + (event.clientY - panStart.y);
    applyViewTransform();
    return;
  }

  const pos = getMousePos(event);
  if (!pos) return;

  if (isDragging) {
    moveSelectedFigures(pos);
  } else if (isSelecting && selectionStart) {
    selectionRect = normalitzarRect(selectionStart, pos);
    redraw();
  } else if (isDrawing && currentFreehandFigure) {
    currentFreehandFigure.points.push(pos);
    redraw();
  }
}

function handleCanvasMouseUp() {
  if (isPanning) {
    isPanning = false;
    panStart = null;
    canvas.classList.remove("panning");
  } else if (isDragging) {
    isDragging = false;
    acabarEdicio();
  } else if (isSelecting) {
    isSelecting = false;
    const rect = selectionRect;
    selectionStart = null;
    selectionRect = null;

    if (rect) {
      const combined = selectionBase.slice();
      const hits = figures.filter(function (fig) {
        return figuraIntersecaRect(fig, rect);
      });
      hits.forEach(function (fig) {
        if (combined.indexOf(fig) === -1) combined.push(fig);
      });
      selectionBase = [];
      setSelectedFigures(combined);
    } else {
      selectionBase = [];
      redraw();
      renderFigureList();
    }
  } else if (isDrawing) {
    saveDrawing();
  }

  isDragging = false;
  isDrawing = false;
  isSelecting = false;
  currentFreehandFigure = null;
  lastDragPos = null;
}

function bindToolButtons() {
  document.getElementById("btnSelect").addEventListener("click", function () {
    seleccionarEina("SELECT", "btnSelect");
  });
  document
    .getElementById("btnEyedropper")
    .addEventListener("click", function () {
      seleccionarEina("EYEDROPPER", "btnEyedropper");
    });
  document.getElementById("btnPan").addEventListener("click", function () {
    seleccionarEina("PAN", "btnPan");
  });
  document
    .getElementById("btnAddCircle")
    .addEventListener("click", function () {
      seleccionarEina("CIRCLE", "btnAddCircle");
    });
  document
    .getElementById("btnAddSquare")
    .addEventListener("click", function () {
      seleccionarEina("SQUARE", "btnAddSquare");
    });
  document
    .getElementById("btnAddTriangle")
    .addEventListener("click", function () {
      seleccionarEina("TRIANGLE", "btnAddTriangle");
    });
  document.getElementById("btnAddStar").addEventListener("click", function () {
    seleccionarEina("STAR", "btnAddStar");
  });
  document
    .getElementById("btnAddFreehand")
    .addEventListener("click", function () {
      seleccionarEina("FREEHAND", "btnAddFreehand");
    });
  document
    .getElementById("btnAddPoints")
    .addEventListener("click", function () {
      seleccionarEina("POINTS", "btnAddPoints");
    });
}

function bindClipboardButtons() {
  document.getElementById("btnCopy").addEventListener("click", copiarSeleccio);
  document.getElementById("btnCut").addEventListener("click", retallarSeleccio);
  document.getElementById("btnPaste").addEventListener("click", enganxarFigures);
  document
    .getElementById("btnDuplicate")
    .addEventListener("click", duplicarSeleccio);
}

function bindFileButtons() {
  document
    .getElementById("btnExportSvg")
    .addEventListener("click", exportarSVG);
  document
    .getElementById("btnExportJson")
    .addEventListener("click", exportarJSON);

  const importInput = document.getElementById("importJsonFile");
  document
    .getElementById("btnImportJson")
    .addEventListener("click", function () {
      importInput.click();
    });
  importInput.addEventListener("change", function () {
    const file = importInput.files && importInput.files[0];
    if (file) importarJSON(file);
    importInput.value = "";
  });
}

function bindDimensionInputs() {
  inputCanvasWidth.addEventListener("focus", iniciarEdicio);
  inputCanvasWidth.addEventListener("input", function () {
    const width = Number(inputCanvasWidth.value);
    if (Number.isInteger(width) && width > 0) {
      canvas.width = width;
      resizeCanvasDisplay();
      redraw();
    }
  });
  inputCanvasWidth.addEventListener("change", acabarEdicio);

  inputCanvasHeight.addEventListener("focus", iniciarEdicio);
  inputCanvasHeight.addEventListener("input", function () {
    const height = Number(inputCanvasHeight.value);
    if (Number.isInteger(height) && height > 0) {
      canvas.height = height;
      resizeCanvasDisplay();
      redraw();
    }
  });
  inputCanvasHeight.addEventListener("change", acabarEdicio);
}

function bindAppearanceInputs() {
  inputColor.addEventListener("focus", iniciarEdicio);
  inputColor.addEventListener("input", function () {
    if (selectedFigures.length > 0) {
      selectedFigures.forEach(function (fig) {
        fig.color = inputColor.value;
      });
      redraw();
    }
  });
  inputColor.addEventListener("change", function () {
    acabarEdicio();
    afegirColorRecent(inputColor.value);
    renderFigureList();
  });

  inputSize.addEventListener("focus", iniciarEdicio);
  inputSize.addEventListener("input", function () {
    if (selectedFigures.length > 0) {
      selectedFigures.forEach(function (fig) {
        if (fig.x !== undefined) {
          fig.size = Number(inputSize.value) || 50;
        }
      });
      redraw();
    }
  });
  inputSize.addEventListener("change", function () {
    acabarEdicio();
    renderFigureList();
  });
}

function bindDeleteButtons() {
  document
    .getElementById("btnDeleteSelected")
    .addEventListener("click", function () {
      if (selectedFigures.length === 0) return;
      eliminarSeleccionades();
    });

  document
    .getElementById("btnDeleteAll")
    .addEventListener("click", function () {
      if (figures.length === 0) return;
      guardarPasUndo();

      figures = [];
      selectedFigures = [];
      currentPointsFigure = null;
      redraw();
      renderFigureList();
      saveDrawing();
    });
}

function bindFormEvents() {
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    saveDrawing();
  });

  form.inputName.addEventListener("focus", iniciarEdicio);
  form.inputName.addEventListener("change", acabarEdicio);

  document.getElementById("btnUndo").addEventListener("click", undoDrawing);
  document.getElementById("btnRedo").addEventListener("click", redoDrawing);

  bindToolButtons();
  bindClipboardButtons();
  bindZoomControls();
  bindFileButtons();
  bindDimensionInputs();
  bindAppearanceInputs();
  bindDeleteButtons();
}

function bindZoomControls() {
  document.getElementById("btnZoomIn").addEventListener("click", function () {
    zoomCentered(1.2);
  });
  document.getElementById("btnZoomOut").addEventListener("click", function () {
    zoomCentered(1 / 1.2);
  });
  document
    .getElementById("btnZoomReset")
    .addEventListener("click", resetView);
}

function handleCanvasWheel(event) {
  event.preventDefault();
  const factor = event.deltaY < 0 ? 1.12 : 1 / 1.12;
  zoomAtCursor(event.clientX, event.clientY, factor);
}

function bindCanvasEvents() {
  canvas.addEventListener("pointerdown", handleCanvasMouseDown);
  window.addEventListener("pointermove", handleCanvasMouseMove);
  window.addEventListener("pointerup", handleCanvasMouseUp);
  window.addEventListener("pointercancel", handleCanvasMouseUp);
  canvas.addEventListener("wheel", handleCanvasWheel, { passive: false });
  canvas.addEventListener("contextmenu", function (event) {
    event.preventDefault();
  });
}

function bindEditorEvents() {
  if (!form) return;

  bindFormEvents();
  bindCanvasEvents();
  seleccionarEina("SELECT", "btnSelect");
}