let figures = initialFigures || [];
let selectedFigure = null;
let currentType = "CIRCLE";
let isDragging = false;
let isDrawing = false;
let currentFreehandFigure = null;
let currentPointsFigure = null;
let lastDragPos = null;
let estatAbansEditar = null;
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

  form.inputName.value = estat.name;
  inputCanvasWidth.value = estat.width;
  inputCanvasHeight.value = estat.height;

  selectedFigure = null;
  currentPointsFigure = null;
  isDragging = false;
  isDrawing = false;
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

function getMousePos(event) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / canvas.width, rect.height / canvas.height);
  const renderedWidth = canvas.width * scale;
  const renderedHeight = canvas.height * scale;
  const offsetX = (rect.width - renderedWidth) / 2;
  const offsetY = (rect.height - renderedHeight) / 2;
  return {
    x: Math.round((event.clientX - rect.left - offsetX) / scale),
    y: Math.round((event.clientY - rect.top - offsetY) / scale),
  };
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
    const fig = figures[i];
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
    } else if (fig.type === "FREEHAND" || fig.type === "POINTS") {
      if (!fig.points || fig.points.length === 0) continue;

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

    if (fig === selectedFigure) {
      ctx.strokeStyle = "#000000";
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);

      if (esFiguraDeTraç(fig)) {
        if (fig.points && fig.points.length > 0) {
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
        }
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
  }
}

function renderFigureList() {
  figureList.innerHTML = "";

  for (let i = 0; i < figures.length; i++) {
    const fig = figures[i];
    if (!fig.name) fig.name = "Figura " + (i + 1);

    const li = document.createElement("li");
    const input = document.createElement("input");
    input.type = "text";
    input.value = fig.name;
    input.disabled = !form;

    if (fig === selectedFigure) {
      input.style.fontWeight = "bold";
      input.style.border = "2px solid #007bff";
    }

    input.addEventListener("focus", function () {
      iniciarEdicio();
      selectedFigure = fig;
      inputColor.value = fig.color;
      if (fig.size) inputSize.value = fig.size;
      redraw();
    });

    input.addEventListener("input", function () {
      fig.name = input.value;
    });
    input.addEventListener("change", acabarEdicio);

    li.appendChild(input);
    figureList.appendChild(li);
  }
}

function formatVersionDate(updatedAt) {
  if (!updatedAt) return "Ara";

  const date = new Date(updatedAt);
  if (Number.isNaN(date.getTime())) return updatedAt;

  return new Intl.DateTimeFormat("ca-ES", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);
}

function addVersionToHistory(drawing) {
  if (!drawing || !drawing.id || !drawing.versionNumber) return;

  const versionPanel = document.getElementById("versionPanel");
  const versionList = document.getElementById("versionList");
  if (!versionPanel || !versionList) return;

  versionList.querySelectorAll("a.current").forEach((link) => {
    link.classList.remove("current");
    link.removeAttribute("aria-current");
  });

  const item = document.createElement("li");
  const link = document.createElement("a");
  link.href = "/drawings/editor?id=" + encodeURIComponent(drawing.id);
  link.className = "current";
  link.setAttribute("aria-current", "page");

  const number = document.createElement("span");
  number.className = "version-number";
  number.textContent = "v" + drawing.versionNumber;

  const date = document.createElement("time");
  date.dateTime = drawing.updatedAt || "";
  date.textContent = formatVersionDate(drawing.updatedAt);

  link.append(number, date);
  item.appendChild(link);
  versionList.prepend(item);
  versionPanel.open = true;
}

function configurePanelToggle(buttonId, panelId) {
  const button = document.getElementById(buttonId);
  const panel = document.getElementById(panelId);
  if (!button || !panel) return;

  const label = button.dataset.panelLabel || button.textContent.trim();

  function updatePanelToggle(isHidden) {
    button.textContent = `${label}: ${isHidden ? "ocultes" : "visibles"}`;
    button.setAttribute("aria-expanded", String(!isHidden));
    button.setAttribute("aria-pressed", String(!isHidden));
    button.classList.toggle("panel-toggle-hidden", isHidden);
  }

  updatePanelToggle(panel.classList.contains("panel-hidden"));

  button.addEventListener("click", function () {
    const isHidden = panel.classList.toggle("panel-hidden");
    updatePanelToggle(isHidden);
  });
}

configurePanelToggle("btnToggleTools", "toolsPanel");
configurePanelToggle("btnToggleFigures", "figuresPanel");
configurePanelToggle("btnToggleVersions", "versionPanel");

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

function seleccionarEina(tipus, idBoto) {
  currentType = tipus;
  currentPointsFigure = null;
  selectedFigure = null;
  redraw();
  renderFigureList();

  const botons = document.querySelectorAll(".sidebar button");
  for (let i = 0; i < botons.length; i++) {
    botons[i].classList.remove("active");
  }
  const botoActiu = document.getElementById(idBoto);
  if (botoActiu) botoActiu.classList.add("active");
}

if (form) {
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    saveDrawing();
  });

  form.inputName.addEventListener("focus", iniciarEdicio);
  form.inputName.addEventListener("change", acabarEdicio);

  document.getElementById("btnUndo").addEventListener("click", undoDrawing);
  document.getElementById("btnRedo").addEventListener("click", redoDrawing);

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

  inputCanvasWidth.addEventListener("focus", iniciarEdicio);
  inputCanvasWidth.addEventListener("input", function () {
    const width = Number(inputCanvasWidth.value);
    if (Number.isInteger(width) && width > 0) {
      canvas.width = width;
      redraw();
    }
  });

  inputCanvasWidth.addEventListener("change", acabarEdicio);

  inputCanvasHeight.addEventListener("focus", iniciarEdicio);
  inputCanvasHeight.addEventListener("input", function () {
    const height = Number(inputCanvasHeight.value);
    if (Number.isInteger(height) && height > 0) {
      canvas.height = height;
      redraw();
    }
  });
  inputCanvasHeight.addEventListener("change", acabarEdicio);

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

  document
    .getElementById("btnDeleteSelected")
    .addEventListener("click", function () {
      if (!selectedFigure) return;
      guardarPasUndo();

      for (let i = 0; i < figures.length; i++) {
        if (figures[i] === selectedFigure) {
          figures.splice(i, 1);
          break;
        }
      }

      selectedFigure = null;
      redraw();
      renderFigureList();
      saveDrawing();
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

  canvas.addEventListener("mousedown", function (event) {
    const pos = getMousePos(event);
    let clicked = null;

    for (let i = figures.length - 1; i >= 0; i--) {
      const fig = figures[i];
      const hit = esFiguraDeTraç(fig)
        ? figuraTePunts(fig, pos)
        : Math.hypot(pos.x - fig.x, pos.y - fig.y) <= (fig.size || 50) / 2;
      if (hit) {
        clicked = fig;
        break;
      }
    }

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

    if (currentType === "FREEHAND") {
      isDrawing = true;
      currentFreehandFigure = {
        name: "Traç " + (figures.length + 1),
        type: "FREEHAND",
        color: inputColor.value,
        points: [pos],
      };
      figures.push(currentFreehandFigure);
      renderFigureList();
    } else if (currentType === "POINTS") {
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
    } else {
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
  });

  canvas.addEventListener("mousemove", function (event) {
    const pos = getMousePos(event);

    if (isDragging && selectedFigure) {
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
    } else if (isDrawing && currentFreehandFigure) {
      currentFreehandFigure.points.push(pos);
      redraw();
    }
  });

  window.addEventListener("mouseup", function () {
    if (isDragging && selectedFigure) {
      acabarEdicio();
    } else if (isDrawing) {
      saveDrawing();
    }
    isDragging = false;
    isDrawing = false;
    currentFreehandFigure = null;
    lastDragPos = null;
  });

  seleccionarEina("CIRCLE", "btnAddCircle");
}

window.addEventListener("popstate", function () {
  window.location.reload();
});

redraw();
renderFigureList();
