const express = require('express');
const axios = require('axios');
const xml2js = require('xml2js');
const router = express.Router();

// Helper function to create SOAP request
const createSoapRequest = (methodName, projectId) => {
  return `<?xml version="1.0" encoding="utf-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/" 
               xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" 
               xmlns:xsd="http://www.w3.org/2001/XMLSchema">
  <soap:Body>
    <${methodName} xmlns="http://tempuri.org/">
      <projectId>${projectId}</projectId>
    </${methodName}>
  </soap:Body>
</soap:Envelope>`;
};

// Helper function to get SOAPAction
const getSoapAction = (methodName) => {
  return `http://tempuri.org/${methodName}`;
};

// Resume Project - Corrected to use 'Resume' method
router.post('/resume', async (req, res) => {
  try {
    console.log('Request body:', req.body);
    const { projectId } = req.body || {};
    
    if (!projectId) {
      return res.status(400).json({ error: 'Project ID is required' });
    }

    const soapRequest = createSoapRequest('Resume', projectId);
    const soapAction = getSoapAction('Resume');

    console.log('SOAP Request:', soapRequest);
    console.log('SOAP Action:', soapAction);

    const response = await axios.post('http://10.85.66.20/wsRayaneh.asmx', soapRequest, {
      headers: {
        'Content-Type': 'text/xml; charset=utf-8',
        'SOAPAction': soapAction,
        'Accept': 'text/xml, application/xml, application/soap+xml',
        'Cache-Control': 'no-cache',
        'User-Agent': 'Node.js SOAP Client'
      },
      timeout: 30000,
    });

    console.log('SOAP Response Status:', response.status);
    console.log('SOAP Response Data:', response.data);

    // Try to parse the response
    try {
      const parser = new xml2js.Parser({ 
        explicitArray: false, 
        ignoreAttrs: true,
        trim: true
      });
      
      const result = await parser.parseStringPromise(response.data);
      
      // Check for SOAP faults
      if (result['soap:Envelope']?.['soap:Body']?.['soap:Fault']) {
        const fault = result['soap:Envelope']['soap:Body']['soap:Fault'];
        const faultMessage = fault.faultstring || fault.FaultString || 'Unknown SOAP fault';
        return res.status(400).json({ 
          error: `SOAP Fault: ${faultMessage}`,
          faultDetails: fault
        });
      }

      // Check for successful response
      const responseBody = result['soap:Envelope']?.['soap:Body'];
      if (responseBody?.ResumeResponse) {
        return res.json({ 
          success: true, 
          message: `Project ${projectId} resumed successfully`,
          data: responseBody.ResumeResponse
        });
      }

      // If we get here, the response structure is unexpected
      return res.status(500).json({ 
        error: 'Unexpected response structure from web service',
        rawResponse: response.data 
      });

    } catch (parseError) {
      console.error('XML Parse Error:', parseError);
      // Even if parsing fails, check if it contains success indicators
      if (response.data.includes('ResumeResult') || 
          response.data.includes('success') || 
          response.data.includes('true')) {
        return res.json({ 
          success: true, 
          message: `Project ${projectId} resumed successfully (raw response)`,
          rawResponse: response.data 
        });
      }
      
      return res.status(500).json({ 
        error: 'Failed to parse SOAP response',
        rawResponse: response.data 
      });
    }

  } catch (error) {
    console.error('SOAP Proxy Error Details:', {
      message: error.message,
      code: error.code,
      response: error.response?.data,
      status: error.response?.status,
    });

    if (error.response) {
      return res.status(error.response.status).json({ 
        error: `Web service returned error: ${error.response.status}`,
        details: error.response.data,
        statusText: error.response.statusText
      });
    }
    
    if (error.code === 'ECONNREFUSED') {
      return res.status(503).json({ error: 'Web service is not accessible. Please check if the service is running.' });
    }
    
    if (error.code === 'ETIMEDOUT') {
      return res.status(408).json({ error: 'Request timed out. Please try again.' });
    }
    
    if (error.code === 'ENOTFOUND') {
      return res.status(503).json({ error: 'Cannot resolve web service host. Check the URL.' });
    }
    
    return res.status(500).json({ 
      error: `Failed to resume project: ${error.message}`,
      code: error.code 
    });
  }
});

// Pause Project - Corrected to use 'Pause' method
router.post('/pause', async (req, res) => {
  try {
    console.log('Request body:', req.body);
    const { projectId } = req.body || {};
    
    if (!projectId) {
      return res.status(400).json({ error: 'Project ID is required' });
    }

    const soapRequest = createSoapRequest('Pause', projectId);
    const soapAction = getSoapAction('Pause');

    console.log('SOAP Request:', soapRequest);
    console.log('SOAP Action:', soapAction);

    const response = await axios.post('http://10.85.66.20/wsRayaneh.asmx', soapRequest, {
      headers: {
        'Content-Type': 'text/xml; charset=utf-8',
        'SOAPAction': soapAction,
        'Accept': 'text/xml, application/xml, application/soap+xml',
        'Cache-Control': 'no-cache',
        'User-Agent': 'Node.js SOAP Client'
      },
      timeout: 30000,
    });

    console.log('SOAP Response Status:', response.status);
    console.log('SOAP Response Data:', response.data);

    // Try to parse the response
    try {
      const parser = new xml2js.Parser({ 
        explicitArray: false, 
        ignoreAttrs: true,
        trim: true
      });
      
      const result = await parser.parseStringPromise(response.data);
      
      // Check for SOAP faults
      if (result['soap:Envelope']?.['soap:Body']?.['soap:Fault']) {
        const fault = result['soap:Envelope']['soap:Body']['soap:Fault'];
        const faultMessage = fault.faultstring || fault.FaultString || 'Unknown SOAP fault';
        return res.status(400).json({ 
          error: `SOAP Fault: ${faultMessage}`,
          faultDetails: fault
        });
      }

      // Check for successful response
      const responseBody = result['soap:Envelope']?.['soap:Body'];
      if (responseBody?.PauseResponse) {
        return res.json({ 
          success: true, 
          message: `Project ${projectId} paused successfully`,
          data: responseBody.PauseResponse
        });
      }

      return res.status(500).json({ 
        error: 'Unexpected response structure from web service',
        rawResponse: response.data 
      });

    } catch (parseError) {
      console.error('XML Parse Error:', parseError);
      if (response.data.includes('PauseResult') || 
          response.data.includes('success') || 
          response.data.includes('true')) {
        return res.json({ 
          success: true, 
          message: `Project ${projectId} paused successfully (raw response)`,
          rawResponse: response.data 
        });
      }
      
      return res.status(500).json({ 
        error: 'Failed to parse SOAP response',
        rawResponse: response.data 
      });
    }

  } catch (error) {
    console.error('SOAP Proxy Error Details:', error.message);
    
    if (error.response) {
      return res.status(error.response.status).json({ 
        error: `Web service returned error: ${error.response.status}`,
        details: error.response.data,
      });
    }
    
    return res.status(500).json({ 
      error: `Failed to pause project: ${error.message}`,
      code: error.code 
    });
  }
});

// Stop Project - Corrected to use 'Stop' method
router.post('/stop', async (req, res) => {
  try {
    console.log('Request body:', req.body);
    const { projectId } = req.body || {};
    
    if (!projectId) {
      return res.status(400).json({ error: 'Project ID is required' });
    }

    const soapRequest = createSoapRequest('Stop', projectId);
    const soapAction = getSoapAction('Stop');

    console.log('SOAP Request:', soapRequest);
    console.log('SOAP Action:', soapAction);

    const response = await axios.post('http://10.85.66.20/wsRayaneh.asmx', soapRequest, {
      headers: {
        'Content-Type': 'text/xml; charset=utf-8',
        'SOAPAction': soapAction,
        'Accept': 'text/xml, application/xml, application/soap+xml',
        'Cache-Control': 'no-cache',
        'User-Agent': 'Node.js SOAP Client'
      },
      timeout: 30000,
    });

    console.log('SOAP Response Status:', response.status);
    console.log('SOAP Response Data:', response.data);

    // Try to parse the response
    try {
      const parser = new xml2js.Parser({ 
        explicitArray: false, 
        ignoreAttrs: true,
        trim: true
      });
      
      const result = await parser.parseStringPromise(response.data);
      
      // Check for SOAP faults
      if (result['soap:Envelope']?.['soap:Body']?.['soap:Fault']) {
        const fault = result['soap:Envelope']['soap:Body']['soap:Fault'];
        const faultMessage = fault.faultstring || fault.FaultString || 'Unknown SOAP fault';
        return res.status(400).json({ 
          error: `SOAP Fault: ${faultMessage}`,
          faultDetails: fault
        });
      }

      // Check for successful response
      const responseBody = result['soap:Envelope']?.['soap:Body'];
      if (responseBody?.StopResponse) {
        return res.json({ 
          success: true, 
          message: `Project ${projectId} stopped successfully`,
          data: responseBody.StopResponse
        });
      }

      return res.status(500).json({ 
        error: 'Unexpected response structure from web service',
        rawResponse: response.data 
      });

    } catch (parseError) {
      console.error('XML Parse Error:', parseError);
      if (response.data.includes('StopResult') || 
          response.data.includes('success') || 
          response.data.includes('true')) {
        return res.json({ 
          success: true, 
          message: `Project ${projectId} stopped successfully (raw response)`,
          rawResponse: response.data 
        });
      }
      
      return res.status(500).json({ 
        error: 'Failed to parse SOAP response',
        rawResponse: response.data 
      });
    }

  } catch (error) {
    console.error('SOAP Proxy Error Details:', error.message);
    
    if (error.response) {
      return res.status(error.response.status).json({ 
        error: `Web service returned error: ${error.response.status}`,
        details: error.response.data,
      });
    }
    
    return res.status(500).json({ 
      error: `Failed to stop project: ${error.message}`,
      code: error.code 
    });
  }
});

module.exports = router;