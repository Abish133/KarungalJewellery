const express = require('express');
const cors = require('cors');
const path = require('path');
const Logger = require('./utils/logger');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 8000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(require('./middleware/audit').audit);

// Load routes dynamically
const fs = require('fs');
fs.readdirSync('./routes/').forEach((file) => {
  if (file.endsWith('.js')) {
    const routePath = '/api/' + file.split('.')[0];
    const routeModule = require('./routes/' + file);
    app.use(routePath, routeModule);
    Logger.info(`API route loaded: ${routePath}`);
  }
});

// 404 handler
app.use((req, res) => {
  Logger.warn(`Endpoint not found: ${req.originalUrl}`);
  res.status(404).json({ message: 'Endpoint not found' });
});

// Error handler
app.use((err, req, res, next) => {
  Logger.error(`Error: ${err.message}`);
  res.status(err.status || 500).json({
    status: 'error',
    message: err.message || 'Internal Server Error'
  });
});

// Start server
app.listen(PORT, () => {
  Logger.info(`Server running on port ${PORT}`);
  console.log(`Server running on port ${PORT}`);
  // daily customer reminders (dues, scheme instalments, loans, orders ready, wishes)
  require('./utils/reminders').startScheduler();
});

module.exports = app;
