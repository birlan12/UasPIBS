// Sinkronisasi status pembayaran Midtrans -> database.
// Dipakai oleh: webhook, tombol/polling dari customer, dan reconciler di background,
// sehingga status tetap ter-update walau webhook Midtrans tidak bisa menjangkau server (mis. localhost).
const midtransClient=require('midtrans-client'),pool=require('../config/db'),env=require('../config/env');

const snap=new midtransClient.Snap({isProduction:env.midtrans.isProduction,serverKey:env.midtrans.serverKey,clientKey:env.midtrans.clientKey});

async function getFullOrder(id){
  const[rows]=await pool.query('SELECT o.id,o.order_code,o.status,o.payment_status,o.total_amount,o.created_at,t.table_number FROM orders o JOIN restaurant_tables t ON t.id=o.table_id WHERE o.id=? LIMIT 1',[id]);
  if(!rows[0])return null;
  const[items]=await pool.query('SELECT id,item_name AS name,price,qty FROM order_items WHERE order_id=? ORDER BY id',[id]);
  return{...rows[0],items};
}

function mapPaymentStatus(tx){
  const s=tx.transaction_status,fraud=tx.fraud_status;
  if(s==='settlement'||(s==='capture'&&(!fraud||fraud==='accept')))return'PAID';
  if(['expire','cancel','deny','failure'].includes(s))return'FAILED';
  return'UNPAID';
}

// order: {id,order_code,payment_status}; tx: objek status/notification dari Midtrans
async function applyPayment(order,tx,io){
  const p=mapPaymentStatus(tx);
  if(order.payment_status==='PAID')return{changed:false};            // yang sudah lunas tidak diturunkan lagi
  if(order.payment_status==='FAILED'&&p==='UNPAID')return{changed:false};
  await pool.query(
    `UPDATE orders SET payment_status=?,
       status=CASE WHEN ?='PAID' AND status IN ('PENDING_PAYMENT','CANCELLED') THEN 'NEW'
                   WHEN ?='FAILED' AND status='PENDING_PAYMENT' THEN 'CANCELLED'
                   ELSE status END,
       payment_method=COALESCE(?,payment_method),
       midtrans_transaction_id=COALESCE(?,midtrans_transaction_id)
     WHERE id=? AND payment_status<>'PAID'`,
    [p,p,p,tx.payment_type||null,tx.transaction_id||null,order.id]);
  const changed=p!==order.payment_status;
  const full=await getFullOrder(order.id);
  if(changed&&io){
    if(p==='PAID')io.emit('order:new',full);   // kasir dapat notifikasi pesanan baru
    io.emit('order:updated',full);             // admin/kasir/customer refresh
  }
  return{changed,order:full};
}

// Tanya status langsung ke Midtrans lalu terapkan ke database.
async function syncOrder(order,io){
  if(!env.midtrans.serverKey)return null;
  let tx;
  try{tx=await snap.transaction.status(order.order_code)}catch{return null}   // 404 = customer belum memilih metode bayar
  if(!tx||!tx.transaction_status||String(tx.status_code)==='404'||tx.order_id!==order.order_code)return null;
  return applyPayment(order,tx,io);
}

// Cek semua order yang masih menunggu pembayaran (dipanggil berkala dari index.js).
async function reconcilePending(io){
  const[rows]=await pool.query("SELECT id,order_code,payment_status,status FROM orders WHERE payment_status='UNPAID' AND status='PENDING_PAYMENT' AND created_at>=DATE_SUB(NOW(),INTERVAL 3 HOUR) ORDER BY created_at DESC LIMIT 30");
  for(const o of rows)await syncOrder(o,io);
}

module.exports={snap,getFullOrder,mapPaymentStatus,applyPayment,syncOrder,reconcilePending};
