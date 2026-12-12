// Migrasi otomatis & idempotent: supaya menu yang sudah pernah dipesan tetap bisa dihapus permanen.
// order_items menyimpan snapshot item_name/price, jadi riwayat pesanan tetap utuh walau menu dihapus.
const pool=require('./db');
module.exports=async function migrate(){
  try{
    const[rows]=await pool.query("SELECT DELETE_RULE rule FROM information_schema.REFERENTIAL_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND TABLE_NAME='order_items' AND CONSTRAINT_NAME='fk_order_item_menu'");
    if(rows.length&&rows[0].rule!=='SET NULL'){
      await pool.query('ALTER TABLE order_items DROP FOREIGN KEY fk_order_item_menu');
      await pool.query('ALTER TABLE order_items MODIFY menu_item_id INT UNSIGNED NULL');
      await pool.query('ALTER TABLE order_items ADD CONSTRAINT fk_order_item_menu FOREIGN KEY(menu_item_id) REFERENCES menu_items(id) ON DELETE SET NULL');
      console.log('[migrate] order_items.menu_item_id sekarang ON DELETE SET NULL');
    }
  }catch(e){console.error('[migrate] gagal:',e.message)}
};
