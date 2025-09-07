import express from 'express';
import bodyParser from 'body-parser';
import pkg from 'pg';
const { Pool } = pkg;

const app = express();
app.use(bodyParser.json());

const PORT = process.env.PORT || 3002;
const DATABASE_URL = process.env.DATABASE_URL;

let inmem = { quizzes: [], attempts: [] };
let pool = null;

async function initDb() {
  if (!DATABASE_URL) return;
  pool = new Pool({ connectionString: DATABASE_URL, ssl: DATABASE_URL?.includes('rds.amazonaws.com') ? { rejectUnauthorized: false } : false });
  await pool.query(`CREATE TABLE IF NOT EXISTS quizzes(
    id SERIAL PRIMARY KEY,
    title TEXT NOT NULL
  );`);
  await pool.query(`CREATE TABLE IF NOT EXISTS attempts(
    id SERIAL PRIMARY KEY,
    student_id INTEGER NOT NULL,
    quiz_id INTEGER NOT NULL,
    score INTEGER NOT NULL
  );`);
}
initDb().catch(console.error);

app.get('/health', (req,res)=>res.json({ok:true, service:'quiz-service'}));

app.post('/quizzes', async (req, res) => {
  const { title } = req.body || {};
  if (!title) return res.status(400).json({error:'title required'});
  if (pool) {
    const { rows } = await pool.query('INSERT INTO quizzes(title) VALUES($1) RETURNING *', [title]);
    return res.status(201).json(rows[0]);
  } else {
    const id = inmem.quizzes.length + 1;
    const row = { id, title };
    inmem.quizzes.push(row);
    return res.status(201).json(row);
  }
});

app.get('/quizzes', async (req, res) => {
  if (pool) {
    const { rows } = await pool.query('SELECT * FROM quizzes ORDER BY id');
    return res.json(rows);
  } else {
    return res.json(inmem.quizzes);
  }
});

app.post('/attempts', async (req, res) => {
  const { student_id, quiz_id, score } = req.body || {};
  if (!student_id || !quiz_id || typeof score !== 'number') return res.status(400).json({error:'student_id, quiz_id, score required'});
  if (pool) {
    const { rows } = await pool.query('INSERT INTO attempts(student_id, quiz_id, score) VALUES($1,$2,$3) RETURNING *', [student_id, quiz_id, score]);
    return res.status(201).json(rows[0]);
  } else {
    const id = inmem.attempts.length + 1;
    const row = { id, student_id, quiz_id, score };
    inmem.attempts.push(row);
    return res.status(201).json(row);
  }
});

app.get('/attempts', async (req, res) => {
  const studentId = Number(req.query.student_id);
  if (!studentId) return res.status(400).json({error:'student_id query required'});
  if (pool) {
    const { rows } = await pool.query('SELECT * FROM attempts WHERE student_id=$1 ORDER BY id', [studentId]);
    return res.json(rows);
  } else {
    return res.json(inmem.attempts.filter(a => a.student_id === studentId));
  }
});

app.listen(PORT, () => console.log(`quiz-service on ${PORT}`));
