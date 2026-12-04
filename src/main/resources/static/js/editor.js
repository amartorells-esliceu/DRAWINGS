let figures = initialFigures || [];
let selectedFigures = [];
let currentType = "CIRCLE";
let toolMode = "select";
let isDragging = false;
let isDrawing = false;
let isSelecting = false;
let selectionStart = null;
let selectionRect = null;
let selectionBase = [];
let currentFreehandFigure = null;
let currentPointsFigure = null;
let lastDragPos = null;
let estatAbansEditar = null;
let isPanning = false;
let panStart = null;
let isSpaceDown = false;
const view = { zoom: 1, panX: 0, panY: 0 };
let clipboardFigures = [];
let clipboardOffset = 0;
try {
  clipboardFigures = JSON.parse(
    localStorage.getItem("drawings.clipboard") || "[]",
  );
  if (!Array.isArray(clipboardFigures)) clipboardFigures = [];
} catch (error) {
  clipboardFigures = [];
}
let recentColors = carregarColorsRecents();
const undoStack = [];
const redoStack = [];

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const form = document.getElementById("drawingForm");
const inputColor = document.getElementById("inputColor");
const inputSize = document.getElementById("inputSize");
const inputCanvasWidth = document.getElementById("inputCanvasWidth");
const inputCanvasHeight = document.getElementById("inputCanvasHeight");
const figureList = document.getElementById("figureList");

async function saveDrawing() {
  if (!form) return;

  const saveStatus = document.getElementById("saveStatus");
  const id = form.inputDrawingId.value;
  const dto = {
    id: id !== "" ? id : null,
    name: form.inputName.value,
    figures: figures,
    width: canvas.width,
    height: canvas.height,
  };

  saveStatus.textContent = "Desant...";

  const response = await fetch("/drawings/save", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dto),
  });

  if (response.ok) {
    const data = await response.json();
    addVersionToHistory(data);
    form.inputDrawingId.value = data.id;
    if (form.inputName.value === "") {
      form.inputName.value = data.name;
    }
    saveStatus.textContent = "Desat!";

    if (id === "") {
      window.history.pushState({}, "", "/drawings/editor?id=" + data.id);
    }
  } else {
    saveStatus.textContent = "Error en desar.";
  }
}

configurePanelToggle("btnToggleTools", "toolsPanel");
configurePanelToggle("btnToggleFigures", "figuresPanel");
configurePanelToggle("btnToggleVersions", "versionPanel");

bindEditorEvents();
bindKeyboardShortcuts();

window.addEventListener("popstate", function () {
  window.location.reload();
});

redraw();
renderFigureList();
renderRecentColors();
resizeCanvasDisplay();
applyViewTransform();
seleccionarEina("SELECT", "btnSelect");

if ("ResizeObserver" in window) {
  const canvasResizeObserver = new ResizeObserver(resizeCanvasDisplay);
  canvasResizeObserver.observe(canvas.parentElement);
} else {
  window.addEventListener("resize", resizeCanvasDisplay);
}
