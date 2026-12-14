# Estat de la segona entrega

Aquest document resumeix els requisits dels enunciats següents i el seu estat
en el projecte actual:

- `EnunciatDeLaPractica-SegonaEntrega-Client.pdf`

## Criteri d'estat

- **Acabat**: el requisit està implementat i es pot identificar en el codi.
- **Començat**: hi ha una part funcional implementada, però falta completar el
  requisit.
- **Pendent**: no s'ha trobat una implementació funcional del requisit.

## Enunciat Client

| Requisit | Estat | Descripció |
| --- | --- | --- |
| R10. Historial de canvis | **Acabat** | Cada desament crea una versió i el panell «Versions» de l'editor mostra l'historial del dibuix. |
| R11. Selecció múltiple | **Acabat** | Ctrl/Cmd+clic o Shift+clic afegeix o treu figures de la selecció i l'eina «Seleccionar» permet afegir-ne amb un rectangle. Es poden moure arrossegant o amb les fletxes, esborrar amb Del/Retrocés i canviar de color en bloc. |
| R12. Copiar, retallar, enganxar i duplicar | **Acabat** | Botons i dreceres Ctrl+C/X/V/D per copiar, retallar, enganxar i duplicar la selecció. El porta-retalls persisteix al `localStorage`; les figures enganxades o duplicades queden seleccionades i desplaçades per distingir-les de les originals. |
| R13. Reordenar capes | **Acabat** | La llista de figures mostra les capes de davant a darrere i permet arrossegar-les (⠿) per canviar l'ordre, amb botons ▲/▼ addicionals. |
| R14. Miniatures de figures | **Acabat** | Cada entrada del llistat de figures mostra una miniatura generada en un canvas a partir de la forma, el color i les dimensions reals. |
| R15. Comptagotes i 10 colors recents | **Acabat** | Botó de comptagotes per agafar el color d'una figura o d'un píxel del canvas i paleta amb els 10 colors recents, desada al `localStorage`. |
| R16. Zoom i desplaçament del canvas | **Acabat** | Zoom amb roda i botons ➕/➖, restabliment 1:1 i eina «Moure» (o botó central del ratolí) per desplaçar el canvas. La transformació és només visual: les coordenades lògiques de les figures no canvien. |
| R17. Tornar a una versió de l'historial | **Acabat** | Clicar una versió l'obre a l'editor i el botó «Restaurar» crea una versió nova amb l'estat exacte d'aquell moment. |
| R18. Exportar i importar SVG/JSON | **Acabat** | Botons per exportar el dibuix a SVG i a JSON (nom, dimensions i figures) i per importar figures des d'un fitxer JSON. |
| R19. Dreceres i panell d'ajuda | **Acabat** | Dreceres Del/Retrocés, Ctrl+C/X/V/D, Ctrl+Z/Y, Ctrl+A i fletxes per moure la selecció. El panell d'ajuda s'obre amb `?` o amb el botó «Ajuda» i llista totes les dreceres. |
| R20. Ús des de tauleta o mòbil | **Acabat** | El canvas usa pointer events (ratolí, dit i llapis), de manera que es pot dibuixar, seleccionar i arrossegar figures amb el dit. Els controls de zoom, pan, capes, porta-retalls i exportació també són accessibles amb botons. |