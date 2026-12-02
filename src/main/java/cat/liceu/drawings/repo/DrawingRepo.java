package cat.liceu.drawings.repo;

import cat.liceu.drawings.models.Drawing;
import java.util.List;

public interface DrawingRepo {
    // TODO: Afegir consultes per comprovar permisos, canviar la visibilitat, compartir/revocar
    // l'accés i copiar les dades de la versió actual.
    void save(Drawing drawing);
    Drawing findById(String id);
    List<Drawing> findByUsername(String username);
    List<Drawing> findAllExceptUsername(String username);
    List<Drawing> findTrashByUsername(String username);
    void moveToTrashByIdAndUsername(String id, String username);
    void restoreByIdAndUsername(String id, String username);
    void deletePermanentlyByIdAndUsername(String id, String username);
    int findMaxVersionByParentId(String parentId);
    List<Drawing> findVersionsByParentId(String parentId);
}