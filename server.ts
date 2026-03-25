import express from 'express';
import { createServer as createViteServer } from 'vite';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const app = express();
const PORT = 3000;

app.use(express.json());

// --- Database Connection ---
const dbDir = path.join(process.cwd(), 'data');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir);
}
const db = new Database(path.join(dbDir, 'database.sqlite'));

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS rides (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    driverId INTEGER NOT NULL,
    driverName TEXT NOT NULL,
    startingLocation TEXT NOT NULL,
    destination TEXT NOT NULL,
    date TEXT NOT NULL,
    time TEXT NOT NULL,
    availableSeats INTEGER NOT NULL,
    contact TEXT NOT NULL,
    FOREIGN KEY (driverId) REFERENCES users (id)
  );
`);

// --- Middleware ---
const authMiddleware = (req: any, res: any, next: any) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// --- API Routes ---
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', dbConnected: true });
});

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    const existingUser = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (existingUser) return res.status(400).json({ error: 'Email already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    
    const stmt = db.prepare('INSERT INTO users (name, email, password) VALUES (?, ?, ?)');
    const info = stmt.run(name, email, hashedPassword);
    
    const user = { id: info.lastInsertRowid, name, email };
    const token = jwt.sign({ id: user.id, name: user.name }, process.env.JWT_SECRET || 'fallback_secret');
    
    res.json({ token, user });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as any;
    if (!user) return res.status(400).json({ error: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ id: user.id, name: user.name }, process.env.JWT_SECRET || 'fallback_secret');
    res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/auth/me', authMiddleware, async (req: any, res: any) => {
  try {
    const user = db.prepare('SELECT id, name, email FROM users WHERE id = ?').get(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    res.json({ ...user, _id: (user as any).id });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Ride Routes
app.post('/api/rides', authMiddleware, async (req: any, res: any) => {
  try {
    const { startingLocation, destination, date, time, availableSeats, contact } = req.body;
    
    const stmt = db.prepare(`
      INSERT INTO rides (driverId, driverName, startingLocation, destination, date, time, availableSeats, contact)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    const info = stmt.run(
      req.user.id,
      req.user.name,
      startingLocation,
      destination,
      date,
      time,
      availableSeats,
      contact
    );
    
    const ride = db.prepare('SELECT * FROM rides WHERE id = ?').get(info.lastInsertRowid) as any;
    res.status(201).json({ ...ride, _id: ride.id });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/rides', async (req, res) => {
  try {
    const { destination, date, startingLocation } = req.query;
    let query = 'SELECT * FROM rides WHERE 1=1';
    const params: any[] = [];

    if (destination) {
      query += ' AND destination LIKE ?';
      params.push(`%${destination}%`);
    }
    if (startingLocation) {
      query += ' AND startingLocation LIKE ?';
      params.push(`%${startingLocation}%`);
    }
    if (date) {
      query += ' AND date = ?';
      params.push(date);
    }
    
    query += ' ORDER BY date ASC, time ASC';

    const rides = db.prepare(query).all(...params).map((r: any) => ({ ...r, _id: r.id }));
    res.json(rides);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/rides/me', authMiddleware, async (req: any, res: any) => {
  try {
    const rides = db.prepare('SELECT * FROM rides WHERE driverId = ? ORDER BY date ASC, time ASC')
      .all(req.user.id)
      .map((r: any) => ({ ...r, _id: r.id }));
    res.json(rides);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/rides/:id', async (req, res) => {
  try {
    const ride = db.prepare('SELECT * FROM rides WHERE id = ?').get(req.params.id) as any;
    if (!ride) return res.status(404).json({ error: 'Ride not found' });
    res.json({ ...ride, _id: ride.id });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/rides/:id', authMiddleware, async (req: any, res: any) => {
  try {
    const { startingLocation, destination, date, time, availableSeats, contact } = req.body;
    
    const stmt = db.prepare(`
      UPDATE rides 
      SET startingLocation = ?, destination = ?, date = ?, time = ?, availableSeats = ?, contact = ?
      WHERE id = ? AND driverId = ?
    `);
    
    const info = stmt.run(
      startingLocation, destination, date, time, availableSeats, contact,
      req.params.id, req.user.id
    );
    
    if (info.changes === 0) return res.status(404).json({ error: 'Ride not found or unauthorized' });
    
    const ride = db.prepare('SELECT * FROM rides WHERE id = ?').get(req.params.id) as any;
    res.json({ ...ride, _id: ride.id });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/rides/:id', authMiddleware, async (req: any, res: any) => {
  try {
    const info = db.prepare('DELETE FROM rides WHERE id = ? AND driverId = ?').run(req.params.id, req.user.id);
    if (info.changes === 0) return res.status(404).json({ error: 'Ride not found or unauthorized' });
    res.json({ message: 'Ride deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// --- Vite Integration ---
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static('dist'));
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();