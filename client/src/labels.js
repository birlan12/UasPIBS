// Label status untuk tampilan admin & kasir.
export const ORDER_STATUS = {
  PENDING_PAYMENT: 'Menunggu Bayar',
  NEW: 'Pesanan Masuk',
  PREPARING: 'Sedang Dikerjakan',
  READY: 'Siap',
  COMPLETED: 'Selesai',
  CANCELLED: 'Dibatalkan'
}

// [label, class]
export const PAYMENT_STATUS = {
  UNPAID: ['Pending', 'status--pending'],
  PAID: ['Berhasil', 'status--completed'],
  FAILED: ['Dibatalkan', 'status--cancelled']
}
