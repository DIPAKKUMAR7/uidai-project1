import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import csv from 'csv-parser';
import {
  initializeDatabase,
  getAllDistricts,
  getDistrictsByState,
  getStates,
  getTopImmigration,
  getTopEmigration,
  insertDistricts,
  getAlerts,
} from './db.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize database on startup
initializeDatabase().catch((err) => {
  console.error('Failed to initialize database:', err);
  process.exit(1);
});

// 🔥 ROUTES

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'Server is running', timestamp: new Date() });
});

// Get all districts
app.get('/api/districts', async (req, res) => {
  try {
    const data = await getAllDistricts();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch districts' });
  }
});

// Get districts by state
app.get('/api/districts/state/:state', async (req, res) => {
  try {
    const data = await getDistrictsByState(req.params.state);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch districts' });
  }
});

// Get all states
app.get('/api/states', async (req, res) => {
  try {
    const states = await getStates();
    res.json(states);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch states' });
  }
});

// Get top immigration districts
app.get('/api/districts/immigration/top', async (req, res) => {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 15;
    const data = await getTopImmigration(limit);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch immigration data' });
  }
});

// Get top emigration districts
app.get('/api/districts/emigration/top', async (req, res) => {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 15;
    const data = await getTopEmigration(limit);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch emigration data' });
  }
});

// Get alerts
app.get('/api/alerts', async (req, res) => {
  try {
    const alerts = await getAlerts();
    res.json(alerts);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch alerts' });
  }
});

// Load CSV data into database
app.post('/api/load-csv', async (req, res) => {
  try {
    const csvPath = path.join(process.cwd(), '../src/data/aadhaar_intelligence_final.csv');

    if (!fs.existsSync(csvPath)) {
      return res.status(404).json({ error: 'CSV file not found at ' + csvPath });
    }

    const data: any[] = [];

    fs.createReadStream(csvPath)
      .pipe(csv())
      .on('data', (row) => {
        data.push(row);
      })
      .on('end', async () => {
        try {
          await insertDistricts(data);
          res.json({ 
            success: true, 
            message: `Successfully loaded ${data.length} records`,
            count: data.length 
          });
        } catch (error) {
          res.status(500).json({ error: 'Failed to insert data: ' + error });
        }
      })
      .on('error', (error) => {
        res.status(500).json({ error: 'CSV parsing error: ' + error });
      });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load CSV' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`
  ╔════════════════════════════════════════╗
  ║   UIDAI Intelligence Backend Server    ║
  ║   🚀 Server running on port ${PORT}      ║
  ║   📊 Database: PostgreSQL              ║
  ║   🔗 http://localhost:${PORT}           ║
  ╚════════════════════════════════════════╝
  `);
});
