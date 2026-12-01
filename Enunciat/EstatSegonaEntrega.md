# Estat de la segona entrega

Aquest document resumeix els requisits dels enunciats següents i el seu estat
en el projecte actual:

- `EnunciatDeLaPractica-SegonaEntrega-Client.pdf`
- `EnunciatDeLaPractica-SegonaEntrega-Servidor.pdf`

## Criteri d'estat

- **Acabat**: el requisit està implementat i es pot identificar en el codi.
- **Començat**: hi ha una part funcional implementada, però falta completar el
  requisit.
- **Pendent**: no s'ha trobat una implementació funcional del requisit.

## Enunciat Client

| Requisit | Estat | Descripció |
| --- | --- | --- |
| R11. Selecció múltiple | **Pendent** | Actualment només es pot seleccionar una figura alhora; no hi ha Shift+clic ni rectangle de selecció. |
| R12. Copiar, retallar, enganxar i duplicar | **Pendent** | No hi ha accions ni dreceres implementades per copiar, retallar, enganxar o duplicar figures. |
| R13. Reordenar capes | **Pendent** | La llista de figures no permet arrossegar ni canviar l'ordre de les figures. |
| R14. Miniatures de figures | **Pendent** | El llistat mostra camps de text amb els noms, però no miniatures visuals. |
| R15. Comptagotes i 10 colors recents | **Pendent** | Només hi ha un selector HTML de color; no hi ha comptagotes ni paleta d'historial de colors. |
| R16. Zoom i desplaçament del canvas | **Pendent** | El canvas s'adapta visualment a l'espai disponible, però no hi ha zoom ni pan independents de les coordenades lògiques. |
| R18. Exportar i importar SVG/JSON | **Pendent** | No hi ha controls ni funcionalitat per exportar a SVG, exportar a JSON o importar JSON. |
| R19. Dreceres i panell d'ajuda | **Pendent** | Existeixen els botons Desfer/Refer, però no les dreceres sol·licitades ni el panell d'ajuda amb `?`. |
| R20. Ús des de tauleta o mòbil | **Començat** | Hi ha ajustos responsive al CSS i el canvas calcula la posició segons la seva mida, però els esdeveniments principals només són de ratolí (`mousedown`, `mousemove`, `mouseup`). |

## Enunciat Servidor

| Requisit | Estat | Descripció |
| --- | --- | --- |
| Paperera i eliminació definitiva | **Pendent** | L'eliminació actual és definitiva; no existeix paperera ni una segona acció per confirmar l'eliminació definitiva. |
| Compartir en mode lectura i escriptura | **Pendent** | No hi ha model, endpoints ni interfície per compartir dibuixos. |
| Permisos de lectura/escriptura | **Pendent** | No hi ha una taula ni una lògica de permisos per dibuix compartit. |
| Només el propietari pot compartir | **Pendent** | La funcionalitat de compartir encara no existeix i, per tant, tampoc la validació del propietari. |
| Fer còpies sense historial | **Pendent** | No hi ha cap operació per copiar un dibuix compartit o d'un altre usuari sense copiar-ne les versions. |
| Dibuixos privats per defecte | **Pendent** | No hi ha camp de visibilitat ni permisos; actualment el llistat d'altres dibuixos no aplica un model de privacitat. |

## Resum

- **Client**: 1 requisit començat i 8 pendents.
- **Servidor**: 6 requisits pendents.

Els requisits de compartir i privacitat es mantenen com a pendents perquè el
codi actual encara no té cap model de permisos o visibilitat per dibuix.
