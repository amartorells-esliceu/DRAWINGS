package cat.liceu.drawings.repo;

import cat.liceu.drawings.models.Drawing;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;

@Repository
public class DrawingRepoImpl implements DrawingRepo {

    private final JdbcTemplate jdbcTemplate;

    public DrawingRepoImpl(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void save(Drawing drawing) {
        Drawing existent = findById(drawing.getId());

        if (existent != null) {
            jdbcTemplate.update(
                    """
                    UPDATE drawings
                    SET parent_id = ?, version_number = ?, name = ?, owner_username = ?,
                        canvas_width = ?, canvas_height = ?, is_public = ?,
                        updated_at = CURRENT_TIMESTAMP
                    WHERE id = ?
                    """,
                    drawing.getParentId(), drawing.getVersionNumber(), drawing.getName(), drawing.getOwnerUsername(),
                    drawing.getWidth(), drawing.getHeight(), drawing.isPublic(), drawing.getId());
        } else {
            jdbcTemplate.update(
                    """
                    INSERT INTO drawings (
                        id, parent_id, version_number, name, owner_username,
                        canvas_width, canvas_height, is_public
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    drawing.getId(), drawing.getParentId(), drawing.getVersionNumber(), drawing.getName(),
                    drawing.getOwnerUsername(), drawing.getWidth(), drawing.getHeight(), drawing.isPublic());
        }
    }

    @Override
    public Drawing findById(String id) {
        if (id == null) return null;
        try {
            return jdbcTemplate.queryForObject(
                    "SELECT * FROM drawings WHERE id = ?",
                    (rs, rowNum) -> mapDrawing(rs),
                    id
            );
        } catch (EmptyResultDataAccessException exception) {
            return null;
        }
    }

    @Override
    public int setVisibility(String id, String ownerUsername, boolean isPublic) {
        if (id == null || ownerUsername == null) return 0;
        return jdbcTemplate.update(
                """
                UPDATE drawings
                SET is_public = ?
                WHERE owner_username = ?
                  AND parent_id = (
                      SELECT parent_id
                      FROM (
                          SELECT parent_id
                          FROM drawings
                          WHERE id = ? AND owner_username = ?
                      ) AS owned_drawing
                  )
                """,
                isPublic, ownerUsername, id, ownerUsername
        );
    }

    @Override
    public int copyCurrentVersion(String id, String newId, String newOwnerUsername) {
        if (id == null || newId == null || newOwnerUsername == null) return 0;
        return jdbcTemplate.update(
                """
                INSERT INTO drawings (
                    id, parent_id, version_number, name, owner_username,
                    canvas_width, canvas_height, is_public
                )
                SELECT ?, ?, 1, latest.name, ?, latest.canvas_width, latest.canvas_height, FALSE
                FROM drawings latest
                WHERE latest.parent_id = (
                    SELECT parent_id FROM drawings WHERE id = ?
                )
                  AND latest.in_trash = FALSE
                  AND latest.version_number = (
                      SELECT MAX(current_version.version_number)
                      FROM drawings current_version
                      WHERE current_version.parent_id = latest.parent_id
                        AND current_version.in_trash = FALSE
                  )
                """,
                newId, newId, newOwnerUsername, id
        );
    }

    @Override
    public List<Drawing> findByUsername(String username) {
        if (username == null) return List.of();
        return jdbcTemplate.query(
                """
                SELECT d.*
                FROM drawings d
                WHERE d.owner_username = ?
                  AND d.in_trash = FALSE
                  AND d.version_number = (
                      SELECT MAX(version_number)
                      FROM drawings
                      WHERE parent_id = d.parent_id
                  )
                ORDER BY d.updated_at DESC
                """,
                (rs, rowNum) -> mapDrawing(rs), username
        );
    }

    @Override
    public List<Drawing> findAllExceptUsername(String username) {
        if (username == null) return List.of();
        return jdbcTemplate.query(
                """
                SELECT d.*
                FROM drawings d
                WHERE d.owner_username <> ?
                  AND (d.is_public = TRUE OR EXISTS (
                      SELECT 1
                      FROM drawing_shares ds
                      WHERE ds.parent_id = d.parent_id
                        AND ds.username = ?
                  ))
                  AND d.in_trash = FALSE
                  AND d.version_number = (
                      SELECT MAX(version_number)
                      FROM drawings
                      WHERE parent_id = d.parent_id
                  )
                ORDER BY d.updated_at DESC
                """,
                (rs, rowNum) -> mapDrawing(rs), username, username
        );
    }

    @Override
    public List<Drawing> findTrashByUsername(String username) {
        if (username == null) return List.of();
        return jdbcTemplate.query(
                """
                SELECT d.*
                FROM drawings d
                WHERE d.owner_username = ?
                  AND d.in_trash = TRUE
                  AND d.version_number = (
                      SELECT MAX(version_number)
                      FROM drawings
                      WHERE parent_id = d.parent_id
                  )
                ORDER BY d.updated_at DESC
                """,
                (rs, rowNum) -> mapDrawing(rs), username
        );
    }

    @Override
    public void moveToTrashByIdAndUsername(String id, String username) {
        if (id == null || username == null) return;

        jdbcTemplate.update(
                "UPDATE drawings SET in_trash = TRUE " +
                        "WHERE owner_username = ? " +
                        "AND parent_id = (" +
                        "    SELECT parent_id FROM (" +
                        "        SELECT parent_id FROM drawings WHERE id = ? AND owner_username = ?" +
                        "    ) AS tmp" +
                        ")",
                username, id, username
        );
    }

    @Override
    public void restoreByIdAndUsername(String id, String username) {
        if (id == null || username == null) return;

        jdbcTemplate.update(
                "UPDATE drawings SET in_trash = FALSE " +
                        "WHERE owner_username = ? " +
                        "AND parent_id = (" +
                        "    SELECT parent_id FROM (" +
                        "        SELECT parent_id FROM drawings WHERE id = ? AND owner_username = ?" +
                        "    ) AS tmp" +
                        ")",
                username, id, username
        );
    }

    @Override
    public void deletePermanentlyByIdAndUsername(String id, String username) {
        if (id == null || username == null) return;

        jdbcTemplate.update(
                "DELETE FROM drawings " +
                        "WHERE owner_username = ? " +
                        "AND parent_id = (" +
                        "    SELECT parent_id FROM (" +
                        "        SELECT parent_id FROM drawings WHERE id = ? AND owner_username = ?" +
                        "    ) AS tmp" +
                        ")",
                username, id, username
        );
    }

    @Override
    public int findMaxVersionByParentId(String parentId) {
        Integer max = jdbcTemplate.queryForObject(
                "SELECT MAX(version_number) FROM drawings WHERE parent_id = ?",
                Integer.class, parentId
        );

        if (max == null) return 0;

        return max;
    }

    @Override
    public List<Drawing> findVersionsByParentId(String parentId) {
        if (parentId == null) return List.of();
        return jdbcTemplate.query(
                """
                SELECT *
                FROM drawings
                WHERE parent_id = ?
                ORDER BY version_number DESC
                """,
                (rs, rowNum) -> mapDrawing(rs), parentId
        );
    }

    private Drawing mapDrawing(ResultSet rs) throws SQLException {
        Drawing d = new Drawing(
                rs.getString("id"),
                rs.getString("name"),
                rs.getString("owner_username"),
                new ArrayList<>(),
                rs.getInt("canvas_width"),
                rs.getInt("canvas_height")
        );
        d.setParentId(rs.getString("parent_id"));
        d.setVersionNumber(rs.getInt("version_number"));
        d.setCreatedAt(rs.getTimestamp("created_at").toLocalDateTime());
        d.setUpdatedAt(rs.getTimestamp("updated_at").toLocalDateTime());
        d.setInTrash(rs.getBoolean("in_trash"));
        d.setPublic(rs.getBoolean("is_public"));
        return d;
    }
}
