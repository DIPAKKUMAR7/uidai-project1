import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '5432'),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

// Initialize database and create table if not exists
export const initializeDatabase = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS districts (
        id SERIAL PRIMARY KEY,
        state TEXT,
        district TEXT,
        age_18_greater FLOAT,
        demo_age_17_ INTEGER,
        bio_age_17_ FLOAT,
        activity_index FLOAT,
        migration_signal_score FLOAT,
        absolute_change FLOAT,
        urban_pressure_score FLOAT,
        concentration_ratio FLOAT,
        net_flow FLOAT,
        net_flow_percentage FLOAT,
        trend TEXT,
        normalized_migration FLOAT,
        normalized_pressure FLOAT,
        normalized_activity FLOAT,
        composite_intelligence_score FLOAT,
        priority_level TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('✅ Database table initialized');
  } catch (error) {
    console.error('❌ Database initialization error:', error);
    throw error;
  }
};

// Query all districts
export const getAllDistricts = async () => {
  try {
    const result = await pool.query('SELECT * FROM districts ORDER BY state, district');
    return result.rows;
  } catch (error) {
    console.error('Query error:', error);
    throw error;
  }
};

// Query districts by state
export const getDistrictsByState = async (state: string) => {
  try {
    const result = await pool.query(
      'SELECT * FROM districts WHERE state = $1 ORDER BY district',
      [state]
    );
    return result.rows;
  } catch (error) {
    console.error('Query error:', error);
    throw error;
  }
};

// Get unique states
export const getStates = async () => {
  try {
    const result = await pool.query('SELECT DISTINCT state FROM districts ORDER BY state');
    return result.rows.map((row: any) => row.state);
  } catch (error) {
    console.error('Query error:', error);
    throw error;
  }
};

// Get top immigration districts
export const getTopImmigration = async (limit = 15) => {
  try {
    const result = await pool.query(
      'SELECT * FROM districts WHERE net_flow > 0 ORDER BY net_flow DESC LIMIT $1',
      [limit]
    );
    return result.rows;
  } catch (error) {
    console.error('Query error:', error);
    throw error;
  }
};

// Get top emigration districts
export const getTopEmigration = async (limit = 15) => {
  try {
    const result = await pool.query(
      'SELECT * FROM districts WHERE net_flow < 0 ORDER BY net_flow ASC LIMIT $1',
      [limit]
    );
    return result.rows;
  } catch (error) {
    console.error('Query error:', error);
    throw error;
  }
};

// Insert districts from CSV data
export const insertDistricts = async (data: any[]) => {
  try {
    // Clear existing data
    await pool.query('TRUNCATE TABLE districts');

    for (const row of data) {
      await pool.query(
        `INSERT INTO districts (
          state, district,
          age_18_greater, demo_age_17_, bio_age_17_,
          activity_index, migration_signal_score, absolute_change,
          urban_pressure_score, concentration_ratio,
          net_flow, net_flow_percentage,
          trend,
          normalized_migration, normalized_pressure, normalized_activity,
          composite_intelligence_score, priority_level
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)`,
        [
          row.state,
          row.district,
          parseFloat(row.age_18_greater) || 0,
          parseInt(row.demo_age_17_) || 0,
          parseFloat(row.bio_age_17_) || 0,
          parseFloat(row.activity_index) || 0,
          parseFloat(row.migration_signal_score) || 0,
          parseFloat(row.absolute_change) || 0,
          parseFloat(row.urban_pressure_score) || 0,
          parseFloat(row.concentration_ratio) || 0,
          parseFloat(row.net_flow) || 0,
          parseFloat(row.net_flow_percentage) || 0,
          row.trend || '',
          parseFloat(row.normalized_migration) || 0,
          parseFloat(row.normalized_pressure) || 0,
          parseFloat(row.normalized_activity) || 0,
          parseFloat(row.composite_intelligence_score) || 0,
          row.priority_level || 'LOW',
        ]
      );
    }
    console.log(`✅ Inserted ${data.length} districts into database`);
  } catch (error) {
    console.error('Insert error:', error);
    throw error;
  }
};

// Get alerts data
export const getAlerts = async () => {
  try {
    // Immigration alerts
    const immigration = await pool.query(
      `SELECT state, district, migration_signal_score, net_flow 
       FROM districts 
       WHERE migration_signal_score > 0.8 AND net_flow > 0
       ORDER BY migration_signal_score DESC
       LIMIT 50`
    );

    // Emigration alerts
    const emigration = await pool.query(
      `SELECT state, district, migration_signal_score, net_flow 
       FROM districts 
       WHERE migration_signal_score > 0.6 AND net_flow < 0
       ORDER BY migration_signal_score DESC
       LIMIT 50`
    );

    // Urban pressure alerts
    const urbanPressure = await pool.query(
      `SELECT state, district, urban_pressure_score, activity_index 
       FROM districts 
       WHERE urban_pressure_score > 0.7
       ORDER BY urban_pressure_score DESC
       LIMIT 50`
    );

    return {
      immigration: immigration.rows,
      emigration: emigration.rows,
      urbanPressure: urbanPressure.rows,
    };
  } catch (error) {
    console.error('Alert query error:', error);
    throw error;
  }
};

export default pool;
