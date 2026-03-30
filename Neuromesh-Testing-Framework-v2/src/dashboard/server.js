const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.DASHBOARD_PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

/**
 * Load test results from JSON file
 */
function loadTestResults() {
  try {
    const resultsPath = path.join(__dirname, '../../test-results/results.json');
    if (fs.existsSync(resultsPath)) {
      const data = fs.readFileSync(resultsPath, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error loading test results:', error);
  }
  return null;
}

/**
 * Get test statistics
 */
function getTestStats(results) {
  if (!results || !results.suites) {
    return {
      total: 0,
      passed: 0,
      failed: 0,
      skipped: 0,
      duration: 0
    };
  }

  let total = 0;
  let passed = 0;
  let failed = 0;
  let skipped = 0;
  let duration = 0;

  const processSpecs = (specs) => {
    specs.forEach(spec => {
      spec.tests?.forEach(test => {
        total++;
        duration += test.results?.[0]?.duration || 0;
        
        const status = test.results?.[0]?.status;
        if (status === 'passed') passed++;
        else if (status === 'failed') failed++;
        else if (status === 'skipped') skipped++;
      });
      
      if (spec.suites) {
        processSpecs(spec.suites);
      }
    });
  };

  processSpecs(results.suites);

  return {
    total,
    passed,
    failed,
    skipped,
    duration: Math.round(duration)
  };
}

/**
 * API Routes
 */

// Get test results
app.get('/api/results', (req, res) => {
  const results = loadTestResults();
  if (!results) {
    return res.status(404).json({ error: 'No test results found' });
  }
  res.json(results);
});

// Get test statistics
app.get('/api/stats', (req, res) => {
  const results = loadTestResults();
  const stats = getTestStats(results);
  res.json(stats);
});

// Get test history (if available)
app.get('/api/history', (req, res) => {
  // This could be enhanced to track test history over time
  res.json({ message: 'Test history feature coming soon' });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve the dashboard
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════════════════════════╗
║                                                              ║
║   🎯 Neuromesh Testing Framework Dashboard                  ║
║                                                              ║
║   📊 Dashboard: http://localhost:${PORT}                        ║
║   🔧 API: http://localhost:${PORT}/api                          ║
║   ✅ Status: Running                                         ║
║                                                              ║
╚══════════════════════════════════════════════════════════════╝
  `);
});

module.exports = app;
