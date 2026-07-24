// Load environment variables from the .env file 
import 'dotenv/config'

// Import the Express framework to create the web server
import express from 'express';

// Import the MySQL library to connect and interact with the MySQL database 
import mysql from 'mysql2/promise';

// Create an Express application 
const app = express();

// Set EJS as the view enging 
app.set('view engine', 'ejs');

// Server static files (CSS. images, JavaScript) from the public folder
app.use(express.static('public'));

// Allow Express to receive data submitted from HTML forms 
app.use(express.urlencoded({ extended: true }));

// Create a connection pool to the MySQL database 
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER, 
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    connectionLimit: 10,
    waitForConnections: true
});

// =======================================
// HOME PAGE 
// Retrieves all authors from the database
// and sends them to the index.ejs so they
// can be displayed in the dropdown menu.  
// =======================================
app.get('/', async(req, res) => {
    
    // Retrieve all authors 
    let authorSql = `
        SELECT authorId, firstName, lastName
        FROM q_authors
        ORDER BY lastName
    `;

    // Retrieve all categories 
    let categorySql = `
        SELECT DISTINCT category 
        FROM q_quotes
        ORDER BY category 
    `;

    try {
        let [authors] = await pool.query(authorSql);

        let [categories] = await pool.query(categorySql);

        res.render("index", {
            authors: authors,
            categories: categories
        });
    }
    catch(err) {
        console.error(err); 
        res.status(500).send("Database error");
    }
});

// =======================================
// SEARCH BY KEYWORD  
// Searches for quotes that contain the 
// keyword entered by the user.  
// =======================================
app.get('/searchByKeyword', async(req, res) => {

    // Get the keyword entered in the form 
    const userKeyword = req.query.keyword; 

    const sql = `
        SELECT quote, authorId, firstName, lastName
        FROM q_quotes
        NATURAL JOIN q_authors 
        WHERE quote LIKE ?
    `;

    // Add wildcards so MySQL searched for the keyword anywhere in the quote 
    const values = [`%${userKeyword}%`];

    try {
        // Execute the query using a parameterized value 
        const [rows] = await pool.query(sql, values);

        // Send the matching quotes to results.ejs 
        res.render("results", { quotes: rows });
    }
    catch(err) {
        console.error("Database error:", err);
        res.status(500).send("Database error"); 
    }
});

// =======================================
// SEARCH BY AUTHOR
// Displays all quotes written by the
// seletected author.   
// =======================================
app.get("/searchByAuthor", async(req, res) => {

    // Get the selected author's ID from the dropdown
    const authorId = req.query.authorId; 

    const sql = `
        SELECT quote, quoteId, authorId, firstName, lastName 
        FROM q_quotes
        NATURAL JOIN q_authors
        WHERE authorId = ?
    `;

    try {
        // Exectue the query using the selected author ID 
        const [rows] = await pool.query(sql, [authorId]);

        // Display the author's quotes 
        res.render("results", { quotes: rows });
    }
    catch(err) {
        console.error("Database error:", err);
        res.status(500).send("Database error");
    }
});

//========================================
// SEARCH BY CATEGORY 
// Retrieves all quotes that match the 
// category selected by the user. 
//========================================
app.get("/searchByCategory", async(req,res) => {

    // Get the selected category from the dropdown menu 
    let category = req.query.category;

    let sql = `
        SELECT quote, quoteId, authorId, firstName, lastName
        FROM q_quotes
        NATURAL JOIN q_authors 
        WHERE category = ? 
    `;

    try {
        // Run the query using the selected category
        let [rows] = await pool.query(sql, [category]); 

        // Send the matching quotes to result.ejs 
        res.render("results", { quotes: rows}); 
    }
    catch(err) {
        console.error("Database error:", err);
        res.status(500).send("Database error");
    }
});

// =======================================
// SEARCH BY LIKES 
// Retrieves all quotes with likes between
// the minimum and maximum values entered
// by the user. 
// =======================================
app.get("/searchByLikes", async(req, res) => {

    // Get the minimum and maximum likes entered by the user
    let minLikes = req.query.minLikes;
    let maxLikes = req.query.maxLikes;

    let sql = `
        SELECT quote, quoteId, authorId, firstName, lastName
        FROM q_quotes
        NATURAL JOIN q_authors
        WHERE likes BETWEEN ? AND ?
    `;

    try {
        // Execute the SQL query 
        let [rows] = await pool.query(sql, [minLikes, maxLikes]);

        // Display the matching quotes 
        res.render("results", { quotes: rows}); 
    }
    catch(err) {
        console.error("Database error:", err); 
        res.status(500).send("Database error");
    }
});

// =======================================
// API ROUTE   
// =======================================
app.get("/api/author/:id", async(req, res) => {

    let authorId = req.params.id; 

    let sql = `
        SELECT *
        FROM q_authors
        WHERE authorId = ? 
    `;

    let [rows] = await pool.query(sql, [authorId]);

    res.send(rows);
});

// =======================================
// DATABASE TEST 
// Used to verify that Express can 
// successfully connect to MySQL.   
// =======================================
app.get("/dbTest", async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT CURDATE()");
        res.send(rows);
    } catch (err) {
        console.error("Database error:", err);
        res.status(500).send("Database error");
    }
});//dbTest

// Use Render's assigned port or port 3000 locally 
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log("Express server running on port ${PORT}");
})