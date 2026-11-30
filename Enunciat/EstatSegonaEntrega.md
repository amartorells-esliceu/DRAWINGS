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
| R10. Historial dels canvis | **Acabat** | El servidor guarda versions i l'editor rep la llista `versions` amb el número i la data de cada versió. |
| R11. Selecció múltiple | **Pendent** | Actualment només es pot seleccionar una figura alhora; no hi ha Shift+clic ni rectangle de selecció. |
| R12. Copiar, retallar, enganxar i duplicar | **Pendent** | No hi ha accions ni dreceres implementades per copiar, retallar, enganxar o duplicar figures. |
| R13. Reordenar capes | **Pendent** | La llista de figures no permet arrossegar ni canviar l'ordre de les figures. |
| R14. Miniatures de figures | **Pendent** | El llistat mostra camps de text amb els noms, però no miniatures visuals. |
| R15. Comptagotes i 10 colors recents | **Pendent** | Només hi ha un selector HTML de color; no hi ha comptagotes ni paleta d'historial de colors. |
| R16. Zoom i desplaçament del canvas | **Pendent** | El canvas s'adapta visualment a l'espai disponible, però no hi ha zoom ni pan independents de les coordenades lògiques. |
| R17. Recuperar una versió des de l'historial | **Acabat** | Cada versió és un enllaç a `/drawings/editor?id=...`; la ruta existent carrega aquella versió i les seves figures. |
| R18. Exportar i importar SVG/JSON | **Pendent** | No hi ha controls ni funcionalitat per exportar a SVG, exportar a JSON o importar JSON. |
| R19. Dreceres i panell d'ajuda | **Pendent** | Existeixen els botons Desfer/Refer, però no les dreceres sol·licitades ni el panell d'ajuda amb `?`. |
| R20. Ús des de tauleta o mòbil | **Començat** | Hi ha ajustos responsive al CSS i el canvas calcula la posició segons la seva mida, però els esdeveniments principals només són de ratolí (`mousedown`, `mousemove`, `mouseup`). |

## Enunciat Servidor

| Requisit | Estat | Descripció |
| --- | --- | --- |
| Desar automàticament en afegir o eliminar objectes | **Acabat** | `editor.js` desa després d'afegir o eliminar figures i també després d'acabar una edició. |
| Guardar la versió anterior en cada desament | **Acabat** | `DrawingService` crea una nova fila amb el mateix `parent_id` i un `version_number` incrementat. |
| Consultar les versions amb timestamp | **Acabat** | Les versions es consulten per `parent_id`, s'ordenen per número i es mostra la data d'actualització a l'editor. |
| Recuperar qualsevol versió anterior | **Acabat** | Els enllaços de l'historial obren directament qualsevol versió i carreguen les seves figures. |
| Esborrar totes les versions quan s'esborra una imatge | **Acabat** | L'eliminació resol el `parent_id` i elimina tota la família del mateix usuari dins una transacció. |
| Paperera i eliminació definitiva | **Pendent** | L'eliminació actual és definitiva; no existeix paperera ni una segona acció per confirmar l'eliminació definitiva. |
| Persistència amb MySQL | **Acabat** | L'esquema i les dades són MySQL i la configuració utilitza el connector MySQL. |
| Compartir en mode lectura i escriptura | **Pendent** | No hi ha model, endpoints ni interfície per compartir dibuixos. |
| Permisos de lectura/escriptura | **Pendent** | No hi ha una taula ni una lògica de permisos per dibuix compartit. |
| Només el propietari pot compartir | **Pendent** | La funcionalitat de compartir encara no existeix i, per tant, tampoc la validació del propietari. |
| Fer còpies sense historial | **Pendent** | No hi ha cap operació per copiar un dibuix compartit o d'un altre usuari sense copiar-ne les versions. |
| Dibuixos privats per defecte | **Pendent** | No hi ha camp de visibilitat ni permisos; actualment el llistat d'altres dibuixos no aplica un model de privacitat. |
| Ús de Spring Web | **Acabat** | L'aplicació utilitza controladors Spring MVC i dependències de Spring Boot Web. |
| Persistència amb `JdbcTemplate` | **Acabat** | Els repositoris (`DrawingRepoImpl`, `FigureRepoImpl` i `UserRepoImpl`) utilitzen `JdbcTemplate`. |
| Lliurament i documentació de l'arquitectura | **Pendent** | En el projecte no s'ha localitzat encara el document PDF de funcionament i arquitectura requerit per al lliurament. |
| Ús de `HttpSession` | **Acabat** | Els controladors recuperen l'usuari de la sessió i restringeixen les operacions d'edició i eliminació a usuaris autenticats. |

## Resum

- **Client**: 2 requisits acabats, 1 començat i 8 pendents.
- **Servidor**: 9 requisits acabats i 7 pendents.

El recompte considera com a requisit acabat la recuperació de versions perquè ja
es pot obrir qualsevol versió des de l'editor. Els requisits de compartir i
privacitat es mantenen com a pendents perquè el codi actual encara no té cap
model de permisos o visibilitat per dibuix.
