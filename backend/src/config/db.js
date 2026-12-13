// Database connection (one shared "pool" of connections for the whole app)
const { Pool, types } = require("pg");

// By default pg turns DATE columns into JS Date objects (timezone problems).
// We want plain text like "2026-12-01" instead.
types.setTypeParser(1082, (value) => value);
// COUNT(*) comes back as a big number type; convert it to a normal number.
types.setTypeParser(20, (value) => parseInt(value, 10));

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

module.exports = pool;
