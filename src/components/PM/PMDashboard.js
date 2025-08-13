import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Button,
  Grid,
  Card,
  CardContent,
  Avatar,
  IconButton,
  Chip,
} from '@mui/material';
import {
  Add,
  Work,
  People,
  AssignmentTurnedIn,
  Pending,
  TrendingUp,
  Cancel,
  Delete,
  EmojiEvents,
  Psychology,
} from '@mui/icons-material';
import { deleteJob } from '../../store/slices/jobsSlice';

const PMDashboard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { jobs } = useSelector((state) => state.jobs);
  const { applications } = useSelector((state) => state.applications);

  // Get PM's jobs
  const pmJobs = jobs.filter(
    job => job.projectManagerId === user?.id || job.projectManagerEmail === user?.email
  );

  // Get applications for PM's jobs
  const pmApplications = applications.filter(
    app => app.projectManagerId === user?.id || app.projectManagerEmail === user?.email
  );

  const pendingApplications = pmApplications.filter(app => app.status === 'pending');
  const approvedApplications = pmApplications.filter(app => app.status === 'approved');

  const totalApplications = pmApplications.length;
  const pendingReviews = pmApplications.filter(app => app.status === 'pending').length;
  const activeProjects = pmJobs.filter(job => job.status === 'active').length;
  const completedTasks = pmApplications.filter(app => app.status === 'completed').length;
  const successfulCompletions = pmApplications.filter(app => app.status === 'completed' && app.finalReview?.reviewStatus === 'task_completed').length;
  const rejectedTasks = pmApplications.filter(app => app.status === 'rejected').length;
  const incompleteRejected = pmApplications.filter(app => 
    app.status === 'rejected' && app.finalReview && 
    (app.finalReview.reviewStatus === 'incomplete' || app.finalReview.reviewStatus === 'rejected')).length;

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const handleDeleteJob = (jobId) => {
    if (window.confirm('Are you sure you want to delete this job? This action cannot be undone.')) {
      dispatch(deleteJob(jobId));
    }
  };

  return (
    <Box>
      {/* PM Welcome Header */}
      <Paper elevation={2} sx={{ 
        p: 3, 
        mb: 4, 
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}>
        <Grid container spacing={3} alignItems="center">
          <Grid item>
            <Avatar
              src={user?.profilePicture}
              alt={user?.name}
              sx={{ width: 80, height: 80, border: '3px solid white' }}
            />
          </Grid>
          <Grid item xs>
            <Typography variant="h4" sx={{ color: 'white', fontWeight: 'bold', mb: 1 }}>
              {getGreeting()}, {user?.name}!
            </Typography>
            <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.9)' }}>
              Welcome to your Project Manager Dashboard. Manage your job postings and review applications below.
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', mt: 2 }}>
              <TrendingUp sx={{ color: '#4caf50', mr: 1 }} />
              <Typography variant="body2" sx={{ color: 'white' }}>
                You have {pendingApplications.length} pending applications to review
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={2.4}>
          <Card sx={{ 
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white'
          }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Work sx={{ fontSize: 30, mr: 2 }} />
                <Typography variant="h3">
                  {pmJobs.length}
                </Typography>
              </Box>
              <Typography>
                Total Jobs Posted
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={2.4}>
          <Card sx={{ 
            background: 'linear-gradient(135deg, #56CCF2 0%, #2F80ED 100%)',
            color: 'white'
          }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <People sx={{ fontSize: 30, mr: 2 }} />
                <Typography variant="h3">
                  {pmApplications.length}
                </Typography>
              </Box>
              <Typography>
                Total Applications
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={2.4}>
          <Card sx={{ 
            background: 'linear-gradient(135deg, #F093FB 0%, #F5576C 100%)',
            color: 'white'
          }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Pending sx={{ fontSize: 30, mr: 2 }} />
                <Typography variant="h3">
                  {pendingApplications.length}
                </Typography>
              </Box>
              <Typography>
                Pending Review
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={2.4}>
          <Card sx={{ 
            background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
            color: 'white'
          }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <AssignmentTurnedIn sx={{ fontSize: 30, mr: 2 }} />
                <Typography variant="h3">
                  {completedTasks}
                </Typography>
              </Box>
              <Typography>
                Completed Tasks
              </Typography>
              {(successfulCompletions > 0 || incompleteRejected > 0) && (
                <Box sx={{ mt: 1 }}>
                  {successfulCompletions > 0 && (
                    <Typography variant="caption" sx={{ display: 'block', opacity: 0.9 }}>
                      ✓ {successfulCompletions} Successful
                    </Typography>
                  )}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={2.4}>
          <Card sx={{ 
            background: 'linear-gradient(135deg, #FA709A 0%, #FEE140 100%)',
            color: 'white'
          }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Cancel sx={{ fontSize: 30, mr: 2 }} />
                <Typography variant="h3">
                  {rejectedTasks}
                </Typography>
              </Box>
              <Typography>
                Rejected Tasks
              </Typography>
              {incompleteRejected > 0 && (
                <Typography variant="caption" sx={{ display: 'block', opacity: 0.9, mt: 1 }}>
                  Can be reopened
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Main Action */}
      <Paper sx={{ p: 6, textAlign: 'center', mb: 4 }}>
        <Typography variant="h5" gutterBottom>
          Post a New Job
        </Typography>
        <Typography variant="body1" color="text.secondary" paragraph>
          Create a new job posting to find talented employees for your project
        </Typography>
        <Button
          variant="contained"
          size="large"
          startIcon={<Add />}
          onClick={() => navigate('/pm/post-job')}
        >
          Submit a Job
        </Button>
      </Paper>

      {/* Recent Jobs */}
      <Typography variant="h5" gutterBottom>
        Your Recent Job Postings
      </Typography>
      
      {pmJobs.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="text.secondary">
            You haven't posted any jobs yet
          </Typography>
        </Paper>
      ) : (
        <Grid container spacing={2}>
          {pmJobs.slice(0, 5).map((job) => (
            <Grid item xs={12} key={job.id}>
              <Paper sx={{ 
                p: 2,
                transition: 'transform 0.2s, box-shadow 0.2s',
                '&:hover': {
                  transform: 'translateX(4px)',
                  boxShadow: 3,
                }
              }}>
                <Grid container alignItems="center" spacing={2}>
                  <Grid item xs={12} sm={3}>
                    <Typography variant="subtitle1" fontWeight="medium">
                      {job.projectName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      ID: {job.id}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={2}>
                    <Typography variant="body2" color="text.secondary">
                      Account: {job.accountName}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={2}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      {job.complexity && (
                        <Chip
                          icon={<Psychology />}
                          label={
                            job.complexity === 'very_complex' ? 'Very Complex' :
                            job.complexity === 'complex' ? 'Complex' : 'Moderate'
                          }
                          size="small"
                          color={
                            job.complexity === 'very_complex' ? 'error' :
                            job.complexity === 'complex' ? 'warning' : 'success'
                          }
                        />
                      )}
                      {job.points && (
                        <Chip
                          icon={<EmojiEvents />}
                          label={`${job.points}pts`}
                          size="small"
                          variant="outlined"
                          color="primary"
                        />
                      )}
                    </Box>
                  </Grid>
                  <Grid item xs={12} sm={1}>
                    <Typography variant="body2" color="text.secondary">
                      {job.deadline}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={2}>
                    <Typography variant="body2" color="text.secondary">
                      Applications: {applications.filter(app => app.jobId === job.id).length}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={2}>
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      <Button
                        size="small"
                        onClick={() => navigate('/pm/applications')}
                      >
                        View Applications
                      </Button>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDeleteJob(job.id)}
                        title="Delete Job"
                      >
                        <Delete fontSize="small" />
                      </IconButton>
                    </Box>
                  </Grid>
                </Grid>
              </Paper>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Quick Actions */}
      <Box sx={{ mt: 4 }}>
        <Typography variant="h5" gutterBottom>
          Quick Actions
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <Button
              fullWidth
              variant="outlined"
              size="large"
              onClick={() => navigate('/pm/applications')}
            >
              Review All Applications
            </Button>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Button
              fullWidth
              variant="outlined"
              size="large"
              onClick={() => navigate('/pm/post-job')}
            >
              Post Another Job
            </Button>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
};

export default PMDashboard; 