import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
} from '@mui/material';
import {
  CheckCircle,
  Cancel,
  AccessTime,
  Visibility,
  PlayArrow,
  Assignment,
  TaskAlt,
  RateReview,
  Info,
  Close,
  Comment,
  Person,
  Warning,
  CardGiftcard,
  EmojiEvents,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const ApplicationHistory = () => {
  const navigate = useNavigate();
  const { applications } = useSelector((state) => state.applications);
  const { jobs } = useSelector((state) => state.jobs);
  const { user } = useSelector((state) => state.auth);
  const [commentDialogOpen, setCommentDialogOpen] = useState(false);
  const [selectedComments, setSelectedComments] = useState(null);
  
  const userApplications = applications.filter(
    app => app.employeeId === user?.id || app.employeeEmail === user?.email
  );

  const getStatusChip = (status, application) => {
    // For rejected status, check if it has final review details
    if (status === 'rejected' && application?.finalReview) {
      const reviewStatus = application.finalReview.reviewStatus;
      if (reviewStatus === 'incomplete') {
        return (
          <Chip
            icon={<Warning />}
            label="Task Incomplete"
            color="warning"
            size="small"
          />
        );
      } else if (reviewStatus === 'rejected') {
        return (
          <Chip
            icon={<Cancel />}
            label="Task Rejected"
            color="error"
            size="small"
          />
        );
      }
    }
    
    switch (status) {
      case 'approved':
        return (
          <Chip
            icon={<CheckCircle />}
            label="Approved"
            color="success"
            size="small"
          />
        );
      case 'rejected':
        return (
          <Chip
            icon={<Cancel />}
            label="Rejected"
            color="error"
            size="small"
          />
        );
      case 'in_progress':
        return (
          <Chip
            icon={<PlayArrow />}
            label="In Progress"
            color="info"
            size="small"
          />
        );
      case 'pending_review':
        return (
          <Chip
            icon={<RateReview />}
            label="Pending Review"
            color="warning"
            size="small"
          />
        );
      case 'completed':
        return (
          <Chip
            icon={<TaskAlt />}
            label="Completed"
            color="primary"
            size="small"
          />
        );
      case 'pending':
      default:
        return (
          <Chip
            icon={<AccessTime />}
            label="Pending"
            color="warning"
            size="small"
          />
        );
    }
  };

  const getPointsEarned = (application) => {
    if (!application.finalReview || !application.finalReview.isSuccessful) {
      return null;
    }
    const job = jobs.find(j => j.id === application.jobId);
    const basePoints = job?.points || 25;
    const bonusPoints = application.finalReview.bonusPoints || 0;
    const totalPoints = basePoints + bonusPoints;
    
    return { basePoints, bonusPoints, totalPoints };
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const handleProgressNow = (application) => {
    navigate(`/employee/task-completion/${application.id}`, { 
      state: { application } 
    });
  };

  const handleViewComments = (application) => {
    setSelectedComments(application);
    setCommentDialogOpen(true);
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        My Application History
      </Typography>
      
      <Typography variant="body1" color="text.secondary" gutterBottom>
        Track the status of your job applications and manage your tasks
      </Typography>

      {userApplications.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center', mt: 4 }}>
          <Typography variant="h6" color="text.secondary">
            No applications yet
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Browse available jobs and apply to get started
          </Typography>
          <Button
            variant="contained"
            sx={{ mt: 2 }}
            onClick={() => navigate('/employee/dashboard')}
          >
            Browse Jobs
          </Button>
        </Paper>
      ) : (
        <TableContainer component={Paper} sx={{ mt: 3 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Application ID</TableCell>
                <TableCell>Job ID</TableCell>
                <TableCell>Job Title</TableCell>
                <TableCell>Account</TableCell>
                <TableCell>Project Manager</TableCell>
                <TableCell>Applied Date</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Points</TableCell>
                <TableCell>Comments</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {userApplications.map((application) => {
                const points = getPointsEarned(application);
                return (
                <TableRow key={application.id}>
                  <TableCell>
                    <Typography variant="body2" fontWeight="medium" color="primary">
                      {application.id}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight="medium" color="secondary">
                      {application.jobId}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight="medium">
                      {application.jobTitle}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {application.technology}
                    </Typography>
                  </TableCell>
                  <TableCell>{application.accountName}</TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {application.projectManagerName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {application.projectManagerEmail}
                    </Typography>
                  </TableCell>
                  <TableCell>{formatDate(application.submittedDate)}</TableCell>
                  <TableCell>{getStatusChip(application.status, application)}</TableCell>
                  <TableCell>
                    {points ? (
                      <Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <EmojiEvents sx={{ fontSize: 16, color: 'primary.main' }} />
                          <Typography variant="body2" fontWeight="bold">
                            {points.totalPoints}
                          </Typography>
                        </Box>
                        {points.bonusPoints > 0 && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
                            <CardGiftcard sx={{ fontSize: 14, color: 'success.main' }} />
                            <Typography variant="caption" color="success.main">
                              +{points.bonusPoints} bonus
                            </Typography>
                          </Box>
                        )}
                      </Box>
                    ) : application.status === 'rejected' && application.finalReview ? (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Typography variant="body2" color="error">
                          -25
                        </Typography>
                      </Box>
                    ) : (
                      '-'
                    )}
                  </TableCell>
                  <TableCell>
                    {(application.feedback || application.taskProgress?.completionStatus || application.finalReview?.review) && (
                      <IconButton 
                        size="small" 
                        color="info"
                        onClick={() => handleViewComments(application)}
                      >
                        <Info fontSize="small" />
                      </IconButton>
                    )}
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button
                        size="small"
                        startIcon={<Visibility />}
                        onClick={() => navigate(`/employee/job/${application.jobId}`)}
                      >
                        View Job
                      </Button>
                      {application.status === 'approved' && (
                        <Button
                          size="small"
                          variant="contained"
                          color="primary"
                          startIcon={<PlayArrow />}
                          onClick={() => handleProgressNow(application)}
                        >
                          Progress Now
                        </Button>
                      )}
                      {(application.status === 'in_progress' || application.status === 'pending_review' || application.status === 'completed') && (
                        <Button
                          size="small"
                          variant="outlined"
                          color="info"
                          startIcon={<Assignment />}
                          onClick={() => handleProgressNow(application)}
                        >
                          View Progress
                        </Button>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              );})}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {userApplications.length > 0 && (
        <Box sx={{ mt: 4 }}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Application Statistics
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={2}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="primary">
                    {userApplications.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Applications
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={2}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="warning.main">
                    {userApplications.filter(app => app.status === 'pending').length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Pending
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={2}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="info.main">
                    {userApplications.filter(app => app.status === 'approved' || app.status === 'in_progress').length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Active Tasks
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={2}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="warning.main">
                    {userApplications.filter(app => app.status === 'pending_review').length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Under Review
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={2}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="success.main">
                    {userApplications.filter(app => app.status === 'completed' && app.finalReview?.reviewStatus === 'task_completed').length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Successful
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={2}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="error.main">
                    {userApplications.filter(app => 
                      app.status === 'rejected' || 
                      (app.status === 'completed' && app.finalReview && 
                       (app.finalReview.reviewStatus === 'incomplete' || app.finalReview.reviewStatus === 'rejected'))
                    ).length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Rejected/Incomplete
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Paper>
        </Box>
      )}

      {/* Comments Dialog */}
      <Dialog
        open={commentDialogOpen}
        onClose={() => setCommentDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography variant="h6">Comments & Feedback</Typography>
            <IconButton
              onClick={() => setCommentDialogOpen(false)}
              size="small"
            >
              <Close />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          {selectedComments && (
            <Box>
              {selectedComments.reason && (
                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle1" gutterBottom sx={{ display: 'flex', alignItems: 'center', color: 'info.main' }}>
                    <Person sx={{ mr: 1, fontSize: 20 }} />
                    Your Application Reason
                  </Typography>
                  <Paper variant="outlined" sx={{ p: 2, bgcolor: 'info.lighter', bgcolor: 'rgba(33, 150, 243, 0.04)' }}>
                    <Typography variant="body1">
                      {selectedComments.reason}
                    </Typography>
                  </Paper>
                </Box>
              )}

              {selectedComments.feedback && (
                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle1" gutterBottom sx={{ display: 'flex', alignItems: 'center', color: 'primary.main' }}>
                    <Comment sx={{ mr: 1, fontSize: 20 }} />
                    PM Feedback
                  </Typography>
                  <Paper variant="outlined" sx={{ p: 2, bgcolor: 'grey.50' }}>
                    <Typography variant="body1">
                      {selectedComments.feedback}
                    </Typography>
                  </Paper>
                </Box>
              )}

              {selectedComments.messages && selectedComments.messages.length > 0 && (
                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle1" gutterBottom sx={{ display: 'flex', alignItems: 'center', color: 'secondary.main' }}>
                    <Assignment sx={{ mr: 1, fontSize: 20 }} />
                    Ongoing Communication
                  </Typography>
                  <Paper variant="outlined" sx={{ p: 2, bgcolor: 'grey.50', maxHeight: 200, overflow: 'auto' }}>
                    {selectedComments.messages.map((msg) => (
                      <Box key={msg.id} sx={{ mb: 1.5 }}>
                        <Typography variant="caption" color="text.secondary">
                          {msg.senderName} • {new Date(msg.timestamp).toLocaleString()}
                        </Typography>
                        <Typography variant="body2" sx={{ 
                          p: 1, 
                          bgcolor: msg.senderType === 'employee' ? 'info.lighter' : 'primary.lighter',
                          bgcolor: msg.senderType === 'employee' ? 'rgba(33, 150, 243, 0.08)' : 'rgba(25, 118, 210, 0.08)',
                          borderRadius: 1,
                          mt: 0.5
                        }}>
                          {msg.message}
                        </Typography>
                      </Box>
                    ))}
                  </Paper>
                </Box>
              )}

              {selectedComments.taskProgress?.completionStatus && (
                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle1" gutterBottom sx={{ display: 'flex', alignItems: 'center', color: 'info.main' }}>
                    <Person sx={{ mr: 1, fontSize: 20 }} />
                    Your Task Completion Comments
                  </Typography>
                  <Paper variant="outlined" sx={{ p: 2, bgcolor: 'info.lighter', bgcolor: 'rgba(33, 150, 243, 0.04)' }}>
                    <Typography variant="body1">
                      {selectedComments.taskProgress.completionStatus}
                    </Typography>
                  </Paper>
                </Box>
              )}

              {selectedComments.finalReview?.review && (
                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle1" gutterBottom sx={{ display: 'flex', alignItems: 'center', color: 'success.main' }}>
                    <TaskAlt sx={{ mr: 1, fontSize: 20 }} />
                    PM Final Review
                  </Typography>
                  <Paper variant="outlined" sx={{ p: 2, bgcolor: 'success.lighter', bgcolor: 'rgba(76, 175, 80, 0.04)' }}>
                    <Typography variant="body1">
                      {selectedComments.finalReview.review}
                    </Typography>
                    <Chip 
                      label={selectedComments.finalReview.isSuccessful ? "Marked as Successful" : "Needs Improvement"}
                      color={selectedComments.finalReview.isSuccessful ? "success" : "warning"}
                      size="small"
                      sx={{ mt: 2 }}
                    />
                  </Paper>
                </Box>
              )}

              {!selectedComments.reason && !selectedComments.feedback && !selectedComments.taskProgress?.completionStatus && !selectedComments.finalReview?.review && !selectedComments.messages?.length && (
                <Typography variant="body1" color="text.secondary">
                  No comments available yet.
                </Typography>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCommentDialogOpen(false)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ApplicationHistory; 