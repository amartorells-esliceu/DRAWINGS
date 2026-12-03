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
  const pos = getMousePos(event);
  if (!pos) return;

  const clicked = findClickedFigure(pos);
  if (clicked) {
    selectedFigure = clicked;
    isDragging = true;
    lastDragPos = pos;
    iniciarEdicio();
    inputColor.value = clicked.color;
    inputSize.value = clicked.size || 50;
    redraw();
    renderFigureList();
    return;
  }

  selectedFigure = null;
  guardarPasUndo();
  addFigureAt(pos);
}

function moveSelectedFigure(pos) {
  if (esFiguraDeTraç(selectedFigure)) {
    const dx = pos.x - lastDragPos.x;
    const dy = pos.y - lastDragPos.y;
    for (let i = 0; i < selectedFigure.points.length; i++) {
      selectedFigure.points[i].x += dx;
      selectedFigure.points[i].y += dy;
    }
    lastDragPos = pos;
  } else {
    selectedFigure.x = pos.x;
    selectedFigure.y = pos.y;
  }
  redraw();
}

function handleCanvasMouseMove(event) {
  const pos = getMousePos(event);
  if (!pos) return;

  if (isDragging && selectedFigure) {
    moveSelectedFigure(pos);
  } else if (isDrawing && currentFreehandFigure) {
    currentFreehandFigure.points.push(pos);
    redraw();
  }
}

function handleCanvasMouseUp() {
  if (isDragging && selectedFigure) {
    acabarEdicio();
  } else if (isDrawing) {
    saveDrawing();
  }
  isDragging = false;
  isDrawing = false;
  currentFreehandFigure = null;
  lastDragPos = null;
}

function bindToolButtons() {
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
    if (selectedFigure) {
      selectedFigure.color = inputColor.value;
      redraw();
    }
  });
  inputColor.addEventListener("change", acabarEdicio);

  inputSize.addEventListener("focus", iniciarEdicio);
  inputSize.addEventListener("input", function () {
    if (selectedFigure && selectedFigure.x !== undefined) {
      selectedFigure.size = Number(inputSize.value) || 50;
      redraw();
    }
  });
  inputSize.addEventListener("change", acabarEdicio);
}

function bindDeleteButtons() {
  document
    .getElementById("btnDeleteSelected")
    .addEventListener("click", function () {
      if (!selectedFigure) return;
      eliminarFigura(selectedFigure);
    });

  document
    .getElementById("btnDeleteAll")
    .addEventListener("click", function () {
      if (figures.length === 0) return;
      guardarPasUndo();

      figures = [];
      selectedFigure = null;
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
  bindDimensionInputs();
  bindAppearanceInputs();
  bindDeleteButtons();
}

function bindCanvasEvents() {
  canvas.addEventListener("mousedown", handleCanvasMouseDown);
  canvas.addEventListener("mousemove", handleCanvasMouseMove);
  window.addEventListener("mouseup", handleCanvasMouseUp);
}

function bindEditorEvents() {
  if (!form) return;

  bindFormEvents();
  bindCanvasEvents();
  seleccionarEina("CIRCLE", "btnAddCircle");
}