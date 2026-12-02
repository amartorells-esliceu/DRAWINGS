package cat.liceu.drawings.service;

import cat.liceu.drawings.models.Drawing;
import cat.liceu.drawings.models.GeometricFigure;
import cat.liceu.drawings.repo.DrawingRepo;
import cat.liceu.drawings.repo.FigureRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class DrawingService {

    // TODO: Centralitzar l'autorització del propietari i els permisos de lectura/escriptura
    // per a totes les versions (parent_id), incloent-hi la càrrega, l'historial, els canvis,
    // les operacions de paperera i la gestió de comparticions, reservada al propietari.

    // TODO: Afegir operacions per canviar la visibilitat i compartir/revocar l'accés, i copiar
    // el contingut actual accessible en un dibuix privat nou, amb un historial nou i l'usuari
    // actual com a propietari.

    @Autowired
    private DrawingRepo drawingRepo;

    @Autowired
    private FigureRepo figureRepo;

    @Transactional
    public Drawing saveDrawing(String id, String name, String username, List<GeometricFigure> figures,
                               int width, int height) {

        validateDrawingData(username, width, height);

        String validName = resolveDrawingName(name);

        List<GeometricFigure> safeFigures = resolveFigures(figures);

        if (id == null || id.isEmpty()) {
            return createDrawing(validName, username, safeFigures, width, height);
        }
        return updateDrawing(id, validName, username, safeFigures, width, height);
    }

    private void validateDrawingData(String username, int width, int height) {
        if (username == null) {
            throw new IllegalArgumentException("Cal iniciar sessió per desar un dibuix");
        }
        if (width < 1 || height < 1) {
            throw new IllegalArgumentException("Les dimensions del canvas han de ser positives");
        }
    }

    private String resolveDrawingName(String name) {
        if (name == null || name.isBlank()) {
            int randomNumber = (int) (Math.random() * 1000);
            return "Dibuix: " + randomNumber;
        }
        return name;
    }

    private List<GeometricFigure> resolveFigures(List<GeometricFigure> figures) {
        if (figures == null) {
            return List.of();
        }
        return figures;
    }

    private Drawing createDrawing(String name, String username, List<GeometricFigure> figures,
                                  int width, int height) {
        String newId = UUID.randomUUID().toString();
        return persistVersion(newId, newId, 1, name, username, figures, width, height);
    }

    private Drawing updateDrawing(String id, String name, String username, List<GeometricFigure> figures,
                                  int width, int height) {

        Drawing existing = getOwnedDrawing(id, username, "No es pot editar aquest dibuix");

        String parentId = existing.getParentId();
        int nextVersion = drawingRepo.findMaxVersionByParentId(parentId) + 1;
        String newVersionId = UUID.randomUUID().toString();

        return persistVersion(newVersionId, parentId, nextVersion, name, username, figures, width, height);
    }

    private Drawing persistVersion(String id, String parentId, int versionNumber, String name,
                                   String username, List<GeometricFigure> figures, int width, int height) {

        Drawing drawing = new Drawing(id, name, username, figures, width, height);
        drawing.setParentId(parentId);
        drawing.setVersionNumber(versionNumber);

        drawingRepo.save(drawing);
        figureRepo.saveAll(id, figures);
        return drawing;
    }

    public List<Drawing> getMyDrawings(String username) {
        return loadFigures(drawingRepo.findByUsername(username));
    }

    public List<Drawing> getOthersDrawings(String username) {
        return loadFigures(drawingRepo.findAllExceptUsername(username));
    }

    public Drawing getDrawingById(String id) {
        return loadFigures(drawingRepo.findById(id));
    }

    @Transactional
    public void deleteDrawing(String id, String username) {
        getOwnedDrawing(id, username, "No es pot eliminar aquest dibuix");
        drawingRepo.moveToTrashByIdAndUsername(id, username);
    }

    public List<Drawing> getTrashDrawings(String username) {
        return loadFigures(drawingRepo.findTrashByUsername(username));
    }

    @Transactional
    public void restoreDrawing(String id, String username) {
        getTrashedOwnedDrawing(id, username, "No es pot restaurar aquest dibuix");
        drawingRepo.restoreByIdAndUsername(id, username);
    }

    @Transactional
    public void deletePermanently(String id, String username) {
        getTrashedOwnedDrawing(id, username, "No es pot eliminar definitivament aquest dibuix");
        drawingRepo.deletePermanentlyByIdAndUsername(id, username);
    }

    private Drawing getOwnedDrawing(String id, String username, String errorMessage) {
        if (id == null || username == null) {
            throw new IllegalArgumentException(errorMessage);
        }

        Drawing existing = drawingRepo.findById(id);
        if (existing == null || !username.equals(existing.getOwnerUsername())) {
            throw new IllegalArgumentException(errorMessage);
        }

        return existing;
    }

    private Drawing getTrashedOwnedDrawing(String id, String username, String errorMessage) {
        Drawing existing = getOwnedDrawing(id, username, errorMessage);
        if (!existing.isInTrash()) {
            throw new IllegalArgumentException(errorMessage);
        }
        return existing;
    }

    private Drawing loadFigures(Drawing drawing) {
        if (drawing != null) {
            drawing.setFigures(figureRepo.findByDrawingId(drawing.getId()));
        }
        return drawing;
    }

    private List<Drawing> loadFigures(List<Drawing> drawings) {
        for (Drawing drawing : drawings) {
            loadFigures(drawing);
        }
        return drawings;
    }

    public List<Drawing> getVersionHistory(String drawingId) {
        Drawing drawing = drawingRepo.findById(drawingId);
        if (drawing == null) {
            return List.of();
        }
        return loadFigures(drawingRepo.findVersionsByParentId(drawing.getParentId()));
    }
}