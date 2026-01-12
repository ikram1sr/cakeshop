const sql = require('mssql');
require('dotenv').config();


// Configuration SQL Server
const config = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_SERVER,
  database: process.env.DB_DATABASE,
  options: { trustServerCertificate: true , encrypt : false},
  port: parseInt(process.env.DB_PORT),
};

//create a connection pool and export it as a promise
const poolPromise = new sql.ConnectionPool(config).connect()
.then(pool => {
  console.log('Connected to database');
  return pool;
})
.catch(err => {
console.error('Database connection failed: ', err)
throw err;
});

module.exports = {
  sql,
  poolPromise
};