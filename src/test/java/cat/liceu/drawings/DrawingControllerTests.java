package cat.liceu.drawings;

import cat.liceu.drawings.dto.DrawingShareDTO;
import cat.liceu.drawings.controllers.DrawingController;
import cat.liceu.drawings.models.Drawing;
import cat.liceu.drawings.models.User;
import cat.liceu.drawings.repo.UserRepo;
import cat.liceu.drawings.service.DrawingService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.ui.ExtendedModelMap;
import org.springframework.web.servlet.mvc.support.RedirectAttributesModelMap;

import java.lang.reflect.Field;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;

class DrawingControllerTests {

    private DrawingController controller;
    private RecordingDrawingService drawingService;
    private RedirectAttributesModelMap redirectAttributes;
    private MockHttpSession session;

    @BeforeEach
    void setUp() throws ReflectiveOperationException {
        controller = new DrawingController();
        drawingService = new RecordingDrawingService();
        redirectAttributes = new RedirectAttributesModelMap();
        session = new MockHttpSession();

        inject("drawingService", drawingService);
        inject("userRepo", new ExistingUserRepo());
    }

    @Test
    void visibilityEndpointUsesUsernameFromSession() {
        session.setAttribute("username", "alice");

        String result = controller.changeVisibility("drawing-id", "true", session, redirectAttributes);

        assertEquals("redirect:/drawings/history", result);
        assertEquals("alice", drawingService.actorUsername);
        assertEquals("drawing-id", drawingService.drawingId);
        assertEquals(Boolean.TRUE, drawingService.publicVisibility);
    }

    @Test
    void shareEndpointValidatesTargetAndUsesSessionOwner() {
        session.setAttribute("username", "alice");

        String result = controller.shareDrawing("drawing-id", "bob", "READ", session, redirectAttributes);

        assertEquals("redirect:/drawings/history", result);
        assertEquals("alice", drawingService.actorUsername);
        assertEquals("bob", drawingService.targetUsername);
        assertEquals("READ", drawingService.permission);
    }

    @Test
    void shareEndpointReportsUnknownTargetWithoutCallingService() {
        session.setAttribute("username", "alice");

        controller.shareDrawing("drawing-id", "unknown", "READ", session, redirectAttributes);

        assertEquals("Aquest usuari no existeix.", redirectAttributes.getFlashAttributes().get("error"));
        assertFalse(drawingService.shareCalled);
    }

    @Test
    void unauthenticatedCopyRedirectsToLogin() {
        String result = controller.copyDrawing("drawing-id", session, redirectAttributes);

        assertEquals("redirect:/login", result);
        assertFalse(drawingService.copyCalled);
    }

    @Test
    void historyIncludesUsersWhoHaveAccessToMyDrawings() {
        session.setAttribute("username", "alice");
        ExtendedModelMap model = new ExtendedModelMap();

        String result = controller.history(session, model);

        assertEquals("history", result);
        assertEquals("alice", drawingService.sharesOwnerUsername);
        Map<?, ?> sharesByDrawing = (Map<?, ?>) model.getAttribute("sharedUsersByDrawing");
        List<?> shares = (List<?>) sharesByDrawing.get("drawing-id");
        DrawingShareDTO share = (DrawingShareDTO) shares.getFirst();
        assertEquals("bob", share.getUsername());
        assertEquals("READ", share.getPermission());
    }

    private void inject(String fieldName, Object dependency) throws ReflectiveOperationException {
        Field field = DrawingController.class.getDeclaredField(fieldName);
        field.setAccessible(true);
        field.set(controller, dependency);
    }

    private static class ExistingUserRepo implements UserRepo {
        @Override
        public User findByUsername(String username) {
            return "bob".equals(username) ? new User("Bob", "bob", "password") : null;
        }

        @Override
        public void save(User user) {
        }
    }

    private static class RecordingDrawingService extends DrawingService {
        private String actorUsername;
        private String drawingId;
        private String targetUsername;
        private String permission;
        private Boolean publicVisibility;
        private boolean shareCalled;
        private boolean copyCalled;
        private String sharesOwnerUsername;

        @Override
        public List<Drawing> getMyDrawings(String username) {
            Drawing drawing = new Drawing();
            drawing.setId("drawing-id");
            drawing.setParentId("drawing-id");
            return List.of(drawing);
        }

        @Override
        public List<Drawing> getOthersDrawings(String username) {
            return List.of();
        }

        @Override
        public Map<String, List<DrawingShareDTO>> getSharedUsersByOwner(String ownerUsername) {
            sharesOwnerUsername = ownerUsername;
            return Map.of("drawing-id", List.of(new DrawingShareDTO("drawing-id", "bob", "READ")));
        }

        @Override
        public void setVisibility(String id, String username, boolean isPublic) {
            drawingId = id;
            actorUsername = username;
            publicVisibility = isPublic;
        }

        @Override
        public void shareDrawing(String id, String ownerUsername, String username, String permission) {
            drawingId = id;
            actorUsername = ownerUsername;
            targetUsername = username;
            this.permission = permission;
            shareCalled = true;
        }

        @Override
        public Drawing copyDrawing(String id, String username) {
            copyCalled = true;
            return new Drawing();
        }
    }
}