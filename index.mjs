import express from 'express';
import mysql from 'mysql2/promise';

const app = express();

app.set('view engine', 'ejs');
app.use(express.static('public'));

//for Express to get values using POST method
app.use(express.urlencoded({extended:true}));

//setting up database connection pool
const pool = mysql.createPool({
    host: "s9xpbd61ok2i7drv.cbetxkdyhwsb.us-east-1.rds.amazonaws.com",
    user: "tt8d42jp15agrgcp",
    password: "zremfkw2im1atqqk",
    database: "fqru46o1jitw29uy",
    connectionLimit: 10,
    waitForConnections: true
});

//routes
app.get('/', async (req, res) => {

    let sqlCat = `SELECT DISTINCT category
                    FROM q_quotes
                    ORDER BY category ASC`;
    const [categories] = await pool.query(sqlCat);


    let sql =   `SELECT authorId, firstName, lastName
                FROM q_authors
                ORDER BY lastName`;
    const [rows] = await pool.query(sql);


    res.render("index", {"authors": rows, categories: categories});
});

app.get('/searchByKeyword', async (req, res) => {
    let keyword = req.query.keyword;
    let sql = `SELECT authorId, firstName, lastName, quote 
                FROM q_quotes 
                NATURAL JOIN q_authors 
                WHERE quote LIKE ?`;
    let sqlParams = [`%${keyword}%`];
    const [rows] = await pool.query(sql, sqlParams);
    res.render("results", {"quotes":rows});
});

app.get('/searchByAuthor', async (req, res) => {
    let userAuthorId = req.query.authorId;
    let sql =   `SELECT authorId, firstName, lastName, quote 
                FROM q_quotes
                NATURAL JOIN q_authors
                WHERE authorId = ?`;
    let sqlParams = [userAuthorId];
    const [rows] = await pool.query(sql, sqlParams);
    res.render("results", {"quotes":rows});
});

app.get('/searchByCategory', async (req, res) => {
    let category = req.query.category;
    let sql =   `SELECT authorId, category, firstName, lastName, quote 
                FROM q_quotes
                NATURAL JOIN q_authors
                WHERE category = ?`;
   
    const [rows] = await pool.query(sql, [category]);
    res.render("results", {"quotes":rows});
});

app.get('/api/author/:id', async (req, res) => {
  let authorId = req.params.id;
  let sql = `SELECT *
            FROM q_authors
            WHERE authorId = ?`;           
  let [rows] = await pool.query(sql, [authorId]);
  res.send(rows)
});

app.get('/searchByLikes', async (req, res) => {
    let minLikes = req.query.minLikes;
    let maxLikes = req.query.maxLikes;

    // if (!minLikes || !maxLikes){
    //     //return res.render("index", {error: "Ya need to enter a number for min and max values, silly"});

    //     // note: cannot figure out for now why if statement leads to an error. Will look into it at a later time
    // }

    let sql =   `SELECT authorId, firstName, lastName, quote, likes
                FROM q_quotes
                NATURAL JOIN q_authors
                WHERE likes BETWEEN ? AND ?`;

    let [rows] = await pool.query(sql, [minLikes, maxLikes]);

    res.render("results", {"quotes":rows});
});

app.get("/dbTest", async(req, res) => {
   try {
        const [rows] = await pool.query("SELECT CURDATE()");
        res.send(rows);
    } catch (err) {
        console.error("Database error:", err);
        res.status(500).send("Database error");
    }
});//dbTest

app.listen(3000, ()=>{
    console.log("Express server running");
})