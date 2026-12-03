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

  if (selectedFigure === fig) selectedFigure = null;
  if (currentPointsFigure === fig) currentPointsFigure = null;
  if (currentFreehandFigure === fig) {
    currentFreehandFigure = null;
    isDrawing = false;
  }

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