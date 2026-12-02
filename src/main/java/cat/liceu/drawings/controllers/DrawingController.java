package cat.liceu.drawings.controllers;

import cat.liceu.drawings.dto.DrawingDTO;
import cat.liceu.drawings.models.Drawing;
import cat.liceu.drawings.service.DrawingService;
import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;


@Controller
@RequestMapping("/drawings")
public class DrawingController {

    // TODO: Afegir endpoints autenticats per gestionar la visibilitat, compartir/revocar
    // l'accés i copiar dibuixos; obtenir canEdit dels permisos del servei i retornar errors
    // adequats quan les dades no siguin vàlides o no es tingui accés.

    @Autowired
    private DrawingService drawingService;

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
            Drawing drawing = drawingService.getDrawingById(id);
            if (drawing == null){
                return "redirect:/drawings/history";
            }

            model.addAttribute("drawing", drawing);
            model.addAttribute("versions", drawingService.getVersionHistory(id));
            model.addAttribute("canEdit", username.equals(drawing.getOwnerUsername()));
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
        model.addAttribute("othersDrawings", drawingService.getOthersDrawings(username));

        return "history";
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
