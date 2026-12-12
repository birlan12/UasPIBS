-- Izinkan menu dihapus permanen walau sudah pernah dipesan.
-- Riwayat pesanan tetap utuh karena order_items menyimpan item_name & price sendiri.
-- (Server juga menjalankan ini otomatis saat start; file ini untuk jalan manual bila perlu.)
USE sushiyang;
ALTER TABLE order_items DROP FOREIGN KEY fk_order_item_menu;
ALTER TABLE order_items MODIFY menu_item_id INT UNSIGNED NULL;
ALTER TABLE order_items ADD CONSTRAINT fk_order_item_menu FOREIGN KEY(menu_item_id) REFERENCES menu_items(id) ON DELETE SET NULL;
