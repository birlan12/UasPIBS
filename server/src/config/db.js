const mysql=require('mysql2/promise');const env=require('./env');module.exports=mysql.createPool({...env.db,waitForConnections:true,connectionLimit:10,queueLimit:0,decimalNumbers:true})
