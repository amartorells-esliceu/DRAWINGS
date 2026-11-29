INSERT IGNORE INTO users (name, username, password)
VALUES ('Administrador', 'admin', '123456');

INSERT IGNORE INTO users (name, username, password)
VALUES ('Andreu Martorell', 'Andreu', '654321');

-- Dibuix de prova per comprovar la càrrega de figures i punts.
INSERT INTO drawings (id, parent_id, version_number, name, owner_username, canvas_width, canvas_height)
VALUES ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', 1,
        'Dibuix de prova', 'admin', 800, 500)
ON DUPLICATE KEY UPDATE
    parent_id = VALUES(parent_id),
    version_number = VALUES(version_number),
    name = VALUES(name),
    owner_username = VALUES(owner_username),
    canvas_width = VALUES(canvas_width),
    canvas_height = VALUES(canvas_height);

-- Reemplaça les figures del dibuix de prova perquè cada inici de Docker
-- el deixi exactament amb les dades d'aquest fitxer.
DELETE FROM figures
WHERE drawing_id = '00000000-0000-4000-8000-000000000001';

INSERT INTO figures (id, drawing_id, order_index, name, figure_type, color, x, y, size)
VALUES
    ('00000000-0000-4000-8000-000000000010', '00000000-0000-4000-8000-000000000001', 0, 'Cercle blau', 'CIRCLE', '#3498db', 150, 150, 100),
    ('00000000-0000-4000-8000-000000000011', '00000000-0000-4000-8000-000000000001', 1, 'Triangle vermell', 'TRIANGLE', '#e74c3c', 350, 150, 120),
    ('00000000-0000-4000-8000-000000000012', '00000000-0000-4000-8000-000000000001', 2, 'Traç verd', 'FREEHAND', '#2ecc71', 0, 0, 0);

INSERT INTO figure_points (figure_id, order_index, x, y)
VALUES
    ('00000000-0000-4000-8000-000000000012', 0, 480, 120),
    ('00000000-0000-4000-8000-000000000012', 1, 530, 170),
    ('00000000-0000-4000-8000-000000000012', 2, 490, 220);
