import bcrypt from "bcryptjs";
import express from "express";
import jwt from "jsonwebtoken";
import mysql from "mysql2/promise";

process.loadEnvFile(new URL(".env",
  import.meta.url));

const {
  DB_HOST,
  DB_PORT,
  DB_USER,
  DB_PASSWORD,
  DB_NAME,
  JWT_SECRET
} = process.env;
const PORT = process.env.PORT || 3001;

if (!JWT_SECRET) {
  throw new Error("Brak JWT_SECRET w pliku .env");
}

const db = mysql.createPool({
  host: DB_HOST,
  port: Number(DB_PORT) || 3306,
  user: DB_USER,
  password: DB_PASSWORD,
  database: DB_NAME,
  dateStrings: true, // DATE jako "2026-12-22", bez przesunięć stref czasowych
});

const app = express();
app.use(express.json());

/* ---------- Pomocnicze ---------- */

function createSession(user) {
  const token = jwt.sign({
    id: user.id
  }, JWT_SECRET, {
    expiresIn: "7d"
  });
  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email
    }
  };
}

function requireAuth(req, res, next) {
  const token = (req.headers.authorization || "").replace("Bearer ", "");
  try {
    req.userId = jwt.verify(token, JWT_SECRET).id;
  } catch {
    return res.status(401).json({
      error: "Zaloguj się ponownie."
    });
  }
  next();
}

const text = (value) => (typeof value === "string" ? value.trim() : "");

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

/* ---------- Rejestracja i logowanie ---------- */

app.post("/api/register", async (req, res) => {
  const body = req.body || {};
  const name = text(body.name);
  const email = text(body.email).toLowerCase();
  const password = typeof body.password === "string" ? body.password : "";

  if (!name || name.length > 100) {
    return res.status(400).json({
      error: "Podaj imię i nazwisko (maks. 100 znaków)."
    });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 190) {
    return res.status(400).json({
      error: "Podaj poprawny adres e-mail."
    });
  }
  if (password.length < 8 || Buffer.byteLength(password) > 72) {
    return res.status(400).json({
      error: "Hasło musi mieć od 8 do 72 znaków."
    });
  }

  const hash = await bcrypt.hash(password, 12);
  try {
    const [result] = await db.execute(
      "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
      [name, email, hash]
    );
    res.status(201).json(createSession({
      id: result.insertId,
      name,
      email
    }));
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        error: "Konto z tym e-mailem już istnieje."
      });
    }
    throw err;
  }
});

app.post("/api/login", async (req, res) => {
  const body = req.body || {};
  const email = text(body.email).toLowerCase();
  const password = typeof body.password === "string" ? body.password : "";

  const [rows] = await db.execute("SELECT * FROM users WHERE email = ?", [email]);
  const user = rows[0];

  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return res.status(401).json({
      error: "Błędny e-mail lub hasło."
    });
  }
  res.json(createSession(user));
});

/* ---------- Rezerwacje ---------- */

// Zwraca wszystkie rezerwacje (żeby było widać zajęte tory).
// Pole "mine" mówi, które należą do zalogowanego użytkownika.
app.get("/api/reservations", requireAuth, async (req, res) => {
  const [rows] = await db.execute(
    `SELECT id, res_date AS date, lane, start_minutes AS start,
            end_minutes AS end, name, user_id = ? AS mine
       FROM reservations
      ORDER BY res_date, start_minutes`,
    [req.userId]
  );
  res.json(rows.map((row) => ({
    ...row,
    mine: Boolean(row.mine)
  })));
});

app.post("/api/reservations", requireAuth, async (req, res) => {
  const body = req.body || {};
  const {
    date,
    lane,
    start,
    end
  } = body;
  const name = text(body.name);

  const valid =
    typeof date === "string" &&
    isValidDate(date) &&
    Number.isInteger(lane) && lane >= 1 && lane <= 6 &&
    Number.isInteger(start) && Number.isInteger(end) &&
    start >= 360 && end <= 1440 &&
    start % 10 === 0 && end % 10 === 0 &&
    end - start >= 30 && end - start <= 120 &&
    name.length > 0 && name.length <= 100;

  if (!valid) {
    return res.status(400).json({
      error: "Niepoprawne dane rezerwacji (godziny 06:00-24:00)."
    });
  }

  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const [result] = await connection.execute(
      `INSERT INTO reservations (user_id, res_date, lane, start_minutes, end_minutes, name)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [req.userId, date, lane, start, end, name]
    );

    const slots = [];
    for (let minute = start; minute < end; minute += 10) {
      slots.push([date, lane, minute, result.insertId]);
    }
    await connection.query(
      "INSERT INTO reservation_slots (res_date, lane, slot_minutes, reservation_id) VALUES ?",
      [slots]
    );

    await connection.commit();
    res.status(201).json({
      id: result.insertId,
      date,
      lane,
      start,
      end,
      name,
      mine: true
    });
  } catch (err) {
    await connection.rollback();
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        error: "Ten tor jest już zarezerwowany w wybranych godzinach!"
      });
    }
    throw err;
  } finally {
    connection.release();
  }
});

app.delete("/api/reservations/:id", requireAuth, async (req, res) => {
  // Warunek user_id: można usunąć tylko własną rezerwację.
  const [result] = await db.execute(
    "DELETE FROM reservations WHERE id = ? AND user_id = ?",
    [req.params.id, req.userId]
  );
  if (result.affectedRows === 0) {
    return res.status(404).json({
      error: "Nie znaleziono Twojej rezerwacji."
    });
  }
  res.status(204).end();
});

/* ---------- Błędy i start ---------- */

app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);
  res.status(err.status || 500).json({
    error: "Błąd serwera."
  });
});

app.listen(PORT, () => console.log(`Backend działa na http://localhost:${PORT}`));