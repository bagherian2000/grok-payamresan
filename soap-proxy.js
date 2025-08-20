const express = require('express');
const axios = require('axios');
const router = express.Router();

// SOAP Web Service Proxy
router.post('/resume-project', async (req, res) => {
  try {
    console.log('Request body:', req.body);
    const { projectId } = req.body || {};
    
    if (!projectId) {
      return res.status(400).json({ error: 'Project ID is required' });
    }

    const soapRequest = `
      <soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema">
        <soap:Body>
          <ResumeProject xmlns="http://tempuri.org/">
            <projectId>${projectId}</projectId>
          </ResumeProject>
        </soap:Body>
      </soap:Envelope>`;

    const response = await axios.post('http://10.85.66.20/wsRayaneh.asmx', soapRequest, {
      headers: {
        'Content-Type': 'text/xml; charset=utf-8',
        'SOAPAction': 'http://tempuri.org/Resume',
        'Accept': 'text/xml, application/xml, application/soap+xml',
        'Cache-Control': 'no-cache',
      },
      timeout: 30000,
    });

    // Parse the SOAP response
    const responseText = response.data;
    
    // Check for SOAP faults
    if (responseText.includes('<soap:Fault>')) {
      const faultMatch = responseText.match(/<faultstring>(.*?)<\/faultstring>/);
      const faultMessage = faultMatch ? faultMatch[1] : 'Unknown SOAP fault';
      return res.status(400).json({ error: faultMessage });
    }

    // Check for successful response
    if (responseText.includes('<ResumeProjectResult>')) {
      return res.json({ success: true, message: `Project ${projectId} resumed successfully` });
    }

    return res.status(500).json({ error: 'Invalid response from web service' });

  } catch (error) {
    console.error('SOAP Proxy Error:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      return res.status(503).json({ error: 'Web service is not accessible. Please check if the service is running.' });
    }
    
    if (error.code === 'ETIMEDOUT') {
      return res.status(408).json({ error: 'Request timed out. Please try again.' });
    }
    
    return res.status(500).json({ error: `Failed to resume project: ${error.message}` });
  }
});

router.post('/pause-project', async (req, res) => {
  try {
    const { projectId } = req.body;
    
    if (!projectId) {
      return res.status(400).json({ error: 'Project ID is required' });
    }

    const soapRequest = `
      <soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema">
        <soap:Body>
          <PauseProject xmlns="http://tempuri.org/">
            <projectId>${projectId}</projectId>
          </PauseProject>
        </soap:Body>
      </soap:Envelope>`;

    const response = await axios.post('http://10.85.66.20/wsRayaneh.asmx', soapRequest, {
      headers: {
        'Content-Type': 'text/xml; charset=utf-8',
        'SOAPAction': 'http://tempuri.org/Pause',
        'Accept': 'text/xml, application/xml, application/soap+xml',
        'Cache-Control': 'no-cache',
      },
      timeout: 30000,
    });

    const responseText = response.data;
    
    if (responseText.includes('<soap:Fault>')) {
      const faultMatch = responseText.match(/<faultstring>(.*?)<\/faultstring>/);
      const faultMessage = faultMatch ? faultMatch[1] : 'Unknown SOAP fault';
      return res.status(400).json({ error: faultMessage });
    }

    if (responseText.includes('<PauseProjectResult>')) {
      return res.json({ success: true, message: `Project ${projectId} paused successfully` });
    }

    return res.status(500).json({ error: 'Invalid response from web service' });

  } catch (error) {
    console.error('SOAP Proxy Error:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      return res.status(503).json({ error: 'Web service is not accessible. Please check if the service is running.' });
    }
    
    if (error.code === 'ETIMEDOUT') {
      return res.status(408).json({ error: 'Request timed out. Please try again.' });
    }
    
    return res.status(500).json({ error: `Failed to pause project: ${error.message}` });
  }
});

router.post('/stop-project', async (req, res) => {
  try {
    const { projectId } = req.body;
    
    if (!projectId) {
      return res.status(400).json({ error: 'Project ID is required' });
    }

    const soapRequest = `
      <soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema">
        <soap:Body>
          <StopProject xmlns="http://tempuri.org/">
            <projectId>${projectId}</projectId>
          </StopProject>
        </soap:Body>
      </soap:Envelope>`;

    const response = await axios.post('http://10.85.66.20/wsRayaneh.asmx', soapRequest, {
      headers: {
        'Content-Type': 'text/xml; charset=utf-8',
        'SOAPAction': 'http://tempuri.org/Stop',
        'Accept': 'text/xml, application/xml, application/soap+xml',
        'Cache-Control': 'no-cache',
      },
      timeout: 30000,
    });

    const responseText = response.data;
    
    if (responseText.includes('<soap:Fault>')) {
      const faultMatch = responseText.match(/<faultstring>(.*?)<\/faultstring>/);
      const faultMessage = faultMatch ? faultMatch[1] : 'Unknown SOAP fault';
      return res.status(400).json({ error: faultMessage });
    }

    if (responseText.includes('<StopProjectResult>')) {
      return res.json({ success: true, message: `Project ${projectId} stopped successfully` });
    }

    return res.status(500).json({ error: 'Invalid response from web service' });

  } catch (error) {
    console.error('SOAP Proxy Error:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      return res.status(503).json({ error: 'Web service is not accessible. Please check if the service is running.' });
    }
    
    if (error.code === 'ETIMEDOUT') {
      return res.status(408).json({ error: 'Request timed out. Please try again.' });
    }
    
    return res.status(500).json({ error: `Failed to stop project: ${error.message}` });
  }
});

module.exports = router;
