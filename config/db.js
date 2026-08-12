// config/db.js
// Sets up a connection pool to MySQL using mysql2.
// A "pool" manages multiple reusable connections instead of
// opening/closing a new connection for every query.

const mysql = require("mysql2/promise");
require("dotenv").config();

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Quick check on startup so connection problems are obvious
// immediately instead of failing silently on the first request.
pool
  .getConnection()
  .then((connection) => {
    console.log("MySQL connected successfully");
    connection.release();
  })
  .catch((error) => {
    console.error("MySQL connection failed:", error.message);
  });

module.exports = pool;
