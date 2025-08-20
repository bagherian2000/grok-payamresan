const express = require('express');
const cors = require('cors');
const callerIdsRouter = require('./callerids-api');
const soapProxyRouter = require('./soap-proxy');
require('dotenv').config();

const app = express();
app.use(cors());  // Enable CORS for frontend access
app.use(express.json());
app.use('/api', callerIdsRouter);
app.use('/api/soap', soapProxyRouter);

// Test endpoint
app.get('/test', (req, res) => {
  res.json({ message: 'Server is running!' });
});

const port = process.env.PORT || 5001;
app.listen(port, () => console.log(`Server running on port ${port}`));