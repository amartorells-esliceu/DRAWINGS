package cat.liceu.drawings;

import cat.liceu.drawings.models.Drawing;
import cat.liceu.drawings.service.DrawingService;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class DrawingsTests {
    @Test
    void drawingIsNotInTrashByDefault() {
        assertFalse(new Drawing().isInTrash());
    }

    @Test
    void drawingCanBeRestoredFromTrash() {
        Drawing drawing = new Drawing();
        drawing.setInTrash(true);

        assertTrue(drawing.isInTrash());

        drawing.setInTrash(false);
        assertFalse(drawing.isInTrash());
    }

    @Test
    void savingRejectsMissingUserAndInvalidCanvasSize() {
        DrawingService service = new DrawingService();

        assertThrows(IllegalArgumentException.class,
                () -> service.saveDrawing(null, "Test", null, List.of(), 800, 500));
        assertThrows(IllegalArgumentException.class,
                () -> service.saveDrawing(null, "Test", "user", List.of(), 0, 500));
    }
}
