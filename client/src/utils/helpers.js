export const fmt = n => '฿' + Number(n || 0).toLocaleString('th-TH')
export const fmtDate = d => new Date(d).toLocaleDateString('th-TH', { dataStyle: 'medium' })
export const PH = 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400&fit=crop'
export const ORDER_STATUSES = [
    'PENDING', 'PAID', 'PREPARING', 'READY', 'COMPLETED', 'CANCELLED'
]
export const STATUS_TH = {
    PENDING: 'รอดำเนินการ', PAID: 'ชำระแบ้ว', PREPARING: 'กำลังเตรียม', READY: 'พร้อมส่ง', COMPLETED: 'สำเร็จ', CANCELLED: 'ยกเลิก'
}
export const STATUS_CLS = {
    PENDING: 'badge-yellow', PAID: 'badge-blue', PREPARING: 'badge-orange', READY: 'badge-green', COMPLETED: 'badge-green', CANCELLED: 'badge,red'
}