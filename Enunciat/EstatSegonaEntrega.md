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
| R11. Selecció múltiple | **Acabat** | Shift+clic per afegir o treure figures de la selecció i rectangle de selecció amb l'eina «Seleccionar». Les figures seleccionades es poden moure, esborrar o canviar de color alhora. |
| R12. Copiar, retallar, enganxar i duplicar | **Acabat** | Accions i botons per copiar, retallar, enganxar i duplicar la selecció. El porta-retalls es conserva al `localStorage`. |
| R13. Reordenar capes | **Acabat** | La llista de figures mostra les capes de davant a darrere i permet arrossegar-les (⠿) per canviar l'ordre, amb botons ▲/▼ addicionals. |
| R14. Miniatures de figures | **Acabat** | Cada entrada del llistat de figures mostra una miniatura generada en un canvas a partir de la forma, el color i les dimensions reals. |
| R15. Comptagotes i 10 colors recents | **Pendent** | Només hi ha un selector HTML de color i no hi ha comptagotes ni historial de 10 colors. |
| R16. Zoom i desplaçament del canvas | **Pendent** | El canvas s'adapta a l'espai disponible, però no té zoom ni pan independents de les coordenades lògiques. |
| R18. Exportar i importar SVG/JSON | **Pendent** | No hi ha controls ni funcionalitat per exportar a SVG o JSON ni importar JSON. |
| R19. Dreceres i panell d'ajuda | **Pendent** | Existeixen els botons Desfer/Refer i altres controls, però no les dreceres ni el panell d'ajuda amb `?`. |
| R20. Ús des de tauleta o mòbil | **Començat** | Hi ha ajustos responsive i càlcul de posició segons la mida del canvas, però els esdeveniments principals es basen principalment en ratolí. |