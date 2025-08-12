import React, { useState, useRef, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  Tabs,
  Tab,
  Grid,
  IconButton,
  FormControlLabel,
  RadioGroup,
  Radio,
  FormControl,
  FormLabel,
  Checkbox,
} from '@mui/material';
import {
  CheckCircle,
  Cancel,
  AccessTime,
  Visibility,
  ThumbUp,
  ThumbDown,
  RateReview,
  TaskAlt,
  Assignment,
  Info,
  Comment,
  Close,
  Person,
  Send,
  Chat,
  Warning,
  Error,
  Refresh,
  CardGiftcard,
} from '@mui/icons-material';
import { updateApplicationStatus, finalReviewTask, reopenApplication, addMessage } from '../../store/slices/applicationsSlice';
import { updateEmployeeMetrics } from '../../store/slices/authSlice';
import { reopenJob } from '../../store/slices/jobsSlice';

const ReviewApplications = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { applications } = useSelector((state) => state.applications);
  const { jobs } = useSelector((state) => state.jobs);
  
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [tabValue, setTabValue] = useState(0);
  const [finalReviewDialog, setFinalReviewDialog] = useState(false);
  const [finalReviewText, setFinalReviewText] = useState('');
  const [reviewStatus, setReviewStatus] = useState('task_completed');
  const [bonusPoints, setBonusPoints] = useState(false);
  const [commentDialogOpen, setCommentDialogOpen] = useState(false);
  const [selectedComments, setSelectedComments] = useState(null);
  const [newMessage, setNewMessage] = useState('');
  const [localMessages, setLocalMessages] = useState([]);
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom when new messages are added
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [localMessages]);

  // Get applications for PM's jobs
  const pmApplications = applications.filter(
    app => app.projectManagerId === user?.id || app.projectManagerEmail === user?.email
  );

  const pendingApplications = pmApplications.filter(app => app.status === 'pending');
  const activeApplications = pmApplications.filter(app => app.status === 'approved' || app.status === 'in_progress');
  const pendingReviewApplications = pmApplications.filter(app => app.status === 'pending_review');
  const completedApplications = pmApplications.filter(app => app.status === 'completed');
  const rejectedApplications = pmApplications.filter(app => 
    app.status === 'rejected' || 
    (app.finalReview && (app.finalReview.reviewStatus === 'incomplete' || app.finalReview.reviewStatus === 'rejected'))
  );

  const getApplicationsByTab = () => {
    switch (tabValue) {
      case 0:
        return pendingApplications;
      case 1:
        return activeApplications;
      case 2:
        return pendingReviewApplications;
      case 3:
        return completedApplications;
      case 4:
        return rejectedApplications;
      default:
        return pmApplications;
    }
  };

  const handleReview = (application) => {
    setSelectedApplication(application);
    setReviewDialogOpen(true);
    setFeedback('');
    setLocalMessages(application.messages || []);
  };

  const handleApprove = () => {
    if (selectedApplication) {
      dispatch(updateApplicationStatus({
        applicationId: selectedApplication.id,
        status: 'approved',
        feedback: feedback || 'Application approved',
      }));
      setReviewDialogOpen(false);
      setSelectedApplication(null);
    }
  };

  const handleReject = () => {
    if (selectedApplication) {
      dispatch(updateApplicationStatus({
        applicationId: selectedApplication.id,
        status: 'rejected',
        feedback: feedback || 'Application rejected',
      }));
      setReviewDialogOpen(false);
      setSelectedApplication(null);
    }
  };

  const handleFinalReview = (application) => {
    setSelectedApplication(application);
    setFinalReviewDialog(true);
    setFinalReviewText('');
    setReviewStatus('task_completed');
    setBonusPoints(false);
  };

  const submitFinalReview = () => {
    if (!finalReviewText.trim()) {
      alert('Please provide final review comments');
      return;
    }

    // Get job details to find the complexity points
    const job = jobs.find(j => j.id === selectedApplication.jobId);
    const basePoints = job?.points || 25; // Default to 25 if not found
    
    // Dispatch final review
    dispatch(finalReviewTask({
      applicationId: selectedApplication.id,
      finalReview: finalReviewText,
      reviewStatus: reviewStatus,
      bonusPoints: bonusPoints && reviewStatus === 'task_completed' ? 25 : 0,
    }));

    // Update employee metrics based on review status
    if (reviewStatus === 'task_completed') {
      const totalPoints = basePoints + (bonusPoints ? 25 : 0);
      dispatch(updateEmployeeMetrics({
        employeeId: selectedApplication.employeeId,
        blutaskScore: totalPoints,
        completedProjects: 1,
        taskIncomplete: 0
      }));
      
      alert(`Task successfully completed! ${selectedApplication.employeeName}'s Blutask score increased by ${totalPoints} points (${basePoints} base + ${bonusPoints ? '25 bonus' : '0 bonus'}) and completed projects count increased by 1.`);
    } else if (reviewStatus === 'incomplete' || reviewStatus === 'rejected') {
      dispatch(updateEmployeeMetrics({
        employeeId: selectedApplication.employeeId,
        blutaskScore: -25,
        completedProjects: 0,
        taskIncomplete: 1
      }));
      
      const statusText = reviewStatus === 'incomplete' ? 'marked as incomplete' : 'rejected';
      alert(`Task ${statusText}. ${selectedApplication.employeeName}'s Blutask score decreased by 25 points and incomplete task count increased by 1.`);
    }

    setFinalReviewDialog(false);
    setSelectedApplication(null);
    setFinalReviewText('');
    setReviewStatus('task_completed');
    setBonusPoints(false);
  };

  const handleReopenJob = (jobId) => {
    // Reopen the job to make it available for other employees
    dispatch(reopenJob(jobId));
    
    // Find all applications for this job and remove them
    const jobApplications = applications.filter(app => app.jobId === jobId);
    jobApplications.forEach(app => {
      dispatch(reopenApplication({ applicationId: app.id }));
    });
    
    alert('Job has been reopened and is now available for new applications.');
  };

  const isJobTaken = (jobId) => {
    const job = jobs.find(j => j.id === jobId);
    return job?.status === 'taken';
  };

  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedApplication) return;

    const messageData = {
      id: `MSG${Date.now()}`,
      message: newMessage.trim(),
      senderType: 'pm',
      senderName: user.name,
      timestamp: new Date().toISOString(),
    };

    // Add message to local state immediately for instant display
    setLocalMessages(prev => [...prev, messageData]);

    // Update selected application's messages
    if (selectedApplication) {
      setSelectedApplication({
        ...selectedApplication,
        messages: [...(selectedApplication.messages || []), messageData]
      });
    }

    // Dispatch to Redux
    dispatch(addMessage({
      applicationId: selectedApplication.id,
      message: newMessage.trim(),
      senderType: 'pm',
      senderName: user.name,
    }));

    setNewMessage('');
  };

  const getStatusChip = (status) => {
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
            icon={<Assignment />}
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

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const handleViewComments = (application) => {
    setSelectedComments(application);
    setCommentDialogOpen(true);
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Review Applications
      </Typography>
      
      <Typography variant="body1" color="text.secondary" gutterBottom>
        Review and manage applications for your job postings
      </Typography>

      <Paper sx={{ mt: 3 }}>
        <Tabs
          value={tabValue}
          onChange={(e, newValue) => setTabValue(newValue)}
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab label={`Pending (${pendingApplications.length})`} />
          <Tab label={`Active (${activeApplications.length})`} />
          <Tab label={`Pending Review (${pendingReviewApplications.length})`} />
          <Tab label={`Completed (${completedApplications.length})`} />
          <Tab label={`Rejected (${rejectedApplications.length})`} />
        </Tabs>

        {getApplicationsByTab().length === 0 ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="h6" color="text.secondary">
              No applications in this category
            </Typography>
          </Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Application ID</TableCell>
                  <TableCell>Job ID</TableCell>
                  <TableCell>Job Title</TableCell>
                  <TableCell>Applicant</TableCell>
                  <TableCell>Applied Date</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Comments</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {getApplicationsByTab().map((application) => (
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
                      {isJobTaken(application.jobId) && (
                        <Chip 
                          label="Taken" 
                          size="small" 
                          color="warning"
                          sx={{ mt: 0.5, fontSize: '0.7rem' }}
                        />
                      )}
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight="medium">
                        {application.jobTitle}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {application.accountName}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {application.employeeName}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {application.employeeEmail}
                      </Typography>
                    </TableCell>
                    <TableCell>{formatDate(application.submittedDate)}</TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {getStatusChip(application.status)}
                      </Box>
                    </TableCell>
                    <TableCell>
                      {(application.reason || application.feedback || application.taskProgress?.completionStatus || application.finalReview?.review) && (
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
                          onClick={() => handleReview(application)}
                        >
                          View Details
                        </Button>
                        {application.status === 'pending_review' && (
                          <Button
                            size="small"
                            variant="contained"
                            color="secondary"
                            startIcon={<RateReview />}
                            onClick={() => handleFinalReview(application)}
                          >
                            Final Review
                          </Button>
                        )}
                        {/* Show reopen button for taken jobs or rejected applications */}
                        {(isJobTaken(application.jobId) || 
                          (application.status === 'rejected' && application.finalReview && 
                           (application.finalReview.reviewStatus === 'incomplete' || application.finalReview.reviewStatus === 'rejected'))) && (
                          <Button
                            size="small"
                            variant="outlined"
                            color="primary"
                            startIcon={<Refresh />}
                            onClick={() => handleReopenJob(application.jobId)}
                          >
                            Reopen Job
                          </Button>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      {/* Review Dialog */}
      <Dialog
        open={reviewDialogOpen}
        onClose={() => setReviewDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Application Details
        </DialogTitle>
        <DialogContent>
          {selectedApplication && (
            <>
              <Box sx={{ mb: 3 }}>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Application ID
                    </Typography>
                    <Typography variant="body1" fontWeight="medium" color="primary">
                      {selectedApplication.id}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Job ID
                    </Typography>
                    <Typography variant="body1" fontWeight="medium" color="secondary">
                      {selectedApplication.jobId}
                    </Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="body2" color="text.secondary">
                      Job Title
                    </Typography>
                    <Typography variant="body1">
                      {selectedApplication.jobTitle}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Applicant Name
                    </Typography>
                    <Typography variant="body1">
                      {selectedApplication.employeeName}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Email
                    </Typography>
                    <Typography variant="body1">
                      {selectedApplication.employeeEmail}
                    </Typography>
                  </Grid>
                  
                  {/* Always show application reason */}
                  <Grid item xs={12}>
                    <Typography variant="body2" color="text.secondary">
                      Why they want to apply
                    </Typography>
                    <Paper variant="outlined" sx={{ p: 2, mt: 1 }}>
                      <Typography variant="body1">
                        {selectedApplication.reason}
                      </Typography>
                    </Paper>
                  </Grid>

                  {/* Show PM feedback if exists */}
                  {selectedApplication.feedback && (
                    <Grid item xs={12}>
                      <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center' }}>
                        <Comment sx={{ mr: 1, fontSize: 16 }} />
                        Your Previous Feedback
                      </Typography>
                      <Paper variant="outlined" sx={{ p: 2, mt: 1, bgcolor: 'action.hover' }}>
                        <Typography variant="body1">
                          {selectedApplication.feedback}
                        </Typography>
                      </Paper>
                    </Grid>
                  )}

                  {/* Ongoing Communication Section for All Applications */}
                  {(selectedApplication.status === 'pending' || selectedApplication.status === 'in_progress' || selectedApplication.status === 'pending_review' || selectedApplication.status === 'approved') && (
                    <Grid item xs={12}>
                      <Typography variant="subtitle1" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                        <Chat sx={{ mr: 1, fontSize: 20 }} />
                        Task Communication
                      </Typography>
                      <Paper variant="outlined" sx={{ p: 2, bgcolor: 'grey.50' }}>
                        {/* Messages Display */}
                        <Box sx={{ maxHeight: 200, overflow: 'auto', mb: 2 }}>
                          {localMessages && localMessages.length > 0 ? (
                            <>
                              {localMessages.map((msg) => (
                                <Box 
                                  key={msg.id} 
                                  sx={{ 
                                    mb: 1.5,
                                    display: 'flex',
                                    justifyContent: msg.senderType === 'pm' ? 'flex-end' : 'flex-start'
                                  }}
                                >
                                  <Box sx={{ maxWidth: '70%' }}>
                                    <Typography variant="caption" color="text.secondary">
                                      {msg.senderName} • {new Date(msg.timestamp).toLocaleString()}
                                    </Typography>
                                    <Paper
                                      sx={{ 
                                        p: 1.5, 
                                        bgcolor: msg.senderType === 'pm' ? 'primary.main' : 'grey.200',
                                        color: msg.senderType === 'pm' ? 'white' : 'text.primary',
                                        borderRadius: 2,
                                        mt: 0.5
                                      }}
                                    >
                                      <Typography variant="body2">
                                        {msg.message}
                                      </Typography>
                                    </Paper>
                                  </Box>
                                </Box>
                              ))}
                              <div ref={messagesEndRef} />
                            </>
                          ) : (
                            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>
                              No messages yet. Start a conversation {selectedApplication.status === 'pending' ? 'with the applicant' : 'about the task'}.
                            </Typography>
                          )}
                        </Box>

                        {/* Message Input */}
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <TextField
                            fullWidth
                            size="small"
                            placeholder={selectedApplication.status === 'pending' ? "Type a message to the applicant..." : "Type a message to the employee..."}
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            onKeyPress={(e) => {
                              if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSendMessage();
                              }
                            }}
                          />
                          <IconButton 
                            color="primary" 
                            onClick={handleSendMessage}
                            disabled={!newMessage.trim()}
                          >
                            <Send />
                          </IconButton>
                        </Box>
                      </Paper>
                    </Grid>
                  )}

                  {/* Show employee's task completion comments if exists */}
                  {selectedApplication.taskProgress?.completionStatus && (
                    <Grid item xs={12}>
                      <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center' }}>
                        <Assignment sx={{ mr: 1, fontSize: 16 }} />
                        Employee's Task Completion Comments
                      </Typography>
                      <Paper variant="outlined" sx={{ p: 2, mt: 1, bgcolor: 'info.light', bgcolor: 'rgba(33, 150, 243, 0.08)' }}>
                        <Typography variant="body1">
                          {selectedApplication.taskProgress.completionStatus}
                        </Typography>
                      </Paper>
                    </Grid>
                  )}

                  {/* Show final review if exists */}
                  {selectedApplication.finalReview && (
                    <Grid item xs={12}>
                      <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center' }}>
                        <TaskAlt sx={{ mr: 1, fontSize: 16 }} />
                        Final Review
                      </Typography>
                      <Paper variant="outlined" sx={{ p: 2, mt: 1, bgcolor: 'success.light', bgcolor: 'rgba(76, 175, 80, 0.04)' }}>
                        <Typography variant="body1">
                          {selectedApplication.finalReview.review}
                        </Typography>
                        <Chip 
                          label={selectedApplication.finalReview.isSuccessful ? "Marked as Successful" : "Needs Improvement"}
                          color={selectedApplication.finalReview.isSuccessful ? "success" : "warning"}
                          size="small"
                          sx={{ mt: 1 }}
                        />
                      </Paper>
                    </Grid>
                  )}
                </Grid>
              </Box>

              {selectedApplication.status === 'pending' && (
                <>
                  <TextField
                    fullWidth
                    multiline
                    rows={3}
                    label="Feedback (Optional)"
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    placeholder="Provide feedback for the applicant..."
                    sx={{ mb: 2 }}
                  />
                  <Alert severity="info">
                    This feedback will be visible to the employee at all stages.
                  </Alert>
                </>
              )}

              {selectedApplication.status !== 'pending' && (
                <Alert severity={
                  selectedApplication.status === 'approved' || selectedApplication.status === 'in_progress' ? 'success' : 
                  selectedApplication.status === 'pending_review' ? 'warning' :
                  selectedApplication.status === 'completed' ? 'success' :
                  'error'
                }>
                  Current Status: {selectedApplication.status.replace('_', ' ').toUpperCase()}
                </Alert>
              )}
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => {
            setReviewDialogOpen(false);
            setNewMessage('');
            setLocalMessages([]);
          }}>
            Close
          </Button>
          {selectedApplication?.status === 'pending' && (
            <>
              <Button
                onClick={handleReject}
                color="error"
                startIcon={<ThumbDown />}
              >
                Reject
              </Button>
              <Button
                onClick={handleApprove}
                variant="contained"
                color="success"
                startIcon={<ThumbUp />}
              >
                Approve
              </Button>
            </>
          )}
        </DialogActions>
      </Dialog>

      {/* Final Review Dialog */}
      <Dialog
        open={finalReviewDialog}
        onClose={() => setFinalReviewDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Final Task Review
        </DialogTitle>
        <DialogContent>
          {selectedApplication && (
            <>
              <Alert severity="info" sx={{ mb: 2 }}>
                Complete the final review to mark this task as completed
              </Alert>
              
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Task: {selectedApplication.jobTitle}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Employee: {selectedApplication.employeeName}
                </Typography>
              </Box>

              {selectedApplication.taskProgress?.completionStatus && (
                <Box sx={{ mb: 2 }}>
                  <Typography variant="subtitle2" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                    <Comment sx={{ mr: 1, fontSize: 16 }} />
                    Employee's Task Completion Comments:
                  </Typography>
                  <Paper variant="outlined" sx={{ p: 2 }}>
                    <Typography variant="body2">
                      {selectedApplication.taskProgress.completionStatus}
                    </Typography>
                  </Paper>
                </Box>
              )}

              <FormControl component="fieldset" sx={{ mb: 3 }}>
                <FormLabel component="legend">Review Status *</FormLabel>
                <RadioGroup
                  value={reviewStatus}
                  onChange={(e) => setReviewStatus(e.target.value)}
                  row
                >
                  <FormControlLabel 
                    value="task_completed" 
                    control={<Radio color="success" />} 
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <TaskAlt sx={{ mr: 0.5, color: 'success.main' }} />
                        Task Completed
                      </Box>
                    }
                  />
                  <FormControlLabel 
                    value="incomplete" 
                    control={<Radio color="warning" />} 
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Warning sx={{ mr: 0.5, color: 'warning.main' }} />
                        Incomplete Task
                      </Box>
                    }
                  />
                  <FormControlLabel 
                    value="rejected" 
                    control={<Radio color="error" />} 
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Error sx={{ mr: 0.5, color: 'error.main' }} />
                        Rejected
                      </Box>
                    }
                  />
                </RadioGroup>
              </FormControl>

              <TextField
                fullWidth
                multiline
                rows={4}
                label="Final Review Comments *"
                value={finalReviewText}
                onChange={(e) => setFinalReviewText(e.target.value)}
                placeholder={
                  reviewStatus === 'task_completed' 
                    ? "Provide your final review of the successfully completed task..."
                    : reviewStatus === 'incomplete'
                    ? "Explain what needs to be completed or improved..."
                    : "Provide reasons for rejection..."
                }
                sx={{ mb: 2 }}
                required
                helperText="These comments will be visible to the employee"
              />

              {reviewStatus === 'task_completed' && (
                <>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={bonusPoints}
                        onChange={(e) => setBonusPoints(e.target.checked)}
                        color="primary"
                      />
                    }
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <CardGiftcard sx={{ mr: 1, color: 'primary.main' }} />
                        <Typography>
                          Award 25 bonus points for exceptional work
                        </Typography>
                      </Box>
                    }
                    sx={{ mb: 2 }}
                  />
                  
                  <Alert severity="success" sx={{ mb: 2 }}>
                    {(() => {
                      const job = jobs.find(j => j.id === selectedApplication?.jobId);
                      const basePoints = job?.points || 25;
                      const totalPoints = basePoints + (bonusPoints ? 25 : 0);
                      return `This will increase the employee's Blutask score by ${totalPoints} points (${basePoints} base${bonusPoints ? ' + 25 bonus' : ''}) and completed projects count by 1.`;
                    })()}
                  </Alert>
                </>
              )}
              
              {(reviewStatus === 'incomplete' || reviewStatus === 'rejected') && (
                <Alert severity="warning" sx={{ mb: 2 }}>
                  This will decrease the employee's Blutask score by 25 points and increase their incomplete task count by 1.
                </Alert>
              )}
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setFinalReviewDialog(false)}>
            Cancel
          </Button>
          <Button
            onClick={submitFinalReview}
            variant="contained"
            color={
              reviewStatus === 'task_completed' ? 'success' : 
              reviewStatus === 'incomplete' ? 'warning' : 
              'error'
            }
            startIcon={
              reviewStatus === 'task_completed' ? <TaskAlt /> : 
              reviewStatus === 'incomplete' ? <Warning /> : 
              <Error />
            }
            disabled={!finalReviewText.trim()}
          >
            Submit Review
          </Button>
        </DialogActions>
      </Dialog>

      {/* Comments Dialog */}
      <Dialog
        open={commentDialogOpen}
        onClose={() => setCommentDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography variant="h6">All Comments & Feedback</Typography>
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
                    Employee's Application Reason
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
                    Your Feedback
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
                    <Chat sx={{ mr: 1, fontSize: 20 }} />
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
                          bgcolor: msg.senderType === 'pm' ? 'primary.lighter' : 'info.lighter',
                          bgcolor: msg.senderType === 'pm' ? 'rgba(25, 118, 210, 0.08)' : 'rgba(33, 150, 243, 0.08)',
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
                    <Assignment sx={{ mr: 1, fontSize: 20 }} />
                    Employee's Task Completion Comments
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
                    Your Final Review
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

export default ReviewApplications; 