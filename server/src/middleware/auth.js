const jwt=require('jsonwebtoken');const env=require('../config/env')
function requireAuth(req,res,next){const h=req.headers.authorization||'';const token=h.startsWith('Bearer ')?h.slice(7):null;if(!token)return res.status(401).json({message:'Silakan login terlebih dahulu.'});try{req.user=jwt.verify(token,env.jwtSecret);next()}catch{res.status(401).json({message:'Sesi login tidak valid atau sudah berakhir.'})}}
function requireRole(...roles){return(req,res,next)=>roles.includes(req.user.role)?next():res.status(403).json({message:'Akses tidak diizinkan.'})}
module.exports={requireAuth,requireRole}
