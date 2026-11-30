-- Datos iniciales de PixieeMix. Las contraseñas son HASH BCrypt (nunca texto plano).
-- Se ejecuta después de schema.sql solo cuando el volumen MySQL está vacío.
-- Fuerza UTF-8 para que los acentos no se guarden doble-codificados.
SET NAMES utf8mb4;
INSERT INTO roles (id, name) VALUES (1, 'ADMIN'), (2, 'USER');

INSERT INTO users (id, name, email, password, role_id, created_at) VALUES
(1, 'Admin PixieeMix', 'admin@pixieemix.com', '$2a$10$PkXsnqzAnxaq.1AzomOvAuXfGJbRsZLmSbbWuU7oNz2gtNt6n9hE.', 1, NOW(6)),
(2, 'Juan Pérez', 'jperez@pixieemix.com', '$2a$10$n/3PifkiOT3AgQkdFENAHen1nmZiCzJsMkLEcjhylAsyFSxa42PCO', 2, NOW(6)),
(3, 'María Rojas', 'mrojas@pixieemix.com', '$2a$10$B2lqyUqb87Eg3L1gQc9tee1Ix7adfyhAhg455ysUT2eycwUMiwe9u', 2, NOW(6)),
(4, 'Carlos Bravo', 'cbravo@pixieemix.com', '$2a$10$5qqfkm82Pw6ufG93BdadBuQCpMvm/R7PJmJImeTNjPUAIisT3yFxy', 2, NOW(6));

INSERT INTO categories (id, name, color) VALUES
(1, 'música', '#8b5cf6'),
(2, 'merch', '#ec4899'),
(3, 'accesorios', '#f59e0b'),
(4, 'vinilos', '#3b82f6'),
(5, 'cds', '#10b981'),
(6, 'edición especial', '#ef4444');

INSERT INTO products (id, sku, name, price, stock, image_url) VALUES
(1, 1001, 'Vinilo Noches de Jazz', 24990, 12, 'imagenes/vinilo.jpg'),
(2, 1002, 'CD Remixes Vol. 2', 8990, 20, 'imagenes/cd_remixes.jpg'),
(3, 1003, 'Camiseta oficial PixieeMix', 15990, 15, 'imagenes/camiseta.jpg'),
(4, 1004, 'Púa Gold', 2990, 40, 'imagenes/puas_gold.jpg'),
(5, 1005, 'Póster Aurora Pop', 21990, 8, 'imagenes/aurora_pop.jpg'),
(6, 1006, 'Audífonos PixieeMix', 11990, 25, 'imagenes/audifonos_pixiee.jpg'),
(7, 1007, 'CD Lo-Fi Sessions', 9990, 30, 'imagenes/cd_lo_fi.jpg'),
(8, 1008, 'Gorra bordada PixieeMix', 18990, 10, 'imagenes/gorra.jpg'),
(9, 1009, 'Vinilo Edición Dorada', 32990, 5, 'imagenes/vinilo_dorado.jpg'),
(10, 1010, 'Bocina portátil PixieeMix', 4990, 50, 'imagenes/bocina.jpg');

INSERT INTO product_categories (product_id, category_id) VALUES
(1, 1), (1, 4),
(2, 1), (2, 5),
(3, 2),
(4, 3),
(5, 2),
(6, 3),
(7, 1), (7, 5),
(8, 3),
(9, 1), (9, 4), (9, 6),
(10, 3);
