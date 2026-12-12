const express=require('express'),cors=require('cors'),http=require('http'),{Server}=require('socket.io');const env=require('./config/env');const pool=require('./config/db');
const authRoutes=require('./routes/auth'),publicRoutes=require('./routes/public'),cashierRoutes=require('./routes/cashier'),adminRoutes=require('./routes/admin'),paymentRoutes=require('./routes/payment');
const app=express(),server=http.createServer(app),io=new Server(server,{cors:{origin:true,methods:['GET','POST','PATCH','DELETE']}});
app.use(cors({origin:true}));app.use(express.json());app.use((req,_res,next)=>{req.io=io;next()});
app.get('/api/health',async(_req,res)=>{try{await pool.query('SELECT 1');res.json({ok:true})}catch{res.status(500).json({ok:false})}});
app.use('/api/auth',authRoutes);app.use('/api/public',publicRoutes);app.use('/api/cashier',cashierRoutes);app.use('/api/admin',adminRoutes);app.use('/api/payments',paymentRoutes);
app.use((err,_req,res,_next)=>{console.error(err);res.status(500).json({message:'Terjadi kesalahan server.'})});
io.on('connection',s=>console.log('socket',s.id));
require('./config/migrate')();
// Reconciler: cek berkala ke Midtrans untuk order yang masih menunggu bayar, supaya status ter-update walau webhook tidak masuk.
if(env.midtrans.serverKey&&env.midtrans.serverKey!=='YOUR_SERVER_KEY'){const{reconcilePending}=require('./services/paymentSync');setInterval(()=>reconcilePending(io).catch(e=>console.error('[reconcile]',e.message)),10000)}
server.listen(env.port,'0.0.0.0',()=>console.log(`Sushiyang API on ${env.port}`));
