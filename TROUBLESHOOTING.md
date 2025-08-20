# Troubleshooting Guide

## Web Service Connection Issues

### 1. Resume/Pause/Stop Function Problems

**Symptoms:**
- "Failed to resume project" error
- "NetworkError when attempting to fetch resource" error
- Request timeouts
- CORS errors in browser console

**Solutions:**

1. **Backend Proxy Solution (Recommended):**
   - The application now uses a backend proxy to avoid CORS issues
   - SOAP requests are handled by the Node.js server at `http://localhost:5001/api/soap/`
   - This eliminates browser CORS restrictions

2. **Check Web Service URL:**
   - Verify `http://10.85.66.20/wsRayaneh.asmx` is accessible from the backend server
   - Test with a simple HTTP GET request

3. **SOAPAction Headers:**
   - Resume: `http://tempuri.org/ResumeProject`
   - Pause: `http://tempuri.org/PauseProject`
   - Stop: `http://tempuri.org/StopProject`

4. **Network Issues:**
   - Check firewall settings
   - Verify network connectivity to the web service server
   - Ensure the web service is running

5. **Backend Server:**
   - Make sure the Node.js server is running on port 5001
   - Check that axios is installed for SOAP requests
   - Verify the proxy endpoints are working

### 2. Database Connection Issues

**Symptoms:**
- "Failed to fetch caller IDs" error
- "Failed to fetch active projects" error
- Database connection timeouts

**Solutions:**

1. **Environment Variables:**
   Create a `.env` file in the root directory:
   ```
   DB_USER=your_username
   DB_PASSWORD=your_password
   DB_SERVER=your_server_address
   DB_DATABASE=your_database_name
   PORT=5001
   ```

2. **Database Server:**
   - Verify SQL Server is running
   - Check connection string parameters
   - Ensure user has proper permissions

3. **Network Connectivity:**
   - Test database connection from the server
   - Check firewall rules for SQL Server port (1433)

### 3. Common Error Messages

**"Request timed out":**
- Web service is slow or unavailable
- Network connectivity issues
- Increase timeout value in code (currently 30 seconds)

**"Invalid response from web service":**
- SOAP response format mismatch
- Web service method signature changed
- Check web service documentation

**"Failed to fetch caller IDs from database":**
- Database connection failed
- Table `tblallcallerids` doesn't exist
- User lacks SELECT permissions

### 4. Testing Steps

1. **Test Backend Proxy:**
   ```bash
   # Test Resume endpoint
   curl -X POST http://localhost:5001/api/soap/resume-project \
     -H "Content-Type: application/json" \
     -d '{"projectId": "test123"}'
   
   # Test Pause endpoint
   curl -X POST http://localhost:5001/api/soap/pause-project \
     -H "Content-Type: application/json" \
     -d '{"projectId": "test123"}'
   
   # Test Stop endpoint
   curl -X POST http://localhost:5001/api/soap/stop-project \
     -H "Content-Type: application/json" \
     -d '{"projectId": "test123"}'
   ```

2. **Test Direct Web Service (from backend server):**
   ```bash
   curl -X POST http://10.85.66.20/wsRayaneh.asmx \
     -H "Content-Type: text/xml; charset=utf-8" \
     -H "SOAPAction: http://tempuri.org/ResumeProject" \
     -d '<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/"><soap:Body><ResumeProject xmlns="http://tempuri.org/"><projectId>test</projectId></ResumeProject></soap:Body></soap:Envelope>'
   ```

3. **Test Database:**
   ```bash
   # Test SQL Server connection
   sqlcmd -S your_server -U your_username -P your_password -d your_database -Q "SELECT TOP 1 * FROM tblallcallerids"
   ```

4. **Check Server Logs:**
   - Review web service logs for errors
   - Check SQL Server error logs
   - Monitor network connectivity
   - Check Node.js server logs for proxy errors

### 5. Performance Optimization

1. **Connection Pooling:**
   - Database connections are properly closed
   - Consider implementing connection pooling

2. **Request Timeouts:**
   - Current timeout: 30 seconds
   - Adjust based on web service performance

3. **Error Handling:**
   - All errors are logged to console
   - User-friendly error messages displayed
   - Graceful degradation when services are unavailable
