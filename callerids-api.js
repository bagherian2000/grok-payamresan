const sql = require('mssql');
const express = require('express');
const router = express.Router();
require('dotenv').config();

const config = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_SERVER,
  database: process.env.DB_DATABASE,
  options: {
    encrypt: false,
    trustServerCertificate: true,
    enableArithAbort: true // Add this for better error handling
  }
};

router.get('/callerids', async (req, res) => {
  let pool;
  try {
    pool = await sql.connect(config);
    let result = await pool.request().query('SELECT callerId FROM tblallcallerids');
    
    if (!result.recordset || result.recordset.length === 0) {
      return res.status(404).json({ error: 'No caller IDs found' });
    }
    
    res.json(result.recordset.map(row => ({
      callerId: row.callerId
    })));
  } catch (err) {
    console.error('SQL Error:', err.message); // Log full error
  res.status(500).json({ error: err.message }); // Send error to frontend
    console.error('Database error:', err);
    res.status(500).json({ error: 'Failed to fetch caller IDs from database' });
  } finally {
    if (pool) {
      await pool.close(); // Close the specific pool
    }
  }
});

router.get('/runningprojects', async (req, res) => {
  let pool;
  try {
    pool = await sql.connect(config);
    let result = await pool.request().query('SELECT * FROM vwStatForMainForm');

      //'SELECT  projectsId      ,telFileName      ,priority      ,strCurSendingNo      ,curTotalTels وcurTotalSended',
      //',curAnswerTels      ,curSuccess      ,totalSuccess      ,status',
      //'FROM vwStatForMainForm');
    
    if (!result.recordset || result.recordset.length === 0) {
      return res.status(404).json({ error: 'No running project found' });
    }
    
    res.json(result.recordset.map(row => ({
      runningProjects: row.runningProjects
    })));
  } catch (err) {
    console.error('SQL Error:', err.message); // Log full error
  res.status(500).json({ error: err.message }); // Send error to frontend
    console.error('Database error:', err);
    res.status(500).json({ error: 'Failed to fetch running projects  from database' });
  } finally {
    if (pool) {
      await pool.close(); // Close the specific pool
    }
  }
});

router.get('/completed-projects', async (req, res) => {
  let pool;
  try {
    pool = await sql.connect(config);
    const result = await pool.request().query(`
      SELECT 
        projectsId,
        prjName as projectName,
        CONVERT(varchar, startSendDate, 23) as startDate,
        CONVERT(varchar, startSendTime, 8) as startTime,
        CONVERT(varchar, endSendDate, 23) as endDate,
        CONVERT(varchar, endSendTime, 8) as endTime,
        status,
        totalTelInMainFile as totalNumbers,
        totalSuccess,
        telFileName,
        testNum1,
        testNum2,
        testNum3
      FROM vwLastPrj
      ORDER BY endSendDate DESC
    `);

    if (!result.recordset || result.recordset.length === 0) {
      return res.status(404).json({ message: 'No completed projects found' });
    }

    // Transform the data for frontend
    const projects = result.recordset.map(row => ({
      projectsId: row.projectsId,
      name: row.projectName,
      startSendDate: row.startDate,
      startSendTime: row.startTime,
      endSendDate: row.endDate,
      endSendTime: row.endTime,
      status: row.status,
      totalSuccess: row.totalSuccess,
      telFileName: row.telFileName,
      testNumbers: [row.testNum1, row.testNum2, row.testNum3].filter(Boolean),
      stats: {
        totalNumbers: row.totalNumbers,
        successRate: row.totalNumbers ? (row.totalSuccess / row.totalNumbers) * 100 : 0
      }
    }));

    res.json(projects);
  } catch (err) {
    console.error('Database error:', err);
    res.status(500).json({ 
      error: 'Failed to fetch completed projects',
      details: err.message 
    });
  } finally {
    if (pool) await pool.close();
  }
});
module.exports = router;