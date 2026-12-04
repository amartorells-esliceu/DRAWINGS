function escaparXml(value) {
  return String(value).replace(/[&<>"']/g, function (caracter) {
    return {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&apos;",
    }[caracter];
  });
}

function nomFitxerDibuix() {
  const nom = form && form.inputName.value ? form.inputName.value : "dibuix";
  return nom
    .trim()
    .replace(/[^\w.-]+/g, "_")
    .replace(/^_+|_+$/g, "") || "dibuix";
}

function descarregarFitxer(nom, contingut, tipus) {
  const blob = new Blob([contingut], { type: tipus });
  const url = URL.createObjectURL(blob);
  const enllac = document.createElement("a");
  enllac.href = url;
  enllac.download = nom;
  document.body.appendChild(enllac);
  enllac.click();
  enllac.remove();
  window.setTimeout(function () {
    URL.revokeObjectURL(url);
  }, 1000);
}

function exportarJSON() {
  const dto = {
    name: form ? form.inputName.value : "",
    width: canvas.width,
    height: canvas.height,
    figures: figures,
  };

  descarregarFitxer(
    nomFitxerDibuix() + ".json",
    JSON.stringify(dto, null, 2),
    "application/json",
  );
}

function figuraAElementSvg(fig) {
  const color = escaparXml(fig.color || "#000000");
  const half = (fig.size || 50) / 2;

  if (fig.type === "CIRCLE") {
    return (
      '<circle cx="' +
      fig.x +
      '" cy="' +
      fig.y +
      '" r="' +
      half +
      '" fill="' +
      color +
      '"/>'
    );
  }

  if (fig.type === "SQUARE") {
    return (
      '<rect x="' +
      (fig.x - half) +
      '" y="' +
      (fig.y - half) +
      '" width="' +
      half * 2 +
      '" height="' +
      half * 2 +
      '" fill="' +
      color +
      '"/>'
    );
  }

  if (fig.type === "TRIANGLE") {
    return (
      '<polygon points="' +
      fig.x +
      "," +
      (fig.y - half) +
      " " +
      (fig.x - half) +
      "," +
      (fig.y + half) +
      " " +
      (fig.x + half) +
      "," +
      (fig.y + half) +
      '" fill="' +
      color +
      '"/>'
    );
  }

  if (fig.type === "STAR") {
    const punts = [];
    for (let j = 0; j < 14; j++) {
      const radius = j % 2 === 0 ? half : half * 0.4;
      const angle = (j * Math.PI) / 7 - Math.PI / 2;
      punts.push(
        (fig.x + Math.cos(angle) * radius).toFixed(2) +
          "," +
          (fig.y + Math.sin(angle) * radius).toFixed(2),
      );
    }
    return (
      '<polygon points="' + punts.join(" ") + '" fill="' + color + '"/>'
    );
  }

  if (esFiguraDeTraç(fig)) {
    const punts = (fig.points || [])
      .map(function (punt) {
        return punt.x + "," + punt.y;
      })
      .join(" ");

    let svg = "";
    if (punts) {
      svg +=
        '<polyline points="' +
        punts +
        '" fill="none" stroke="' +
        color +
        '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
    }

    if (fig.type === "POINTS") {
      (fig.points || []).forEach(function (punt) {
        svg +=
          '<circle cx="' +
          punt.x +
          '" cy="' +
          punt.y +
          '" r="4" fill="' +
          color +
          '"/>';
      });
    }
    return svg;
  }

  return "";
}

function exportarSVG() {
  const elements = figures.map(figuraAElementSvg).join("\n  ");
  const svg =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    canvas.width +
    '" height="' +
    canvas.height +
    '" viewBox="0 0 ' +
    canvas.width +
    " " +
    canvas.height +
    '">\n' +
    '  <rect width="100%" height="100%" fill="#ffffff"/>\n' +
    "  " +
    elements +
    "\n</svg>\n";

  descarregarFitxer(nomFitxerDibuix() + ".svg", svg, "image/svg+xml");
}

const TIPUS_FIGURA_IMPORTABLES = [
  "CIRCLE",
  "SQUARE",
  "TRIANGLE",
  "STAR",
  "FREEHAND",
  "POINTS",
];

function normalitzarFiguraImportada(figura, index) {
  if (!figura || typeof figura !== "object") return null;

  const tipus = String(figura.type || "").toUpperCase();
  if (TIPUS_FIGURA_IMPORTABLES.indexOf(tipus) === -1) return null;

  const color =
    typeof figura.color === "string" && /^#[0-9a-f]{3,8}$/i.test(figura.color)
      ? figura.color
      : "#000000";

  const normalitzada = {
    name: String(figura.name || "Figura " + (index + 1)),
    type: tipus,
    color: color,
    x: Math.round(Number(figura.x) || 0),
    y: Math.round(Number(figura.y) || 0),
    size: Math.max(1, Math.round(Number(figura.size) || 50)),
  };

  if (tipus === "FREEHAND" || tipus === "POINTS") {
    normalitzada.points = Array.isArray(figura.points)
      ? figura.points.map(function (punt) {
          return {
            x: Math.round(Number(punt && punt.x) || 0),
            y: Math.round(Number(punt && punt.y) || 0),
          };
        })
      : [];
  }

  return normalitzada;
}

function importarJSON(file) {
  const reader = new FileReader();

  reader.addEventListener("load", function () {
    try {
      const dades = JSON.parse(String(reader.result));
      const llista = Array.isArray(dades) ? dades : dades && dades.figures;

      if (!Array.isArray(llista)) {
        throw new Error("El JSON no conté cap llista de figures.");
      }

      const noves = [];
      llista.forEach(function (figura, index) {
        const normalitzada = normalitzarFiguraImportada(figura, index);
        if (normalitzada) noves.push(normalitzada);
      });

      guardarPasUndo();
      figures = noves;
      selectedFigures = [];
      currentPointsFigure = null;
      currentFreehandFigure = null;
      isDrawing = false;
      isDragging = false;

      if (!Array.isArray(dades) && dades) {
        const amplada = Number(dades.width);
        const alcada = Number(dades.height);
        if (Number.isInteger(amplada) && amplada > 0) {
          canvas.width = amplada;
          if (inputCanvasWidth) inputCanvasWidth.value = amplada;
        }
        if (Number.isInteger(alcada) && alcada > 0) {
          canvas.height = alcada;
          if (inputCanvasHeight) inputCanvasHeight.value = alcada;
        }
        if (typeof dades.name === "string" && form && form.inputName) {
          form.inputName.value = dades.name;
        }
      }

      resizeCanvasDisplay();
      applyViewTransform();
      redraw();
      renderFigureList();
      saveDrawing();

      const saveStatus = document.getElementById("saveStatus");
      if (saveStatus) saveStatus.textContent = "Importat!";
    } catch (error) {
      window.alert("No s'ha pogut importar el JSON: " + error.message);
    }
  });

  reader.addEventListener("error", function () {
    window.alert("No s'ha pogut llegir el fitxer.");
  });

  reader.readAsText(file);
}
