function isFigureSelected(fig) {
  return selectedFigures.indexOf(fig) !== -1;
}

function setSelectedFigures(list) {
  const unique = [];
  list.forEach(function (fig) {
    if (unique.indexOf(fig) === -1) unique.push(fig);
  });
  selectedFigures = unique;
  redraw();
  actualitzarSeleccioLlista();
}

function toggleFigureSelection(fig) {
  const index = selectedFigures.indexOf(fig);
  if (index === -1) {
    selectedFigures.push(fig);
  } else {
    selectedFigures.splice(index, 1);
  }
  redraw();
  actualitzarSeleccioLlista();
}

function clearSelection() {
  if (selectedFigures.length === 0) return;
  selectedFigures = [];
  redraw();
  actualitzarSeleccioLlista();
}

function actualitzarSeleccioLlista() {
  const items = figureList.querySelectorAll("li[data-index]");
  items.forEach(function (li) {
    const fig = figures[Number(li.dataset.index)];
    const selected = fig && isFigureSelected(fig);
    li.classList.toggle("selected", selected);
    const input = li.querySelector("input");
    if (input) {
      input.style.fontWeight = selected ? "bold" : "";
      input.style.border = selected ? "2px solid #007bff" : "";
    }
  });
}

function renderFigureList() {
  figureList.innerHTML = "";

  for (let i = 0; i < figures.length; i++) {
    const fig = figures[i];
    if (!fig.name) fig.name = "Figura " + (i + 1);

    const li = document.createElement("li");
    li.dataset.index = String(i);
    li.classList.toggle("selected", isFigureSelected(fig));

    const input = document.createElement("input");
    input.type = "text";
    input.value = fig.name;
    input.disabled = !form;

    if (isFigureSelected(fig)) {
      input.style.fontWeight = "bold";
      input.style.border = "2px solid #007bff";
    }

    input.addEventListener("focus", function () {
      iniciarEdicio();
      selectedFigures = [fig];
      redraw();
      actualitzarSeleccioLlista();
      inputColor.value = fig.color;
      if (fig.size) inputSize.value = fig.size;
    });

    input.addEventListener("input", function () {
      fig.name = input.value;
    });
    input.addEventListener("change", acabarEdicio);

    li.appendChild(input);

    if (form) {
      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "figure-delete-button";
      deleteButton.textContent = "🗑️";
      deleteButton.setAttribute("aria-label", "Eliminar " + fig.name);
      deleteButton.title = "Eliminar figura";
      deleteButton.addEventListener("click", function () {
        eliminarFigura(fig);
      });
      li.appendChild(deleteButton);
    }

    figureList.appendChild(li);
  }
}

function eliminarFigura(fig) {
  const index = figures.indexOf(fig);
  if (index === -1) return;

  guardarPasUndo();
  figures.splice(index, 1);
  selectedFigures = selectedFigures.filter(function (f) {
    return f !== fig;
  });

  if (currentPointsFigure === fig) currentPointsFigure = null;
  if (currentFreehandFigure === fig) {
    currentFreehandFigure = null;
    isDrawing = false;
  }

  redraw();
  renderFigureList();
  saveDrawing();
}

function eliminarSeleccionades() {
  if (selectedFigures.length === 0) return;

  guardarPasUndo();
  const aEliminar = selectedFigures.slice();
  figures = figures.filter(function (fig) {
    return aEliminar.indexOf(fig) === -1;
  });
  selectedFigures = [];
  currentPointsFigure = null;
  if (aEliminar.indexOf(currentFreehandFigure) !== -1) {
    currentFreehandFigure = null;
    isDrawing = false;
  }

  redraw();
  renderFigureList();
  saveDrawing();
}

function clonarFigures(list) {
  return JSON.parse(JSON.stringify(list));
}

function copiarSeleccio() {
  if (selectedFigures.length === 0) return;
  clipboardFigures = clonarFigures(selectedFigures);
  clipboardOffset = 0;
  try {
    localStorage.setItem("drawings.clipboard", JSON.stringify(clipboardFigures));
  } catch (error) {
    // La memòria cau del navegador pot estar plena o desactivada.
  }
}

function retallarSeleccio() {
  if (selectedFigures.length === 0) return;
  copiarSeleccio();
  eliminarSeleccionades();
}

function aplicarDesplacament(fig, dx, dy) {
  if (esFiguraDeTraç(fig)) {
    fig.points = (fig.points || []).map(function (punt) {
      return { x: punt.x + dx, y: punt.y + dy };
    });
  } else {
    fig.x += dx;
    fig.y += dy;
  }
}

function enganxarFigures() {
  if (clipboardFigures.length === 0) return;

  guardarPasUndo();
  clipboardOffset += 20;
  const noves = clonarFigures(clipboardFigures);
  noves.forEach(function (fig) {
    aplicarDesplacament(fig, clipboardOffset, clipboardOffset);
    fig.name = "Còpia de " + (fig.name || "figura");
  });

  figures = figures.concat(noves);
  selectedFigures = noves;
  redraw();
  renderFigureList();
  saveDrawing();
}

function duplicarSeleccio() {
  if (selectedFigures.length === 0) return;

  guardarPasUndo();
  const noves = clonarFigures(selectedFigures);
  noves.forEach(function (fig) {
    aplicarDesplacament(fig, 20, 20);
    fig.name = "Còpia de " + (fig.name || "figura");
  });

  figures = figures.concat(noves);
  selectedFigures = noves;
  redraw();
  renderFigureList();
  saveDrawing();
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

function seleccionarEina(tipus, idBoto) {
  if (tipus === "SELECT") {
    toolMode = "select";
  } else if (tipus === "PAN") {
    toolMode = "pan";
  } else if (tipus === "EYEDROPPER") {
    toolMode = "eyedropper";
  } else {
    toolMode = "draw";
    currentType = tipus;
  }

  currentPointsFigure = null;
  clearSelection();
  redraw();
  renderFigureList();

  if (canvas) {
    canvas.classList.toggle("tool-select", toolMode === "select");
    canvas.classList.toggle("tool-pan", toolMode === "pan");
    canvas.classList.toggle("tool-eyedropper", toolMode === "eyedropper");
  }

  const botons = document.querySelectorAll(".sidebar button");
  for (let i = 0; i < botons.length; i++) {
    botons[i].classList.remove("active");
  }
  const botoActiu = document.getElementById(idBoto);
  if (botoActiu) botoActiu.classList.add("active");
}