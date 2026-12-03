package cat.liceu.drawings.service;

import cat.liceu.drawings.dto.DrawingShareDTO;
import cat.liceu.drawings.models.Drawing;
import cat.liceu.drawings.models.GeometricFigure;
import cat.liceu.drawings.repo.DrawingRepo;
import cat.liceu.drawings.repo.DrawingShareRepo;
import cat.liceu.drawings.repo.FigureRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class DrawingService {

    @Autowired
    private DrawingRepo drawingRepo;

    @Autowired
    private DrawingShareRepo drawingShareRepo;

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
        return persistVersion(newId, newId, 1, name, username, figures, width, height, false);
    }

    private Drawing updateDrawing(String id, String name, String username, List<GeometricFigure> figures,
                                  int width, int height) {

        Drawing existing = getWritableDrawing(id, username, "No es pot editar aquest dibuix");

        String parentId = existing.getParentId();
        int nextVersion = drawingRepo.findMaxVersionByParentId(parentId) + 1;
        String newVersionId = UUID.randomUUID().toString();

        return persistVersion(newVersionId, parentId, nextVersion, name, existing.getOwnerUsername(),
                figures, width, height, existing.isPublic());
    }

    private Drawing persistVersion(String id, String parentId, int versionNumber, String name,
                                   String username, List<GeometricFigure> figures, int width, int height,
                                   boolean isPublic) {

        Drawing drawing = new Drawing(id, name, username, figures, width, height);
        drawing.setParentId(parentId);
        drawing.setVersionNumber(versionNumber);
        drawing.setPublic(isPublic);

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

    public Map<String, List<DrawingShareDTO>> getSharedUsersByOwner(String ownerUsername) {
        return drawingShareRepo.findSharesByOwnerUsername(ownerUsername).stream()
                .collect(Collectors.groupingBy(DrawingShareDTO::getParentId));
    }

    public Drawing getDrawingById(String id, String username) {
        if (!drawingShareRepo.canRead(id, username)) {
            return null;
        }
        return loadFigures(drawingRepo.findById(id));
    }

    public boolean canEdit(String id, String username) {
        return drawingShareRepo.canWrite(id, username);
    }

    @Transactional
    public void deleteDrawing(String id, String username) {
        Drawing drawing = getWritableDrawing(id, username, "No es pot eliminar aquest dibuix");
        drawingRepo.moveToTrashByIdAndUsername(id, drawing.getOwnerUsername());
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

    @Transactional
    public void setVisibility(String id, String username, boolean isPublic) {
        getActiveOwnedDrawing(id, username, "Només el propietari pot canviar la visibilitat");
        drawingRepo.setVisibility(id, username, isPublic);
    }

    @Transactional
    public void shareDrawing(String id, String ownerUsername, String username, String permission) {
        getActiveOwnedDrawing(id, ownerUsername, "Només el propietari pot compartir aquest dibuix");
        validateShareTarget(ownerUsername, username);

        String normalizedPermission = permission == null ? "" : permission.trim().toUpperCase(Locale.ROOT);
        if (!"READ".equals(normalizedPermission) && !"WRITE".equals(normalizedPermission)) {
            throw new IllegalArgumentException("El permís ha de ser READ o WRITE");
        }
        drawingShareRepo.shareWithUser(id, ownerUsername, username, normalizedPermission);
    }

    @Transactional
    public void revokeShare(String id, String ownerUsername, String username) {
        getActiveOwnedDrawing(id, ownerUsername, "Només el propietari pot revocar l'accés");
        validateShareTarget(ownerUsername, username);
        drawingShareRepo.revokeShare(id, ownerUsername, username);
    }

    @Transactional
    public Drawing copyDrawing(String id, String username) {
        if (username == null || username.isBlank() || !drawingShareRepo.canRead(id, username)) {
            throw new IllegalArgumentException("No es pot copiar aquest dibuix");
        }

        Drawing source = drawingRepo.findById(id);
        if (source == null) {
            throw new IllegalArgumentException("No es pot copiar aquest dibuix");
        }

        String copyId = UUID.randomUUID().toString();
        String copyName = "Copia de \"" + source.getName() + "\"";
        if (drawingRepo.copyDrawing(id, copyId, username, copyName) == 0) {
            throw new IllegalArgumentException("No es pot copiar aquest dibuix");
        }
        figureRepo.copyFiguresFromDrawing(id, copyId);
        return loadFigures(drawingRepo.findById(copyId));
    }

    private void validateShareTarget(String ownerUsername, String username) {
        if (username == null || username.isBlank() || username.equals(ownerUsername)) {
            throw new IllegalArgumentException("Indica un altre usuari per compartir el dibuix");
        }
    }

    private Drawing getActiveOwnedDrawing(String id, String username, String errorMessage) {
        Drawing drawing = getOwnedDrawing(id, username, errorMessage);
        if (drawing.isInTrash()) {
            throw new IllegalArgumentException(errorMessage);
        }
        return drawing;
    }

    private Drawing getWritableDrawing(String id, String username, String errorMessage) {
        if (id == null || username == null || username.isBlank() || !drawingShareRepo.canWrite(id, username)) {
            throw new IllegalArgumentException(errorMessage);
        }

        Drawing drawing = drawingRepo.findById(id);
        if (drawing == null) {
            throw new IllegalArgumentException(errorMessage);
        }
        return drawing;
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

    public List<Drawing> getVersionHistory(String drawingId, String username) {
        if (!drawingShareRepo.canRead(drawingId, username)) {
            return List.of();
        }
        Drawing drawing = drawingRepo.findById(drawingId);
        if (drawing == null) {
            return List.of();
        }
        return loadFigures(drawingRepo.findVersionsByParentId(drawing.getParentId()));
    }
}