/*
 * Generate QR meja.
 *
 * Masalah lama: QR berisi "http://localhost:5173" -> di HP, "localhost" artinya HP itu
 * sendiri, bukan laptop, jadi halaman tidak pernah terbuka.
 *
 * Sekarang: base URL otomatis memakai IP LAN laptop (mis. http://192.168.1.10:5173).
 * Override manual bila perlu:
 *   APP_BASE_URL=https://abc.trycloudflare.com npm run qr
 *   TABLES=12 npm run qr      (jumlah meja, default 8)
 */
const fs = require('fs')
const os = require('os')
const path = require('path')
const QRCode = require('qrcode')

function getLanIp() {
  const candidates = []
  for (const [name, list] of Object.entries(os.networkInterfaces())) {
    for (const i of list || []) {
      if (i.family !== 'IPv4' || i.internal) continue
      // abaikan adapter virtual (Docker, WSL, VirtualBox, VMware, dll.)
      if (/docker|veth|vbox|virtual|vmware|vethernet|wsl|br-|tailscale|zerotier/i.test(name)) continue
      candidates.push({ name, address: i.address })
    }
  }
  // prioritaskan range rumah/kantor yang umum
  const pref = (a) => (a.startsWith('192.168.') ? 0 : a.startsWith('10.') ? 1 : a.startsWith('172.') ? 2 : 3)
  candidates.sort((a, b) => pref(a.address) - pref(b.address))
  return candidates[0]?.address
}

let baseUrl = (process.env.APP_BASE_URL || '').trim().replace(/\/+$/, '')
if (!baseUrl) {
  const ip = getLanIp()
  if (!ip) {
    console.error('Tidak menemukan IP LAN. Sambungkan laptop ke WiFi, atau set APP_BASE_URL=https://domain-kamu')
    process.exit(1)
  }
  baseUrl = `http://${ip}:5173`
}
if (/localhost|127\.0\.0\.1/.test(baseUrl)) {
  console.warn('\n[PERINGATAN] Base URL memakai localhost, QR TIDAK akan bisa dibuka dari HP!\n')
}

const total = Number(process.env.TABLES || 8)
const tables = Array.from({ length: total }, (_, i) => i + 1)
const outDir = path.join(__dirname, '..', 'qr')
fs.mkdirSync(outDir, { recursive: true })

;(async () => {
  const cards = []
  for (const table of tables) {
    const token = `sushi-table-${table}-demo`
    const url = `${baseUrl}/?table=${table}&token=${encodeURIComponent(token)}`
    const opts = { width: 700, margin: 4, errorCorrectionLevel: 'M', color: { dark: '#000000', light: '#ffffff' } }
    await QRCode.toFile(path.join(outDir, `table-${table}.png`), url, opts)
    const dataUrl = await QRCode.toDataURL(url, opts)
    cards.push(`<div class="card"><img src="${dataUrl}" alt="QR meja ${table}"><h2>Meja ${table}</h2><p>Scan untuk memesan</p><small>${url}</small></div>`)
    console.log(`Meja ${table}: ${url}`)
  }
  const html = `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>QR Meja Sushiyang</title>
<style>body{font-family:system-ui,sans-serif;margin:24px}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:20px}
.card{border:1px solid #ccc;border-radius:12px;padding:16px;text-align:center;break-inside:avoid}.card img{width:100%;max-width:240px}
h2{margin:8px 0 0}p{margin:4px 0}small{display:block;color:#666;word-break:break-all;font-size:10px}</style></head>
<body><h1>QR Meja Sushiyang</h1><p>Base URL: ${baseUrl}</p><div class="grid">${cards.join('')}</div></body></html>`
  fs.writeFileSync(path.join(outDir, 'index.html'), html)
  console.log(`\nBase URL : ${baseUrl}`)
  console.log(`File QR  : ${outDir}`)
  console.log('Buka qr/index.html di browser untuk melihat/cetak semua QR sekaligus.')
})()
