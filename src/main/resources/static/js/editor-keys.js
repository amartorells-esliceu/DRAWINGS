function esCampEditable(target) {
  if (!target) return false;
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable === true
  );
}

function esControlInteractiu(target) {
  if (!target) return false;
  const tag = target.tagName;
  return tag === "BUTTON" || tag === "A" || tag === "SUMMARY";
}

function obrirAjuda() {
  const dialog = document.getElementById("helpDialog");
  if (!dialog) return;
  if (typeof dialog.showModal === "function") {
    if (!dialog.open) dialog.showModal();
  } else {
    dialog.setAttribute("open", "");
  }
}

function tancarAjuda() {
  const dialog = document.getElementById("helpDialog");
  if (!dialog) return;
  if (typeof dialog.close === "function" && dialog.open) {
    dialog.close();
  } else {
    dialog.removeAttribute("open");
  }
}

function alternarAjuda() {
  const dialog = document.getElementById("helpDialog");
  if (!dialog) return;
  if (dialog.open) {
    tancarAjuda();
  } else {
    obrirAjuda();
  }
}

function desplacarSeleccio(dx, dy) {
  if (selectedFigures.length === 0) return;

  guardarPasUndo();
  selectedFigures.forEach(function (fig) {
    aplicarDesplacament(fig, dx, dy);
  });
  redraw();
  renderFigureList();
  saveDrawing();
}

function handleEditorKeyDown(event) {
  if (event.key === "Escape") {
    tancarAjuda();
    if (toolMode === "eyedropper" || toolMode === "pan") {
      seleccionarEina("SELECT", "btnSelect");
    }
    if (isSelecting) {
      isSelecting = false;
      selectionStart = null;
      selectionRect = null;
      selectionBase = [];
      redraw();
    }
    return;
  }

  if (event.key === "?" || (event.key === "/" && event.shiftKey)) {
    if (esCampEditable(event.target)) return;
    event.preventDefault();
    alternarAjuda();
    return;
  }

  if (!form) return;
  if (esCampEditable(event.target)) return;

  const dialog = document.getElementById("helpDialog");
  if (dialog && dialog.open) return;

  if (event.code === "Space" && !esControlInteractiu(event.target)) {
    isSpaceDown = true;
    event.preventDefault();
    return;
  }

  const ambCtrl = event.ctrlKey || event.metaKey;
  const tecla = event.key.toLowerCase();

  if (ambCtrl) {
    if (tecla === "c") {
      event.preventDefault();
      copiarSeleccio();
      return;
    }
    if (tecla === "x") {
      event.preventDefault();
      retallarSeleccio();
      return;
    }
    if (tecla === "v") {
      event.preventDefault();
      enganxarFigures();
      return;
    }
    if (tecla === "d") {
      event.preventDefault();
      duplicarSeleccio();
      return;
    }
    if (tecla === "a") {
      event.preventDefault();
      setSelectedFigures(figures.slice());
      return;
    }
    if (tecla === "z") {
      event.preventDefault();
      if (event.shiftKey) {
        redoDrawing();
      } else {
        undoDrawing();
      }
      return;
    }
    if (tecla === "y") {
      event.preventDefault();
      redoDrawing();
      return;
    }
  }

  if (event.key === "Delete" || event.key === "Backspace") {
    if (selectedFigures.length > 0) {
      event.preventDefault();
      eliminarSeleccionades();
    }
    return;
  }

  if (event.key.indexOf("Arrow") === 0) {
    if (selectedFigures.length === 0) return;
    event.preventDefault();

    const pas = event.shiftKey ? 10 : 1;
    if (event.key === "ArrowLeft") desplacarSeleccio(-pas, 0);
    else if (event.key === "ArrowRight") desplacarSeleccio(pas, 0);
    else if (event.key === "ArrowUp") desplacarSeleccio(0, -pas);
    else if (event.key === "ArrowDown") desplacarSeleccio(0, pas);
  }
}

function handleEditorKeyUp(event) {
  if (event.code === "Space") {
    isSpaceDown = false;
  }
}

function bindKeyboardShortcuts() {
  document.addEventListener("keydown", handleEditorKeyDown);
  document.addEventListener("keyup", handleEditorKeyUp);

  const helpButton = document.getElementById("btnHelp");
  if (helpButton) {
    helpButton.addEventListener("click", alternarAjuda);
  }

  const closeButton = document.getElementById("btnCloseHelp");
  if (closeButton) {
    closeButton.addEventListener("click", tancarAjuda);
  }

  const dialog = document.getElementById("helpDialog");
  if (dialog) {
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) tancarAjuda();
    });
  }
}
