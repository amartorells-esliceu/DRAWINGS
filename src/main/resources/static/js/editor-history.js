function obtenirEstatActual() {
  return JSON.stringify({
    figures: figures,
    width: canvas.width,
    height: canvas.height,
    name: form ? form.inputName.value : "",
  });
}

function guardarPasUndo() {
  estatAbansEditar = null;
  undoStack.push(obtenirEstatActual());
  redoStack.length = 0;
}

function iniciarEdicio() {
  estatAbansEditar = obtenirEstatActual();
}

function acabarEdicio() {
  if (estatAbansEditar === null) return;

  const estatAnterior = estatAbansEditar;
  const estatActual = obtenirEstatActual();
  estatAbansEditar = estatActual;
  if (estatAnterior !== estatActual) {
    undoStack.push(estatAnterior);
    redoStack.length = 0;
    saveDrawing();
  }
}

function aplicarEstat(estatJson) {
  const estat = JSON.parse(estatJson);
  figures = estat.figures;
  canvas.width = estat.width;
  canvas.height = estat.height;
  resizeCanvasDisplay();

  form.inputName.value = estat.name;
  inputCanvasWidth.value = estat.width;
  inputCanvasHeight.value = estat.height;

  selectedFigures = [];
  currentPointsFigure = null;
  isDragging = false;
  isDrawing = false;
  isSelecting = false;
  selectionStart = null;
  selectionRect = null;
  selectionBase = [];
  currentFreehandFigure = null;
  estatAbansEditar = null;

  redraw();
  renderFigureList();
  saveDrawing();
}

function undoDrawing() {
  if (undoStack.length === 0) return;
  redoStack.push(obtenirEstatActual());
  const anterior = undoStack.pop();
  aplicarEstat(anterior);
}

function redoDrawing() {
  if (redoStack.length === 0) return;
  undoStack.push(obtenirEstatActual());
  const seguent = redoStack.pop();
  aplicarEstat(seguent);
}