package cat.liceu.drawings.controllers;

import cat.liceu.drawings.dto.DrawingDTO;
import cat.liceu.drawings.models.Drawing;
import cat.liceu.drawings.repo.UserRepo;
import cat.liceu.drawings.service.DrawingService;
import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;


@Controller
@RequestMapping("/drawings")
public class DrawingController {

    @Autowired
    private DrawingService drawingService;

    @Autowired
    private UserRepo userRepo;

    private String getUsername(HttpSession session) {
        return (String) session.getAttribute("username");
    }

    @GetMapping("/editor")
    public String editor(@RequestParam(required = false) String id, HttpSession session, Model model) {

        String username = getUsername(session);

        if (username == null){
            return "redirect:/login";
        }

        model.addAttribute("username", username);
        model.addAttribute("canEdit", true);

        if (id != null){
            Drawing drawing = drawingService.getDrawingById(id, username);
            if (drawing == null){
                return "redirect:/drawings/history";
            }

            model.addAttribute("drawing", drawing);
            model.addAttribute("versions", drawingService.getVersionHistory(id, username));
            model.addAttribute("canEdit", drawingService.canEdit(id, username));
        }

        return "editor";
    }

    @GetMapping("/bin")
    public String bin(HttpSession session, Model model) {

        String username = getUsername(session);

        if (username == null) {
            return "redirect:/login";
        }

        model.addAttribute("username", username);
        model.addAttribute("trashDrawings", drawingService.getTrashDrawings(username));
        return "bin";
    }

    @PostMapping("/save")
    @ResponseBody
    public Drawing saveDrawing(@RequestBody DrawingDTO request, HttpSession session) {

        String username = getUsername(session);

        if (username == null) return null;

        return drawingService.saveDrawing(request.getId(), request.getName(), getUsername(session),
                request.getFigures(), request.getWidth(), request.getHeight());
    }

    @GetMapping("/history")
    public String history(HttpSession session, Model model) {

        String username = getUsername(session);

        if (username == null){
            return "redirect:/login";
        }

        model.addAttribute("username", username);
        model.addAttribute("myDrawings", drawingService.getMyDrawings(username));
        model.addAttribute("sharedUsersByDrawing", drawingService.getSharedUsersByOwner(username));
        model.addAttribute("othersDrawings", drawingService.getOthersDrawings(username));

        return "history";
    }

    @PostMapping("/visibility")
    public String changeVisibility(@RequestParam(required = false) String id,
                                   @RequestParam(required = false) String isPublic,
                                   HttpSession session, RedirectAttributes redirectAttributes) {
        String username = getUsername(session);
        if (username == null) {
            return "redirect:/login";
        }

        if (!"true".equalsIgnoreCase(isPublic) && !"false".equalsIgnoreCase(isPublic)) {
            return redirectWithError(redirectAttributes, "La visibilitat indicada no és vàlida.");
        }

        try {
            drawingService.setVisibility(id, username, Boolean.parseBoolean(isPublic));
            redirectAttributes.addFlashAttribute("message", "La visibilitat del dibuix s'ha actualitzat.");
        } catch (IllegalArgumentException exception) {
            return redirectWithError(redirectAttributes, exception.getMessage());
        }

        return "redirect:/drawings/history";
    }

    @PostMapping("/share")
    public String shareDrawing(@RequestParam(required = false) String id,
                               @RequestParam(required = false) String username,
                               @RequestParam(required = false) String permission,
                               HttpSession session, RedirectAttributes redirectAttributes) {
        String ownerUsername = getUsername(session);
        if (ownerUsername == null) {
            return "redirect:/login";
        }

        try {
            if (username == null || username.isBlank()) {
                throw new IllegalArgumentException("Indica l'usuari amb qui vols compartir el dibuix.");
            }
            if (userRepo.findByUsername(username) == null) {
                throw new IllegalArgumentException("Aquest usuari no existeix.");
            }

            drawingService.shareDrawing(id, ownerUsername, username, permission);
            redirectAttributes.addFlashAttribute("message", "S'ha actualitzat l'accés al dibuix.");
        } catch (IllegalArgumentException exception) {
            return redirectWithError(redirectAttributes, exception.getMessage());
        } catch (DataIntegrityViolationException exception) {
            return redirectWithError(redirectAttributes, "No s'ha pogut compartir el dibuix amb aquest usuari.");
        }

        return "redirect:/drawings/history";
    }

    @PostMapping("/revoke-share")
    public String revokeShare(@RequestParam(required = false) String id,
                              @RequestParam(required = false) String username,
                              HttpSession session, RedirectAttributes redirectAttributes) {
        String ownerUsername = getUsername(session);
        if (ownerUsername == null) {
            return "redirect:/login";
        }

        try {
            drawingService.revokeShare(id, ownerUsername, username);
            redirectAttributes.addFlashAttribute("message", "S'ha revocat l'accés al dibuix.");
        } catch (IllegalArgumentException exception) {
            return redirectWithError(redirectAttributes, exception.getMessage());
        }

        return "redirect:/drawings/history";
    }

    @PostMapping("/copy")
    public String copyDrawing(@RequestParam(required = false) String id,
                              HttpSession session, RedirectAttributes redirectAttributes) {
        String username = getUsername(session);
        if (username == null) {
            return "redirect:/login";
        }

        try {
            drawingService.copyDrawing(id, username);
            redirectAttributes.addFlashAttribute("message", "S'ha creat una còpia del dibuix.");
        } catch (IllegalArgumentException exception) {
            return redirectWithError(redirectAttributes, exception.getMessage());
        }

        return "redirect:/drawings/history";
    }

    private String redirectWithError(RedirectAttributes redirectAttributes, String message) {
        redirectAttributes.addFlashAttribute("error", message);
        return "redirect:/drawings/history";
    }

    @PostMapping("/delete")
    public String deleteDrawing(@RequestParam String id, HttpSession session) {

        String username = getUsername(session);

        if (username == null) {
            return "redirect:/login";
        }

        drawingService.deleteDrawing(id, username);

        return "redirect:/drawings/history";
    }

    @PostMapping("/restore")
    public String restoreDrawing(@RequestParam String id, HttpSession session) {

        String username = getUsername(session);

        if (username == null) {
            return "redirect:/login";
        }

        drawingService.restoreDrawing(id, username);

        return "redirect:/drawings/bin";
    }

    @PostMapping("/delete-permanently")
    public String deletePermanently(@RequestParam String id, HttpSession session) {

        String username = getUsername(session);

        if (username == null) {
            return "redirect:/login";
        }

        drawingService.deletePermanently(id, username);

        return "redirect:/drawings/bin";
    }
}
