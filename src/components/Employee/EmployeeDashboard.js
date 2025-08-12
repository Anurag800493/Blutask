import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  TextField,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  Pagination,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Paper,
  LinearProgress,
  Avatar,
} from '@mui/material';
import {
  Search,
  AccessTime,
  Business,
  Person,
  Computer,
  Science,
  EmojiEvents,
  Speed,
  TrendingUp,
  Psychology,
} from '@mui/icons-material';

const EmployeeDashboard = () => {
  const navigate = useNavigate();
  const { jobs } = useSelector((state) => state.jobs);
  const { applications } = useSelector((state) => state.applications);
  const { user } = useSelector((state) => state.auth);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [filterAccount, setFilterAccount] = useState('');
  const [filterTechnology, setFilterTechnology] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15; // Increased from 12 to 15 (3 rows of 5)

  // Get unique accounts and technologies for filters
  const accounts = [...new Set(jobs.map(job => job.accountName))];
  const technologies = [...new Set(jobs.flatMap(job => job.technology.split(', ')))];

  // Filter jobs based on search and filters
  const filteredJobs = jobs.filter((job) => {
    const matchesSearch = 
      job.projectName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.taskDetails.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.technology.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesAccount = !filterAccount || job.accountName === filterAccount;
    const matchesTechnology = !filterTechnology || job.technology.includes(filterTechnology);
    
    return matchesSearch && matchesAccount && matchesTechnology;
  });

  // Pagination
  const totalPages = Math.ceil(filteredJobs.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedJobs = filteredJobs.slice(startIndex, startIndex + itemsPerPage);

  const handlePageChange = (event, value) => {
    setCurrentPage(value);
  };

  const handleApply = (jobId) => {
    navigate(`/employee/job/${jobId}`);
  };

  const hasApplied = (jobId) => {
    return applications.some(
      app => app.jobId === jobId && app.employeeId === user?.id
    );
  };

  const isJobTaken = (job) => {
    return job.status === 'taken';
  };

  const canApplyToJob = (job) => {
    // Can't apply if job is taken (unless you're the one who took it)
    if (isJobTaken(job) && job.takenBy !== user?.id) {
      return false;
    }
    // Can't apply if already applied
    if (hasApplied(job.id)) {
      return false;
    }
    return true;
  };

  const getJobStatusText = (job) => {
    if (hasApplied(job.id)) {
      return 'Applied';
    }
    if (isJobTaken(job) && job.takenBy !== user?.id) {
      return `Taken by ${job.takenByName || 'another employee'}`;
    }
    return 'Apply';
  };

  const getBlutaskScoreColor = (score) => {
    if (score >= 1000) return '#4caf50'; // green
    if (score >= 500) return '#2196f3'; // blue
    if (score >= 250) return '#ff9800'; // orange
    return '#f44336'; // red
  };

  const getBlutaskLevel = (score) => {
    if (score >= 1000) return 'Expert';
    if (score >= 500) return 'Advanced';
    if (score >= 250) return 'Intermediate';
    return 'Beginner';
  };

  // Calculate real-time metrics based on completed applications
  const calculateMetrics = () => {
    const userApplications = applications.filter(
      app => app.employeeId === user?.id
    );
    
    const successfulCompletions = userApplications.filter(
      app => app.status === 'completed' && app.finalReview?.isSuccessful
    );
    
    const incompleteOrRejected = userApplications.filter(
      app => app.status === 'completed' && app.finalReview && 
      (app.finalReview.reviewStatus === 'incomplete' || app.finalReview.reviewStatus === 'rejected')
    );
    
    // Calculate additional score from applications
    let additionalScore = 0;
    userApplications.forEach(app => {
      if (app.finalReview) {
        const job = jobs.find(j => j.id === app.jobId);
        const basePoints = job?.points || 25;
        if (app.finalReview.isSuccessful) {
          additionalScore += basePoints + (app.finalReview.bonusPoints || 0);
        } else if (app.finalReview.reviewStatus === 'incomplete' || app.finalReview.reviewStatus === 'rejected') {
          additionalScore -= 25;
        }
      }
    });
    
    const additionalProjects = successfulCompletions.length;
    const additionalIncomplete = incompleteOrRejected.length;
    
    return {
      blutaskScore: (user?.blutaskScore || 0) + additionalScore,
      completedProjects: (user?.completedProjects || 0) + additionalProjects,
      taskIncomplete: (user?.taskIncomplete || 0) + additionalIncomplete
    };
  };

  const metrics = user ? calculateMetrics() : { blutaskScore: 0, completedProjects: 0, taskIncomplete: 0 };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterAccount, filterTechnology]);

  return (
    <Box>
      {/* Employee Stats Header */}
      {user && (
        <Paper elevation={2} sx={{ p: 3, mb: 3, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
          <Grid container spacing={3} alignItems="center">
            <Grid item>
              <Avatar
                src={user.profilePicture}
                alt={user.name}
                sx={{ width: 80, height: 80, border: '3px solid white' }}
              />
            </Grid>
            <Grid item xs>
              <Typography variant="h5" sx={{ color: 'white', fontWeight: 'bold', mb: 1 }}>
                Welcome back, {user.name}!
              </Typography>
              <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.9)', mb: 2 }}>
                Keep up the great work! Your performance is tracked below.
              </Typography>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6} md={4}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <TrendingUp sx={{ color: 'white', mr: 1, fontSize: 30 }} />
                    <Box>
                      <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                        Blutask Score
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'baseline' }}>
                        <Typography variant="h4" sx={{ color: 'white', fontWeight: 'bold' }}>
                          {metrics.blutaskScore}
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.9)', ml: 1 }}>
                          points
                        </Typography>
                      </Box>
                      <Chip 
                        label={getBlutaskLevel(metrics.blutaskScore)}
                        sx={{ 
                          mt: 0.5,
                          backgroundColor: getBlutaskScoreColor(metrics.blutaskScore),
                          color: 'white',
                          fontSize: '0.75rem',
                          height: 24
                        }}
                      />
                    </Box>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <EmojiEvents sx={{ color: '#ffd700', mr: 1, fontSize: 30 }} />
                    <Box>
                      <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                        Projects Completed
                      </Typography>
                      <Typography variant="h4" sx={{ color: 'white', fontWeight: 'bold' }}>
                        {metrics.completedProjects}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  {metrics.taskIncomplete > 0 && (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                        Tasks Incomplete/Rejected: 
                      </Typography>
                      <Typography variant="h6" sx={{ color: '#ffcc00', fontWeight: 'bold', ml: 1 }}>
                        {metrics.taskIncomplete}
                      </Typography>
                    </Box>
                  )}
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </Paper>
      )}

      <Typography variant="h4" gutterBottom>
        Available Jobs Dashboard
      </Typography>
      
      <Typography variant="body1" color="text.secondary" gutterBottom>
        Browse through {filteredJobs.length} available opportunities
      </Typography>

      {/* Search and Filters */}
      <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              variant="outlined"
              placeholder="Search jobs by project name, description, or technology..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel>Account</InputLabel>
              <Select
                value={filterAccount}
                label="Account"
                onChange={(e) => setFilterAccount(e.target.value)}
              >
                <MenuItem value="">All Accounts</MenuItem>
                {accounts.map(account => (
                  <MenuItem key={account} value={account}>{account}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel>Technology</InputLabel>
              <Select
                value={filterTechnology}
                label="Technology"
                onChange={(e) => setFilterTechnology(e.target.value)}
              >
                <MenuItem value="">All Technologies</MenuItem>
                {technologies.map(tech => (
                  <MenuItem key={tech} value={tech}>{tech}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      {/* Jobs Grid - 5 cards per row */}
      <Grid container spacing={2}>
        {paginatedJobs.map((job) => (
          <Grid item xs={12} sm={6} md={2.4} key={job.id}>
            <Card 
              sx={{ 
                height: '100%', 
                display: 'flex', 
                flexDirection: 'column',
                backgroundColor: isJobTaken(job) && job.takenBy !== user?.id ? 'action.disabledBackground' : 'background.paper',
                opacity: isJobTaken(job) && job.takenBy !== user?.id ? 0.7 : 1,
                position: 'relative',
              }}
            >
              {job.isResearch && (
                <Chip
                  icon={<Science sx={{ fontSize: 14 }} />}
                  label="Research"
                  size="small"
                  color="secondary"
                  sx={{
                    position: 'absolute',
                    top: 4,
                    right: 4,
                    fontSize: '0.65rem',
                    height: 20,
                    zIndex: 1,
                  }}
                />
              )}
              
              {isJobTaken(job) && job.takenBy !== user?.id && (
                <Chip
                  label="Taken"
                  size="small"
                  color="error"
                  sx={{
                    position: 'absolute',
                    top: 4,
                    left: 4,
                    fontSize: '0.65rem',
                    height: 20,
                    zIndex: 1,
                  }}
                />
              )}

              <CardContent sx={{ flexGrow: 1, p: 1.5, '&:last-child': { pb: 1.5 } }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 0.5 }}>
                  <Typography variant="subtitle2" component="div" gutterBottom sx={{ 
                    fontWeight: 'bold',
                    fontSize: '0.875rem',
                    lineHeight: 1.2,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                  }}>
                    {job.projectName}
                  </Typography>
                </Box>
                
                <Typography variant="caption" sx={{ 
                  display: 'block',
                  mb: 0.5,
                  color: 'primary.main',
                  fontWeight: 'bold',
                  fontSize: '0.65rem'
                }}>
                  Job ID: {job.id}
                </Typography>
                
                {/* Complexity and Points Display */}
                {(job.complexity || job.points) && (
                  <Box sx={{ display: 'flex', gap: 0.5, mb: 0.5 }}>
                    {job.complexity && (
                      <Chip
                        icon={<Psychology sx={{ fontSize: 10 }} />}
                        label={
                          job.complexity === 'very_complex' ? 'V.Complex' :
                          job.complexity === 'complex' ? 'Complex' : 'Moderate'
                        }
                        size="small"
                        color={
                          job.complexity === 'very_complex' ? 'error' :
                          job.complexity === 'complex' ? 'warning' : 'success'
                        }
                        sx={{ height: 16, fontSize: '0.6rem', '& .MuiChip-icon': { marginLeft: '2px' } }}
                      />
                    )}
                    {job.points && (
                      <Chip
                        icon={<EmojiEvents sx={{ fontSize: 10 }} />}
                        label={`${job.points}pts`}
                        size="small"
                        variant="outlined"
                        color="primary"
                        sx={{ height: 16, fontSize: '0.6rem', '& .MuiChip-icon': { marginLeft: '2px' } }}
                      />
                    )}
                  </Box>
                )}
                
                <Typography variant="caption" color="text.secondary" sx={{ 
                  display: 'block',
                  mb: 1,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  fontSize: '0.7rem',
                  lineHeight: 1.3
                }}>
                  {job.taskDetails.substring(0, 60)}...
                </Typography>
                
                <Box sx={{ mb: 0.5, display: 'flex', alignItems: 'center' }}>
                  <Business sx={{ fontSize: 12, mr: 0.5, color: 'text.secondary' }} />
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                    {job.accountName}
                  </Typography>
                </Box>
                
                <Box sx={{ mb: 0.5, display: 'flex', alignItems: 'center' }}>
                  <Person sx={{ fontSize: 12, mr: 0.5, color: 'text.secondary' }} />
                  <Typography variant="caption" color="text.secondary" sx={{ 
                    fontSize: '0.7rem',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}>
                    {job.projectManagerName}
                  </Typography>
                </Box>
                
                <Box sx={{ mb: 0.5, display: 'flex', alignItems: 'center' }}>
                  <AccessTime sx={{ fontSize: 12, mr: 0.5, color: 'text.secondary' }} />
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                    {job.deadline}
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Computer sx={{ fontSize: 12, mr: 0.5, color: 'text.secondary' }} />
                  <Typography variant="caption" color="text.secondary" sx={{ 
                    fontSize: '0.7rem',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}>
                    {job.technology}
                  </Typography>
                </Box>
              </CardContent>
              
              <CardActions sx={{ p: 1, pt: 0 }}>
                <Button
                  fullWidth
                  size="small"
                  variant={!canApplyToJob(job) ? "outlined" : "contained"}
                  onClick={() => handleApply(job.id)}
                  disabled={!canApplyToJob(job)}
                  sx={{ 
                    fontSize: '0.75rem',
                    py: 0.5
                  }}
                >
                  {getJobStatusText(job)}
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Pagination */}
      {totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <Pagination
            count={totalPages}
            page={currentPage}
            onChange={handlePageChange}
            color="primary"
            size="large"
          />
        </Box>
      )}
      
      {filteredJobs.length === 0 && (
        <Paper sx={{ p: 4, textAlign: 'center', mt: 4 }}>
          <Typography variant="h6" color="text.secondary">
            No jobs found matching your criteria
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Try adjusting your search or filters
          </Typography>
        </Paper>
      )}
    </Box>
  );
};

export default EmployeeDashboard; 