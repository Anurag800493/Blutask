import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  FormControlLabel,
  Checkbox,
  Radio,
  RadioGroup,
  FormLabel,
} from '@mui/material';
import {
  ArrowBack,
  Send,
  Work,
} from '@mui/icons-material';
import { addJob } from '../../store/slices/jobsSlice';

const PostJob = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    projectName: '',
    accountName: '',
    taskDetails: '',
    deadline: '',
    deadlineUnit: 'months',
    technology: '',
    skillsRequired: '',
    isResearch: false,
    complexity: 'moderate', // Add complexity field with default value
  });

  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [jobId, setJobId] = useState('');

  const accounts = ['Banking', 'Healthcare', 'Retail', 'Insurance', 'Manufacturing', 'Telecom'];
  const technologies = ['React', 'Java', 'Python', 'AWS', 'Azure', '.NET', 'Angular', 'Node.js', 'MongoDB', 'SQL'];

  const handleChange = (e) => {
    const { name, value, checked } = e.target;
    setFormData({
      ...formData,
      [name]: name === 'isResearch' ? checked : value,
    });
    // Clear error for this field
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.projectName.trim()) {
      newErrors.projectName = 'Project name is required';
    }
    if (!formData.accountName) {
      newErrors.accountName = 'Account name is required';
    }
    if (!formData.taskDetails.trim()) {
      newErrors.taskDetails = 'Task details are required';
    }
    if (!formData.deadline || formData.deadline <= 0) {
      newErrors.deadline = 'Valid deadline is required';
    }
    if (!formData.technology.trim()) {
      newErrors.technology = 'Technology is required';
    }
    if (!formData.skillsRequired.trim()) {
      newErrors.skillsRequired = 'Skills required is required';
    }
    if (!formData.complexity) {
      newErrors.complexity = 'Task complexity is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const newJobId = `Blutask${String(Math.floor(Math.random() * 90000) + 10000)}`;
    
    // Calculate points based on complexity
    const complexityPoints = {
      'very_complex': 100,
      'complex': 50,
      'moderate': 25
    };
    
    const jobData = {
      projectName: formData.projectName,
      projectManagerName: user.name,
      projectManagerId: user.id,
      projectManagerEmail: user.email,
      accountName: formData.accountName,
      taskDetails: formData.taskDetails,
      deadline: `${formData.deadline} ${formData.deadlineUnit}`,
      technology: formData.technology,
      skillsRequired: formData.skillsRequired,
      isResearch: formData.isResearch,
      complexity: formData.complexity,
      points: complexityPoints[formData.complexity],
    };

    dispatch(addJob(jobData));
    setJobId(newJobId);
    setSubmitted(true);
  };

  const handleReset = () => {
    setFormData({
      projectName: '',
      accountName: '',
      taskDetails: '',
      deadline: '',
      deadlineUnit: 'months',
      technology: '',
      skillsRequired: '',
      isResearch: false,
      complexity: 'moderate',
    });
    setErrors({});
    setSubmitted(false);
    setJobId('');
  };

  if (submitted) {
    return (
      <Box>
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Work sx={{ fontSize: 60, color: 'success.main', mb: 2 }} />
          <Typography variant="h4" gutterBottom>
            Job Posted Successfully!
          </Typography>
          <Typography variant="body1" color="text.secondary" paragraph>
            Your job has been posted with ID: <strong>{jobId}</strong>
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            Employees can now view and apply for this position.
          </Typography>
          <Box sx={{ mt: 3 }}>
            <Button
              variant="contained"
              onClick={handleReset}
              sx={{ mr: 2 }}
            >
              Post Another Job
            </Button>
            <Button
              variant="outlined"
              onClick={() => navigate('/pm/dashboard')}
            >
              Back to Dashboard
            </Button>
          </Box>
        </Paper>
      </Box>
    );
  }

  return (
    <Box>
      <Button
        startIcon={<ArrowBack />}
        onClick={() => navigate('/pm/dashboard')}
        sx={{ mb: 2 }}
      >
        Back to Dashboard
      </Button>

      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom>
          Post a New Job
        </Typography>
        
        <Typography variant="body1" color="text.secondary" paragraph>
          Fill in the details below to create a new job posting
        </Typography>

        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Project Name *"
                name="projectName"
                value={formData.projectName}
                onChange={handleChange}
                error={!!errors.projectName}
                helperText={errors.projectName}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth error={!!errors.accountName}>
                <InputLabel>Account Name *</InputLabel>
                <Select
                  name="accountName"
                  value={formData.accountName}
                  onChange={handleChange}
                  label="Account Name *"
                >
                  {accounts.map(account => (
                    <MenuItem key={account} value={account}>
                      {account}
                    </MenuItem>
                  ))}
                </Select>
                {errors.accountName && (
                  <Typography variant="caption" color="error" sx={{ mt: 1 }}>
                    {errors.accountName}
                  </Typography>
                )}
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Task Details *"
                name="taskDetails"
                value={formData.taskDetails}
                onChange={handleChange}
                error={!!errors.taskDetails}
                helperText={errors.taskDetails || "Provide detailed description of the project and tasks"}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Deadline *"
                    name="deadline"
                    value={formData.deadline}
                    onChange={handleChange}
                    error={!!errors.deadline}
                    helperText={errors.deadline}
                    inputProps={{ min: 1 }}
                  />
                </Grid>
                <Grid item xs={6}>
                  <FormControl fullWidth>
                    <InputLabel>Unit</InputLabel>
                    <Select
                      name="deadlineUnit"
                      value={formData.deadlineUnit}
                      onChange={handleChange}
                      label="Unit"
                    >
                      <MenuItem value="days">Days</MenuItem>
                      <MenuItem value="weeks">Weeks</MenuItem>
                      <MenuItem value="months">Months</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Technology & Skills *"
                name="technology"
                value={formData.technology}
                onChange={handleChange}
                error={!!errors.technology}
                helperText={errors.technology || "e.g., React, Node.js, Python"}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Skills Required *"
                name="skillsRequired"
                value={formData.skillsRequired}
                onChange={handleChange}
                error={!!errors.skillsRequired}
                helperText={errors.skillsRequired || "Describe the skills and experience required"}
              />
            </Grid>

            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.isResearch}
                    onChange={handleChange}
                    name="isResearch"
                  />
                }
                label="This is a research project"
              />
            </Grid>

            <Grid item xs={12}>
              <FormControl component="fieldset" error={!!errors.complexity}>
                <FormLabel component="legend">Task Complexity *</FormLabel>
                <RadioGroup
                  row
                  name="complexity"
                  value={formData.complexity}
                  onChange={handleChange}
                >
                  <FormControlLabel 
                    value="very_complex" 
                    control={<Radio />} 
                    label={
                      <Box>
                        <Typography variant="body1">Very Complex</Typography>
                        <Typography variant="caption" color="text.secondary">100 points</Typography>
                      </Box>
                    }
                  />
                  <FormControlLabel 
                    value="complex" 
                    control={<Radio />} 
                    label={
                      <Box>
                        <Typography variant="body1">Complex</Typography>
                        <Typography variant="caption" color="text.secondary">50 points</Typography>
                      </Box>
                    }
                  />
                  <FormControlLabel 
                    value="moderate" 
                    control={<Radio />} 
                    label={
                      <Box>
                        <Typography variant="body1">Moderate</Typography>
                        <Typography variant="caption" color="text.secondary">25 points</Typography>
                      </Box>
                    }
                  />
                </RadioGroup>
                {errors.complexity && (
                  <Typography variant="caption" color="error">
                    {errors.complexity}
                  </Typography>
                )}
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <Alert severity="info">
                <Typography variant="body2">
                  <strong>Project Manager Details:</strong><br />
                  Name: {user?.name}<br />
                  Employee ID: {user?.id}<br />
                  Email: {user?.email}
                </Typography>
              </Alert>
            </Grid>

            <Grid item xs={12}>
              <Button
                type="submit"
                variant="contained"
                size="large"
                startIcon={<Send />}
                sx={{ mr: 2 }}
              >
                Submit Job
              </Button>
              <Button
                variant="outlined"
                size="large"
                onClick={handleReset}
              >
                Clear Form
              </Button>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Box>
  );
};

export default PostJob; 