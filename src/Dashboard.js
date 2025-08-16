import React, { useRef, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Container, Grid, Card, CardContent, Typography, TextField, 
  Button, Alert, Box, FormControlLabel, Checkbox, Table, 
  TableContainer, TableHead, TableRow, TableCell, TableBody, 
  Paper, Tabs, Tab, Chip, Avatar, Stack, LinearProgress, Select, MenuItem
} from '@mui/material';
import { TabContext, TabPanel } from '@mui/lab';
import { 
  Folder as FolderIcon,
  InsertDriveFile as FileIcon,
  Schedule as ScheduleIcon,
  CheckCircle as CheckCircleIcon,
  PlayCircleFilled as PlayIcon,
  PauseCircleFilled as PauseIcon,
  StopCircle as StopIcon,
  Refresh as RefreshIcon,
  Settings as SettingsIcon,
  ExitToApp as LogoutIcon,
  PlayArrow as PlayArrowIcon,
  Pause as PauseButtonIcon
} from '@mui/icons-material';
import { createTheme, ThemeProvider } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: { main: '#4a148c' },
    secondary: { main: '#ff6f00' },
    success: { main: '#2e7d32' },
    info: { main: '#0288d1' },
  },
});

function Dashboard() {
  const navigate = useNavigate();
  const audioRef = useRef(null);
  const [user, setUser] = useState({ username: 'Admin' });
  const [tabValue, setTabValue] = useState('settings');
  const [fileContent, setFileContent] = useState('');
  const [audioSrc, setAudioSrc] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [callerIds, setCallerIds] = useState([]);
  const [formData, setFormData] = useState({
    telFileName: '',
    haveInternalWave: false,
    internalWaveNo: '',
    fullPathWavFileName: '',
    allowableStartHour: '',
    allowableStartMinute: '',
    allowableEndHour: '',
    allowableEndMinute: '',
    desiredSendNo: '',
    thresholdNo: '',
    testRingTime: '',
    testNum1: '',
    testNum2: '',
    testNum3: '',
    callerId: '',
    mainRingTime: '',
    priority: '',
    projectId: '',
  });
  const [activeProjects, setActiveProjects] = useState([]);
  const [completedProjects, setCompletedProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const fetchCallerIds = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5001/api/callerids');
      if (!response.ok) throw new Error('Failed to fetch caller IDs');
      setCallerIds(await response.json());
      setSuccess('Caller IDs loaded successfully!');
    } catch (err) {
      setError('Failed to fetch caller IDs from database');
    } finally {
      setLoading(false);
    }
  };

  const fetchActiveProjects = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5001/api/runningprojects');
      if (!response.ok) throw new Error('Failed to fetch active projects');
      setActiveProjects(await response.json());
      setSuccess('Running projects loaded successfully!');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchCompletedProjects = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5001/api/completed-projects');
      if (!response.ok) throw new Error('Failed to fetch completed projects');
      setCompletedProjects(await response.json());
    } catch (err) {
      console.error('Error fetching completed projects:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCallerIds();
    fetchActiveProjects();
    fetchCompletedProjects();
  }, []);

  const handleLogout = () => {
    setUser(null);
    navigate('/');
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleInputChange = (event) => {
    const { name, value, type, checked } = event.target;
    const cleanedValue = name.startsWith('testNum') ? value.replace(/\D/g, '').slice(0, 11) : value;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : cleanedValue
    }));
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file?.type === 'text/plain') {
      setFormData(prev => ({ ...prev, telFileName: file.name }));
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target.result;
        setFileContent(content.substring(0, 500) + (content.length > 500 ? '...' : ''));
      };
      reader.readAsText(file);
    }
  };

  const handleWavFileChange = (event) => {
    const file = event.target.files[0];
    if (file?.name.endsWith('.wav')) {
      setFormData(prev => ({ ...prev, fullPathWavFileName: file.name }));
      setAudioSrc(URL.createObjectURL(file));
      setError('');
    } else {
      setError('Please select a .wav file');
      setFormData(prev => ({ ...prev, fullPathWavFileName: '' }));
      setAudioSrc('');
    }
  };

  const togglePlayPause = () => {
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      setSuccess('Settings saved successfully!');
    } catch (err) {
      setError('Failed to save settings. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <ThemeProvider theme={theme}>
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Card
          elevation={3}
          sx={{
            background: "linear-gradient(to bottom right, #f5f5f5, #e0e0e0)",
            borderRadius: 3,
          }}
        >
          <CardContent>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 3,
                p: 2,
                background: "linear-gradient(to right, #4a148c, #7b1fa2)",
                color: "white",
                borderRadius: 2,
              }}
            >
              <Typography variant="h4" sx={{ fontWeight: "bold" }}>
                <SettingsIcon sx={{ mr: 1, verticalAlign: "middle" }} />
                IVR Project Dashboard
              </Typography>
              <Stack direction="row" alignItems="center" spacing={2}>
                <Avatar sx={{ bgcolor: "secondary.main" }}>
                  {user.username.charAt(0).toUpperCase()}
                </Avatar>
                <Typography variant="h6">{user.username}</Typography>
                <Button
                  variant="contained"
                  color="error"
                  onClick={handleLogout}
                  startIcon={<LogoutIcon />}
                  sx={{ color: "white" }}
                >
                  Logout
                </Button>
              </Stack>
            </Box>

            <TabContext value={tabValue}>
              <Box
                sx={{
                  borderBottom: 1,
                  borderColor: "divider",
                  mb: 3,
                  "& .MuiTabs-indicator": {
                    height: 4,
                    backgroundColor: "secondary.main",
                  },
                }}
              >
                <Tabs
                  value={tabValue}
                  onChange={handleTabChange}
                  variant="fullWidth"
                  textColor="primary"
                >
                  <Tab
                    label="Project Settings"
                    value="settings"
                    icon={<SettingsIcon />}
                    iconPosition="start"
                  />
                  <Tab
                    label="Active Projects"
                    value="active"
                    icon={<PlayIcon />}
                    iconPosition="start"
                  />
                  <Tab
                    label="Completed Projects"
                    value="completed"
                    icon={<CheckCircleIcon />}
                    iconPosition="start"
                  />
                </Tabs>
              </Box>

              <TabPanel value="settings" sx={{ p: 0 }}>
                <form onSubmit={handleSubmit}>
                  <Grid container spacing={3}>
                    {/* File Configuration Section */}
                    <Grid item xs={12}>
                      <Paper elevation={2} sx={{ p: 2, bgcolor: "#f5f5f5" }}>
                        <Typography variant="h6" gutterBottom color="primary">
                          <FileIcon sx={{ mr: 1, verticalAlign: "middle" }} />
                          File Configuration
                        </Typography>
                        <Grid container spacing={2}>
                          <Grid item xs={12} md={6}>
                            <TextField
                              fullWidth
                              label="1-Tel File Name"
                              name="telFileName"
                              value={formData.telFileName}
                              InputProps={{
                                readOnly: true,
                                startAdornment: (
                                  <FolderIcon color="action" sx={{ mr: 1 }} />
                                ),
                                endAdornment: (
                                  <Button
                                    variant="contained"
                                    color="secondary"
                                    size="small"
                                    component="label"
                                    sx={{ ml: 1 }}
                                  >
                                    Browse
                                    <input
                                      type="file"
                                      hidden
                                      accept=".txt"
                                      onChange={handleFileChange}
                                    />
                                  </Button>
                                ),
                              }}
                              variant="outlined"
                            />
                          </Grid>
                          {fileContent && (
                            <Grid item xs={12}>
                              <Paper
                                variant="outlined"
                                sx={{ p: 2, bgcolor: "white" }}
                              >
                                <Typography
                                  variant="subtitle1"
                                  gutterBottom
                                  color="text.secondary"
                                >
                                  File Preview:
                                </Typography>
                                <Box
                                  sx={{
                                    p: 1,
                                    maxHeight: 150,
                                    overflow: "auto",
                                    border: "1px dashed #ccc",
                                    borderRadius: 1,
                                    bgcolor: "#fafafa",
                                  }}
                                >
                                  <Typography
                                    variant="body2"
                                    style={{
                                      whiteSpace: "pre-wrap",
                                      fontFamily: "monospace",
                                    }}
                                  >
                                    {fileContent}
                                  </Typography>
                                </Box>
                              </Paper>
                            </Grid>
                          )}
                        </Grid>
                      </Paper>
                    </Grid>

                    {/* Wave Settings Section */}
                    <Grid item xs={12}>
                      <Paper elevation={2} sx={{ p: 2, bgcolor: "#f5f5f5" }}>
                        <Typography variant="h6" gutterBottom color="primary">
                          <ScheduleIcon
                            sx={{ mr: 1, verticalAlign: "middle" }}
                          />
                          Wave Settings
                        </Typography>
                        <Grid container spacing={2}>
                          <Grid item xs={12}>
                            <FormControlLabel
                              control={
                                <Checkbox
                                  name="haveInternalWave"
                                  checked={formData.haveInternalWave}
                                  onChange={handleInputChange}
                                  color="primary"
                                />
                              }
                              label="2-Have Internal Wave"
                            />
                          </Grid>
                          {formData.haveInternalWave && (
                            <Grid item xs={12} md={6}>
                              <TextField
                                fullWidth
                                select
                                label="3-Internal Wave No"
                                name="internalWaveNo"
                                value={formData.internalWaveNo}
                                onChange={handleInputChange}
                                variant="outlined"
                              >
                                {Array.from(
                                  { length: 24 },
                                  (_, i) => 700 + i
                                ).map((num) => (
                                  <MenuItem key={num} value={num}>
                                    {num}
                                  </MenuItem>
                                ))}
                              </TextField>
                            </Grid>
                          )}
                          <Grid item xs={12} md={6}>
                            <TextField
                              fullWidth
                              label="4-Wave File Name"
                              name="fullPathWavFileName"
                              value={formData.fullPathWavFileName}
                              InputProps={{
                                readOnly: true,
                                endAdornment: (
                                  <Button
                                    variant="contained"
                                    color="secondary"
                                    size="small"
                                    component="label"
                                  >
                                    Browse
                                    <input
                                      type="file"
                                      hidden
                                      accept=".wav"
                                      onChange={handleWavFileChange}
                                    />
                                  </Button>
                                ),
                              }}
                              variant="outlined"
                            />
                            {audioSrc && (
                              <Box
                                sx={{
                                  mt: 2,
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 1,
                                }}
                              >
                                <Button
                                  variant="contained"
                                  color={isPlaying ? "secondary" : "primary"}
                                  size="small"
                                  onClick={togglePlayPause}
                                  startIcon={
                                    isPlaying ? (
                                      <PauseButtonIcon />
                                    ) : (
                                      <PlayArrowIcon />
                                    )
                                  }
                                >
                                  {isPlaying ? "Pause" : "Play"}
                                </Button>
                                <Typography
                                  variant="body2"
                                  color="text.secondary"
                                >
                                  Test WAV File
                                </Typography>
                                <audio
                                  ref={audioRef}
                                  src={audioSrc}
                                  onEnded={() => setIsPlaying(false)}
                                  style={{ display: "none" }}
                                />
                              </Box>
                            )}
                          </Grid>
                        </Grid>
                      </Paper>
                    </Grid>

                    {/* Time Settings Section */}
                    <Grid item xs={12}>
                      <Paper elevation={2} sx={{ p: 2, bgcolor: "#f5f5f5" }}>
                        <Typography variant="h6" gutterBottom color="primary">
                          <ScheduleIcon
                            sx={{ mr: 1, verticalAlign: "middle" }}
                          />
                          Time Settings
                        </Typography>
                        <Grid container spacing={3}>
                          <Grid item xs={12} md={6}>
                            <TextField
                              fullWidth
                              label="5-Allowable Start Hour"
                              name="allowableStartHour"
                              value={formData.allowableStartHour}
                              onChange={handleInputChange}
                              variant="outlined"
                              type="number"
                              inputProps={{ min: 8, max: 20 }}
                              helperText="Enter hour in 24-hour format (8-20)"
                            />
                          </Grid>
                          <Grid item xs={12} md={6}>
                            <TextField
                              fullWidth
                              label="6-Allowable Start Minute"
                              name="allowableStartMinute"
                              value={formData.allowableStartMinute}
                              onChange={handleInputChange}
                              variant="outlined"
                              type="number"
                              inputProps={{ min: 0, max: 59 }}
                              helperText="Enter minute (0-59)"
                            />
                          </Grid>
                          <Grid item xs={12} md={6}>
                            <TextField
                              fullWidth
                              label="7-Allowable End Hour"
                              name="allowableEndHour"
                              value={formData.allowableEndHour}
                              onChange={handleInputChange}
                              variant="outlined"
                              type="number"
                              inputProps={{ min: 9, max: 21 }}
                              helperText="Enter hour in 24-hour format (9-21)"
                            />
                          </Grid>
                          <Grid item xs={12} md={6}>
                            <TextField
                              fullWidth
                              label="8-Allowable End Minute"
                              name="allowableEndMinute"
                              value={formData.allowableEndMinute}
                              onChange={handleInputChange}
                              variant="outlined"
                              type="number"
                              inputProps={{ min: 0, max: 59 }}
                              helperText="Enter minute (0-59)"
                            />
                          </Grid>
                        </Grid>
                      </Paper>
                    </Grid>

                    {/* Campaign Settings Section */}
                    <Grid item xs={12}>
                      <Paper elevation={2} sx={{ p: 2, bgcolor: "#f5f5f5" }}>
                        <Typography variant="h6" gutterBottom color="primary">
                          Campaign Settings
                        </Typography>
                        <Grid container spacing={2}>
                          <Grid item xs={12} md={6}>
                            <TextField
                              fullWidth
                              label="9-Desired Send Number"
                              name="desiredSendNo"
                              value={formData.desiredSendNo}
                              onChange={handleInputChange}
                              variant="outlined"
                              type="number"
                            />
                          </Grid>
                          <Grid item xs={12} md={6}>
                            <TextField
                              fullWidth
                              label="10-Threshold Number"
                              name="thresholdNo"
                              value={formData.thresholdNo}
                              onChange={handleInputChange}
                              variant="outlined"
                              type="number"
                            />
                          </Grid>
                          <Grid item xs={12} md={6}>
                            <TextField
                              fullWidth
                              label="11-Test Ring Time"
                              name="testRingTime"
                              value={formData.testRingTime}
                              onChange={handleInputChange}
                              variant="outlined"
                              type="number"
                            />
                          </Grid>
                          <Grid item xs={12} md={6}>
                            <TextField
                              fullWidth
                              label="12-Priority"
                              name="priority"
                              value={formData.priority}
                              onChange={handleInputChange}
                              variant="outlined"
                              select
                            >
                              <MenuItem value="">Select Priority</MenuItem>
                              <MenuItem value="Low">Low</MenuItem>
                              <MenuItem value="Medium">Medium</MenuItem>
                              <MenuItem value="High">High</MenuItem>
                            </TextField>
                          </Grid>
                          <Grid item xs={12} md={4}>
                            <TextField
                              fullWidth
                              label="13-Test Number 1"
                              name="testNum1"
                              value={formData.testNum1}
                              onChange={handleInputChange}
                              variant="outlined"
                              inputProps={{ maxLength: 11 }}
                              helperText="Enter 11-digit phone number"
                            />
                          </Grid>
                          <Grid item xs={12} md={4}>
                            <TextField
                              fullWidth
                              label="14-Test Number 2"
                              name="testNum2"
                              value={formData.testNum2}
                              onChange={handleInputChange}
                              variant="outlined"
                              inputProps={{ maxLength: 11 }}
                              helperText="Enter 11-digit phone number"
                            />
                          </Grid>
                          <Grid item xs={12} md={4}>
                            <TextField
                              fullWidth
                              label="15-Test Number 3"
                              name="testNum3"
                              value={formData.testNum3}
                              onChange={handleInputChange}
                              variant="outlined"
                              inputProps={{ maxLength: 11 }}
                              helperText="Enter 11-digit phone number"
                            />
                          </Grid>
                          <Grid item xs={12} md={6}>
                            <TextField
                              fullWidth
                              select
                              label="16-Caller ID"
                              name="callerId"
                              value={formData.callerId}
                              onChange={handleInputChange}
                              variant="outlined"
                            >
                              <MenuItem value="">Select Caller ID</MenuItem>
                              {callerIds.map((caller) => (
                                <MenuItem
                                  key={caller.id}
                                  value={caller.callerId}
                                >
                                  {caller.callerId}
                                </MenuItem>
                              ))}
                            </TextField>
                          </Grid>
                          <Grid item xs={12} md={6}>
                            <TextField
                              fullWidth
                              label="17-Main Ring Time"
                              name="mainRingTime"
                              value={formData.mainRingTime}
                              onChange={handleInputChange}
                              variant="outlined"
                              type="number"
                            />
                          </Grid>
                        </Grid>
                      </Paper>
                    </Grid>

                    {/* Project Controls Section */}
                    <Grid item xs={12}>
                      <Paper elevation={2} sx={{ p: 2, bgcolor: '#f5f5f5' }}>
                        <Typography variant="h6" gutterBottom color="primary">
                          Project Controls
                        </Typography>
                        <Grid container spacing={2}>
                          <Grid item xs={12} md={6}>
                            <TextField
                              fullWidth
                              label="18-Project ID"
                              name="projectId"
                              value={formData.projectId}
                              onChange={handleInputChange}
                              variant="outlined"
                              error={!formData.projectId && error.includes('Project ID')}
                              helperText={!formData.projectId && error.includes('Project ID') ? 'Project ID is required' : ''}
                            />
                          </Grid>
                          <Grid item xs={12}>
                            <Stack direction="row" spacing={2} sx={{ flexWrap: 'wrap', gap: 1 }}>
                              <Button
                                variant="contained"
                                color="success"
                                startIcon={<PlayIcon />}
                                disabled={loading}
                                onClick={async () => {
                                  if (!formData.projectId) {
                                    setError('Project ID cannot be empty for resuming a project');
                                    return;
                                  }
                                  setError('');
                                  setLoading(true);
                                  try {
                                    const soapRequest = `
                                      <soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema">
                                        <soap:Body>
                                          <ResumeProject xmlns="http://tempuri.org/">
                                            <projectId>${formData.projectId}</projectId>
                                          </ResumeProject>
                                        </soap:Body>
                                      </soap:Envelope>`;
                                    const response = await fetch('http://10.85.66.20/wsRayaneh.asmx', {
                                      method: 'POST',
                                      headers: {
                                        'Content-Type': 'text/xml; charset=utf-8',
                                        'SOAPAction': 'http://tempuri.org/ResumeProject',
                                      },
                                      body: soapRequest,
                                    });
                                    const text = await response.text();
                                    console.log('Resume response:', text);
                                    const parser = new DOMParser();
                                    const xmlDoc = parser.parseFromString(text, 'text/xml');
                                    const fault = xmlDoc.getElementsByTagName('soap:Fault')[0];
                                    if (fault) {
                                      const faultString = xmlDoc.getElementsByTagName('faultstring')[0]?.textContent || 'Unknown error from web service';
                                      throw new Error(faultString);
                                    }
                                    if (!response.ok) throw new Error('Failed to resume project');
                                    setSuccess(`Project ${formData.projectId} resumed successfully!`);
                                    fetchActiveProjects(); // Refresh active projects
                                  } catch (err) {
                                    setError(`Failed to resume project: ${err.message}`);
                                    console.error('Resume error:', err.message);
                                  } finally {
                                    setLoading(false);
                                  }
                                }}
                              >
                                Resume
                              </Button>
                              <Button
                                variant="contained"
                                color="warning"
                                startIcon={<PauseIcon />}
                                disabled={loading}
                                onClick={async () => {
                                  if (!formData.projectId) {
                                    setError('Project ID cannot be empty for pausing a project');
                                    return;
                                  }
                                  setError('');
                                  setLoading(true);
                                  try {
                                    const soapRequest = `
                                      <soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema">
                                        <soap:Body>
                                          <PauseProject xmlns="http://tempuri.org/">
                                            <projectId>${formData.projectId}</projectId>
                                          </PauseProject>
                                        </soap:Body>
                                      </soap:Envelope>`;
                                    const response = await fetch('http://10.85.66.20/wsRayaneh.asmx', {
                                      method: 'POST',
                                      headers: {
                                        'Content-Type': 'text/xml; charset=utf-8',
                                        'SOAPAction': 'http://tempuri.org/PauseProject',
                                      },
                                      body: soapRequest,
                                    });
                                    const text = await response.text();
                                    console.log('Pause response:', text);
                                    const parser = new DOMParser();
                                    const xmlDoc = parser.parseFromString(text, 'text/xml');
                                    const fault = xmlDoc.getElementsByTagName('soap:Fault')[0];
                                    if (fault) {
                                      const faultString = xmlDoc.getElementsByTagName('faultstring')[0]?.textContent || 'Unknown error from web service';
                                      throw new Error(faultString);
                                    }
                                    if (!response.ok) throw new Error('Failed to pause project');
                                    setSuccess(`Project ${formData.projectId} paused successfully!`);
                                    fetchActiveProjects(); // Refresh active projects
                                  } catch (err) {
                                    setError(`Failed to pause project: ${err.message}`);
                                    console.error('Pause error:', err.message);
                                  } finally {
                                    setLoading(false);
                                  }
                                }}
                              >
                                Pause
                              </Button>
                              <Button
                                variant="contained"
                                color="error"
                                startIcon={<StopIcon />}
                                disabled={loading}
                                onClick={async () => {
                                  if (!formData.projectId) {
                                    setError('Project ID cannot be empty for stopping a project');
                                    return;
                                  }
                                  setError('');
                                  setLoading(true);
                                  try {
                                    const soapRequest = `
                                      <soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema">
                                        <soap:Body>
                                          <StopProject xmlns="http://tempuri.org/">
                                            <projectId>${formData.projectId}</projectId>
                                          </StopProject>
                                        </soap:Body>
                                      </soap:Envelope>`;
                                    const response = await fetch('http://10.85.66.20/wsRayaneh.asmx', {
                                      method: 'POST',
                                      headers: {
                                        'Content-Type': 'text/xml; charset=utf-8',
                                        'SOAPAction': 'http://tempuri.org/StopProject',
                                      },
                                      body: soapRequest,
                                    });
                                    const text = await response.text();
                                    console.log('Stop response:', text);
                                    const parser = new DOMParser();
                                    const xmlDoc = parser.parseFromString(text, 'text/xml');
                                    const fault = xmlDoc.getElementsByTagName('soap:Fault')[0];
                                    if (fault) {
                                      const faultString = xmlDoc.getElementsByTagName('faultstring')[0]?.textContent || 'Unknown error from web service';
                                      throw new Error(faultString);
                                    }
                                    if (!response.ok) throw new Error('Failed to stop project');
                                    setSuccess(`Project ${formData.projectId} stopped successfully!`);
                                    fetchActiveProjects(); // Refresh active projects
                                    fetchCompletedProjects(); // Refresh completed projects
                                  } catch (err) {
                                    setError(`Failed to stop project: ${err.message}`);
                                    console.error('Stop error:', err.message);
                                  } finally {
                                    setLoading(false);
                                  }
                                }}
                              >
                                Stop
                              </Button>
                              <Button
                                variant="outlined"
                                startIcon={<RefreshIcon />}
                                onClick={fetchActiveProjects}
                                disabled={loading}
                              >
                                Refresh
                              </Button>
                            </Stack>
                          </Grid>
                        </Grid>
                      </Paper>
                    </Grid>

                    {/* Form Submission Section */}
                    <Grid item xs={12}>
                      {loading && (
                        <LinearProgress color="secondary" sx={{ my: 2 }} />
                      )}
                      {success && (
                        <Alert severity="success" sx={{ mb: 2 }}>
                          {success}
                        </Alert>
                      )}
                      {error && (
                        <Alert severity="error" sx={{ mb: 2 }}>
                          {error}
                        </Alert>
                      )}
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "flex-end",
                          gap: 2,
                        }}
                      >
                        <Button
                          variant="contained"
                          color="primary"
                          type="submit"
                          disabled={loading}
                          size="large"
                          sx={{ px: 4 }}
                        >
                          {loading ? "Saving..." : "Save Settings"}
                        </Button>
                      </Box>
                    </Grid>
                  </Grid>
                </form>
              </TabPanel>

              {/* Active Projects Tab */}
              <TabPanel value="active" sx={{ p: 0 }}>
                <Paper elevation={2} sx={{ p: 3 }}>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      mb: 3,
                    }}
                  >
                    <Typography variant="h5" gutterBottom color="primary">
                      <PlayIcon sx={{ mr: 1, verticalAlign: "middle" }} />
                      Active Projects
                    </Typography>
                    <Button
                      variant="outlined"
                      startIcon={<RefreshIcon />}
                      onClick={fetchActiveProjects}
                      disabled={loading}
                    >
                      Refresh
                    </Button>
                  </Box>
                  <TableContainer component={Paper} sx={{ maxHeight: 500 }}>
                    <Table stickyHeader>
                      <TableHead>
                        <TableRow
                          sx={{
                            "& th": {
                              fontWeight: "bold",
                              bgcolor: "primary.main",
                              color: "white",
                            },
                          }}
                        >
                          <TableCell>Status</TableCell>
                          <TableCell>Progress</TableCell>
                          <TableCell>Success Rate</TableCell>
                          <TableCell>Answered</TableCell>
                          <TableCell>Sent/Total</TableCell>
                          <TableCell>Priority</TableCell>
                          <TableCell>File</TableCell>
                          <TableCell>Project ID</TableCell>
                          <TableCell>User</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {activeProjects.length > 0 ? (
                          activeProjects.map((row) => (
                            <TableRow key={row.projectsId} hover>
                              <TableCell>
                                <Chip
                                  label={row.status}
                                  color={
                                    row.status === "Active"
                                      ? "success"
                                      : "warning"
                                  }
                                  variant="outlined"
                                />
                              </TableCell>
                              <TableCell>
                                <LinearProgress
                                  variant="determinate"
                                  value={
                                    (row.curTotalSended / row.curTotalTels) *
                                    100
                                  }
                                  color={
                                    (row.curTotalSended / row.curTotalTels) *
                                      100 >
                                    75
                                      ? "success"
                                      : (row.curTotalSended /
                                          row.curTotalTels) *
                                          100 >
                                        50
                                      ? "info"
                                      : "secondary"
                                  }
                                  sx={{ mb: 0.5 }}
                                />
                                <Typography variant="caption">
                                  {Math.round(
                                    (row.curTotalSended / row.curTotalTels) *
                                      100
                                  )}
                                  %
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <Box
                                  sx={{ display: "flex", alignItems: "center" }}
                                >
                                  {row.curSuccess} / {row.totalSuccess}
                                  <Typography
                                    variant="caption"
                                    sx={{ ml: 1, color: "text.secondary" }}
                                  >
                                    (
                                    {row.totalSuccess > 0
                                      ? Math.round(
                                          (row.curSuccess / row.totalSuccess) *
                                            100
                                        )
                                      : 0}
                                    %)
                                  </Typography>
                                </Box>
                              </TableCell>
                              <TableCell>{row.curAnswerTels}</TableCell>
                              <TableCell>
                                {row.curTotalSended} / {row.curTotalTels}
                              </TableCell>
                              <TableCell>
                                <Chip
                                  label={row.priority}
                                  color={
                                    row.priority === "High"
                                      ? "error"
                                      : row.priority === "Medium"
                                      ? "warning"
                                      : "default"
                                  }
                                  size="small"
                                />
                              </TableCell>
                              <TableCell>
                                <Chip
                                  icon={<FileIcon />}
                                  label={row.telFileName}
                                  variant="outlined"
                                  size="small"
                                />
                              </TableCell>
                              <TableCell>{row.projectsId}</TableCell>
                              <TableCell>{row.userName}</TableCell>
                            </TableRow>
                          ))
                        ) : (
                          <TableRow>
                            <TableCell
                              colSpan={9}
                              align="center"
                              sx={{ py: 4 }}
                            >
                              {loading
                                ? "Loading projects..."
                                : "No active projects found"}
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Paper>
              </TabPanel>

              {/* Completed Projects Tab */}
              <TabPanel value="completed" sx={{ p: 0 }}>
                <Paper elevation={2} sx={{ p: 3 }}>
                  <Typography
                    variant="h5"
                    gutterBottom
                    color="primary"
                    sx={{ mb: 3 }}
                  >
                    <CheckCircleIcon sx={{ mr: 1, verticalAlign: "middle" }} />
                    Completed Projects
                  </Typography>
                  <TableContainer component={Paper} sx={{ maxHeight: 500 }}>
                    <Table stickyHeader>
                      <TableHead>
                        <TableRow
                          sx={{
                            "& th": {
                              fontWeight: "bold",
                              bgcolor: "primary.main",
                              color: "white",
                            },
                          }}
                        >
                          <TableCell>Status</TableCell>
                          <TableCell>Project Name</TableCell>
                          <TableCell>Start Date</TableCell>
                          <TableCell>Start Time</TableCell>
                          <TableCell>End Date</TableCell>
                          <TableCell>End Time</TableCell>
                          <TableCell>Success Rate</TableCell>
                          <TableCell>Project ID</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {completedProjects.length > 0 ? (
                          completedProjects.map((row) => (
                            <TableRow key={row.projectsId} hover>
                              <TableCell>
                                <Chip label={row.status} color="success" icon={<CheckCircleIcon />} />
                              </TableCell>
                              <TableCell>
                                <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
                                  {row.name}
                                </Typography>
                              </TableCell>
                              <TableCell>{row.startSendDate || 'N/A'}</TableCell>
                              <TableCell>{row.startSendTime || 'N/A'}</TableCell>
                              <TableCell>{row.endSendDate || 'N/A'}</TableCell>
                              <TableCell>{row.endSendTime || 'N/A'}</TableCell>
                              <TableCell>{row.totalSuccess}</TableCell>
                              <TableCell>
                                <Chip label={row.projectsId} color="info" size="small" />
                              </TableCell>
                            </TableRow>
                          ))
                        ) : (
                          <TableRow>
                            <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                              {loading ? 'Loading projects...' : 'No completed projects found'}
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Paper>
              </TabPanel>
            </TabContext>
          </CardContent>
        </Card>
      </Container>
    </ThemeProvider>
  );
}

export default Dashboard;