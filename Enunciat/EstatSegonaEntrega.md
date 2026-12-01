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
| R11. Selecció múltiple | **Pendent** | Només es pot seleccionar una figura alhora; no hi ha Shift+clic ni selecció per rectangle. |
| R12. Copiar, retallar, enganxar i duplicar | **Pendent** | No s'han trobat accions ni dreceres per copiar, retallar, enganxar o duplicar figures. |
| R13. Reordenar capes | **Pendent** | La llista no permet arrossegar ni modificar l'ordre de les figures. |
| R14. Miniatures de figures | **Pendent** | El llistat lateral mostra els noms i metadades de les figures, però no miniatures visuals. |
| R15. Comptagotes i 10 colors recents | **Pendent** | Només hi ha un selector HTML de color i no hi ha comptagotes ni historial de 10 colors. |
| R16. Zoom i desplaçament del canvas | **Pendent** | El canvas s'adapta a l'espai disponible, però no té zoom ni pan independents de les coordenades lògiques. |
| R18. Exportar i importar SVG/JSON | **Pendent** | No hi ha controls ni funcionalitat per exportar a SVG o JSON ni importar JSON. |
| R19. Dreceres i panell d'ajuda | **Pendent** | Existeixen els botons Desfer/Refer i altres controls, però no les dreceres ni el panell d'ajuda amb `?`. |
| R20. Ús des de tauleta o mòbil | **Començat** | Hi ha ajustos responsive i càlcul de posició segons la mida del canvas, però els esdeveniments principals es basen principalment en ratolí. |

## Enunciat Servidor

| Requisit | Estat | Descripció |
| --- | --- | --- |
| Paperera i eliminació definitiva | **Acabat** | Els dibuixos es poden moure a la paperera, restaurar i eliminar definitivament. Totes les accions estan restringides al propietari i el moviment i l'eliminació definitiva demanen confirmació. |
| Compartir en mode lectura i escriptura | **Pendent** | No hi ha model, endpoints ni interfície per compartir dibuixos; l'accés a la resta és només una llista de només lectura. |
| Permisos de lectura/escriptura | **Pendent** | No hi ha una taula ni una lògica de permisos per dibuix compartit. |
| Només el propietari pot compartir | **Pendent** | La funcionalitat de compartir no existeix; sí que existeixen comprovacions perquè les operacions d'edició i eliminació siguin només del propietari. |
| Fer còpies sense historial | **Pendent** | No hi ha cap operació per copiar un dibuix compartit o d'un altre usuari sense copiar-ne les versions. |
| Dibuixos privats per defecte | **Pendent** | No hi ha camp de visibilitat ni permisos. El propietari pot editar i la resta només pot obrir els dibuixos en mode lectura. |

## Resum

- **Client**: 1 requisit començat i 8 pendents.
- **Servidor**: 1 requisit acabat i 5 pendents.

Els requisits de compartir i privacitat es mantenen com a pendents perquè el
codi actual encara no té cap model de permisos o visibilitat per dibuix.
