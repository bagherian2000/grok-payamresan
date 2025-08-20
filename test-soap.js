const axios = require('axios');

async function testSoapProxy() {
  try {
    console.log('Testing SOAP Proxy...');
    
    // Test resume project
    const response = await axios.post('http://localhost:5001/api/soap/resume-project', {
      projectId: 'test123'
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Resume Project Response:', response.data);
    
  } catch (error) {
    console.error('Error testing SOAP proxy:', error.response?.data || error.message);
  }
}

testSoapProxy();
