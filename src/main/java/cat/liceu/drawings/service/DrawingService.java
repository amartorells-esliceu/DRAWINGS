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

    @Autowired
    private DrawingRepo drawingRepo;

    @Autowired
    private FigureRepo figureRepo;

    @Transactional
    public Drawing saveDrawing(String id, String name, String username, List<GeometricFigure> figures,
                               int width, int height) {

        validateDrawingData(username, width, height);

        String validName = resolveDrawingName(name);

        List<GeometricFigure> safeFigures = figures;
        if (safeFigures == null) {
            safeFigures = List.of();
        }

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

    private Drawing createDrawing(String name, String username, List<GeometricFigure> figures,
                                  int width, int height) {
        String newId = UUID.randomUUID().toString();
        return persistVersion(newId, newId, 1, name, username, figures, width, height);
    }

    private Drawing updateDrawing(String id, String name, String username, List<GeometricFigure> figures,
                                  int width, int height) {

        Drawing existing = drawingRepo.findById(id);

        if (existing == null || !username.equals(existing.getOwnerUsername())) {
            throw new IllegalArgumentException("No es pot editar aquest dibuix");
        }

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
        Drawing drawing = drawingRepo.findById(id);
        if (drawing != null && username.equals(drawing.getOwnerUsername())) {
            drawingRepo.deleteByIdAndUsername(id, username);
        }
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
