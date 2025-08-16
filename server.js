const express = require('express');
const cors = require('cors');
const callerIdsRouter = require('./callerids-api');
require('dotenv').config();

const app = express();
app.use(cors());  // Enable CORS for frontend access
app.use(express.json());
app.use('/api', callerIdsRouter);

const port = process.env.PORT || 5001;
app.listen(port, () => console.log(`Server running on port ${port}`));