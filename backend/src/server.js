// Starts the server. Run with:  npm start
require("dotenv").config(); // reads the .env file BEFORE anything else

if (!process.env.DATABASE_URL || !process.env.JWT_SECRET) {
    console.error("Missing settings. Copy .env.example to .env and fill DATABASE_URL and JWT_SECRET.");
    process.exit(1);
}

const app = require("./app");
const pool = require("./config/db");

const PORT = process.env.PORT || 5000;

pool.query("SELECT NOW()")
    .then(() => {
        console.log("Database connected.");
        app.listen(PORT, () => console.log("Server running at http://localhost:" + PORT));
    })
    .catch((err) => {
        console.error("Could not connect to the database:", err.message);
        console.error("Check DATABASE_URL in your .env file (user, password, database name).");
        process.exit(1);
    });
