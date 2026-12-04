function isFigureSelected(fig) {
  return selectedFigures.indexOf(fig) !== -1;
}

const COLORS_RECENTS_PER_DEFECTE = [
  "#0000ff",
  "#e11d48",
  "#16a34a",
  "#f59e0b",
  "#7c3aed",
  "#0891b2",
  "#db2777",
  "#4b5563",
  "#000000",
  "#ffffff",
];

function carregarColorsRecents() {
  try {
    const desats = JSON.parse(
      localStorage.getItem("drawings.recentColors") || "null",
    );
    if (Array.isArray(desats) && desats.length > 0) {
      return desats.slice(0, 10);
    }
  } catch (error) {
    // Si no es pot llegir, es fan servir els colors per defecte.
  }
  return COLORS_RECENTS_PER_DEFECTE.slice();
}

function desarColorsRecents() {
  try {
    localStorage.setItem("drawings.recentColors", JSON.stringify(recentColors));
  } catch (error) {
    // La memòria cau del navegador pot estar plena o desactivada.
  }
}

function afegirColorRecent(color) {
  if (!color) return;
  const normalitzat = String(color).toLowerCase();
  recentColors = recentColors.filter(function (c) {
    return String(c).toLowerCase() !== normalitzat;
  });
  recentColors.unshift(normalitzat);
  recentColors = recentColors.slice(0, 10);
  desarColorsRecents();
  renderRecentColors();
}

function renderRecentColors() {
  const container = document.getElementById("recentColors");
  if (!container) return;

  container.innerHTML = "";
  recentColors.forEach(function (color, index) {
    const swatch = document.createElement("button");
    swatch.type = "button";
    swatch.className = "recent-color";
    swatch.style.backgroundColor = color;
    swatch.title = "Color recent " + (index + 1) + ": " + color;
    swatch.setAttribute("aria-label", "Usar el color " + color);
    swatch.addEventListener("click", function () {
      aplicarColor(color);
    });
    container.appendChild(swatch);
  });
}

function aplicarColor(color) {
  inputColor.value = color;
  if (selectedFigures.length > 0) {
    iniciarEdicio();
    selectedFigures.forEach(function (fig) {
      fig.color = color;
    });
    acabarEdicio();
    redraw();
    renderFigureList();
  }
  afegirColorRecent(color);
}

function rgbAHex(r, g, b) {
  return (
    "#" +
    [r, g, b]
      .map(function (valor) {
        return valor.toString(16).padStart(2, "0");
      })
      .join("")
  );
}

function agafarColorDeCanvas(pos) {
  const figura = findClickedFigure(pos);
  if (figura && figura.color) return figura.color;

  try {
    const dades = ctx.getImageData(pos.x, pos.y, 1, 1).data;
    if (dades[3] > 0) return rgbAHex(dades[0], dades[1], dades[2]);
  } catch (error) {
    // El canvas pot no permetre llegir píxels en alguns navegadors.
  }
  return null;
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

  // Es mostra de dalt (davant) a baix (darrere), com en un editor de capes.
  for (let i = figures.length - 1; i >= 0; i--) {
    const fig = figures[i];
    if (!fig.name) fig.name = "Figura " + (i + 1);

    const li = document.createElement("li");
    li.dataset.index = String(i);
    li.classList.toggle("selected", isFigureSelected(fig));

    if (form) {
      const dragHandle = document.createElement("span");
      dragHandle.className = "drag-handle";
      dragHandle.textContent = "⠿";
      dragHandle.draggable = true;
      dragHandle.title = "Arrossega per canviar la capa";
      dragHandle.setAttribute("aria-label", "Reordenar " + fig.name);
      dragHandle.addEventListener("dragstart", function (event) {
        event.dataTransfer.setData("text/plain", String(i));
        event.dataTransfer.effectAllowed = "move";
        li.classList.add("dragging");
      });
      dragHandle.addEventListener("dragend", function () {
        li.classList.remove("dragging");
      });
      li.appendChild(dragHandle);
    }

    const thumb = document.createElement("canvas");
    thumb.className = "figure-thumb";
    thumb.title = "Miniatura de " + fig.name;
    renderThumbnail(fig, thumb);
    li.appendChild(thumb);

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
      const layerButtons = document.createElement("span");
      layerButtons.className = "layer-buttons";

      const frontButton = document.createElement("button");
      frontButton.type = "button";
      frontButton.className = "layer-button";
      frontButton.textContent = "▲";
      frontButton.title = "Portar endavant";
      frontButton.setAttribute("aria-label", "Portar endavant " + fig.name);
      frontButton.addEventListener("click", function () {
        moureCapa(fig, 1);
      });

      const backButton = document.createElement("button");
      backButton.type = "button";
      backButton.className = "layer-button";
      backButton.textContent = "▼";
      backButton.title = "Enviar enrere";
      backButton.setAttribute("aria-label", "Enviar enrere " + fig.name);
      backButton.addEventListener("click", function () {
        moureCapa(fig, -1);
      });

      layerButtons.append(frontButton, backButton);
      li.appendChild(layerButtons);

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

      li.addEventListener("dragover", function (event) {
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
        li.classList.add("drop-target");
      });
      li.addEventListener("dragleave", function () {
        li.classList.remove("drop-target");
      });
      li.addEventListener("drop", function (event) {
        event.preventDefault();
        li.classList.remove("drop-target");
        const from = Number(event.dataTransfer.getData("text/plain"));
        const to = Number(li.dataset.index);
        if (
          Number.isInteger(from) &&
          from >= 0 &&
          from < figures.length &&
          Number.isInteger(to)
        ) {
          reordenarFigura(from, to);
        }
      });
    }

    figureList.appendChild(li);
  }
}

function reordenarFigura(from, to) {
  if (from === to) return;
  if (from < 0 || to < 0 || from >= figures.length || to >= figures.length) {
    return;
  }

  guardarPasUndo();
  const figura = figures.splice(from, 1)[0];
  figures.splice(to, 0, figura);

  redraw();
  renderFigureList();
  saveDrawing();
}

function moureCapa(fig, direccio) {
  const from = figures.indexOf(fig);
  if (from === -1) return;
  reordenarFigura(from, from + direccio);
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