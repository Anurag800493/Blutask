import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Divider,
  Alert,
  Chip,
  Grid,
  Card,
  CardContent,
  IconButton,
} from '@mui/material';
import {
  ArrowBack,
  Business,
  Person,
  AccessTime,
  Computer,
  Science,
  Email,
  Badge,
  Send,
  Chat,
  Psychology,
  EmojiEvents,
} from '@mui/icons-material';
import { submitApplication, addMessage } from '../../store/slices/applicationsSlice';
import { markJobAsTaken } from '../../store/slices/jobsSlice';

const JobDetails = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const { jobs } = useSelector((state) => state.jobs);
  const { applications } = useSelector((state) => state.applications);
  const { user } = useSelector((state) => state.auth);
  
  const [reason, setReason] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [localMessages, setLocalMessages] = useState([]);
  const messagesEndRef = useRef(null);
  
  const job = jobs.find(j => j.id === jobId);
  const existingApplication = applications.find(
    app => app.jobId === jobId && app.employeeId === user?.id
  );

  const isJobTaken = job?.status === 'taken';
  const isJobTakenByCurrentUser = isJobTaken && job?.takenBy === user?.id;
  const isJobTakenByOtherUser = isJobTaken && job?.takenBy !== user?.id;

  // Sync local messages with application messages
  useEffect(() => {
    if (existingApplication?.messages) {
      setLocalMessages(existingApplication.messages);
    }
  }, [existingApplication?.messages]);

  // Auto-scroll to bottom when new messages are added
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [localMessages]);

  useEffect(() => {
    if (!job) {
      navigate('/employee/dashboard');
    }
  }, [job, navigate]);

  useEffect(() => {
    if (existingApplication) {
      setSubmitted(true);
    }
  }, [existingApplication]);

  const handleSubmit = () => {
    if (!reason.trim()) {
      setError('Please provide a reason for applying');
      return;
    }

    if (reason.trim().length < 50) {
      setError('Please provide a more detailed reason (at least 50 characters)');
      return;
    }

    dispatch(submitApplication({
      jobId: job.id,
      jobTitle: job.projectName,
      employeeId: user.id,
      employeeName: user.name,
      employeeEmail: user.email,
      projectManagerId: job.projectManagerId,
      projectManagerName: job.projectManagerName,
      projectManagerEmail: job.projectManagerEmail,
      reason: reason.trim(),
      accountName: job.accountName,
      technology: job.technology,
    }));

    // Mark the job as taken when an employee applies
    dispatch(markJobAsTaken({
      jobId: job.id,
      employeeId: user.id,
      employeeName: user.name,
    }));

    setSubmitted(true);
    setError('');
  };

  const handleSendMessage = () => {
    if (!newMessage.trim() || !existingApplication) return;

    const messageData = {
      id: `MSG${Date.now()}`,
      message: newMessage.trim(),
      senderType: 'employee',
      senderName: user.name,
      timestamp: new Date().toISOString(),
    };

    // Add message to local state immediately for instant display
    setLocalMessages(prev => [...prev, messageData]);

    // Dispatch to Redux
    dispatch(addMessage({
      applicationId: existingApplication.id,
      message: newMessage.trim(),
      senderType: 'employee',
      senderName: user.name,
    }));

    setNewMessage('');
  };

  const getComplexityLabel = (complexity) => {
    const labels = {
      'very_complex': 'Very Complex',
      'complex': 'Complex',
      'moderate': 'Moderate'
    };
    return labels[complexity] || 'Moderate';
  };

  const getComplexityColor = (complexity) => {
    const colors = {
      'very_complex': 'error',
      'complex': 'warning',
      'moderate': 'success'
    };
    return colors[complexity] || 'default';
  };

  if (!job) {
    return null;
  }

  return (
    <Box>
      <Button
        startIcon={<ArrowBack />}
        onClick={() => navigate('/employee/dashboard')}
        sx={{ mb: 2 }}
      >
        Back to Dashboard
      </Button>

      <Paper elevation={3} sx={{ p: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
          <Box>
            <Typography variant="h4" gutterBottom>
              {job.projectName}
            </Typography>
            <Typography variant="subtitle1" color="primary" fontWeight="bold">
              Job ID: {job.id}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
            {job.complexity && (
              <Chip
                icon={<Psychology />}
                label={getComplexityLabel(job.complexity)}
                color={getComplexityColor(job.complexity)}
                size="large"
              />
            )}
            {job.points && (
              <Chip
                icon={<EmojiEvents />}
                label={`${job.points} Points`}
                color="primary"
                variant="outlined"
                size="large"
              />
            )}
            {job.isResearch && (
              <Chip
                icon={<Science />}
                label="Research Project"
                color="secondary"
                size="large"
              />
            )}
          </Box>
        </Box>

        <Typography variant="body1" paragraph sx={{ mb: 3 }}>
          {job.taskDetails}
        </Typography>

        <Divider sx={{ my: 3 }} />

        {/* Show warning if job is taken by another employee */}
        {isJobTakenByOtherUser && (
          <Alert severity="warning" sx={{ mb: 3 }}>
            This job has already been taken by {job.takenByName || 'another employee'}.
            You cannot apply for this position.
          </Alert>
        )}

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card variant="outlined">
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Project Details
                </Typography>
                
                <Box sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                  <Business sx={{ mr: 2, color: 'primary.main' }} />
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Account
                    </Typography>
                    <Typography variant="body1">
                      {job.accountName}
                    </Typography>
                  </Box>
                </Box>
                
                <Box sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                  <AccessTime sx={{ mr: 2, color: 'primary.main' }} />
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Deadline
                    </Typography>
                    <Typography variant="body1">
                      {job.deadline}
                    </Typography>
                  </Box>
                </Box>
                
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Computer sx={{ mr: 2, color: 'primary.main' }} />
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Technology Stack
                    </Typography>
                    <Typography variant="body1">
                      {job.technology}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={6}>
            <Card variant="outlined">
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Project Manager
                </Typography>
                
                <Box sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                  <Person sx={{ mr: 2, color: 'primary.main' }} />
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Name
                    </Typography>
                    <Typography variant="body1">
                      {job.projectManagerName}
                    </Typography>
                  </Box>
                </Box>
                
                <Box sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                  <Badge sx={{ mr: 2, color: 'primary.main' }} />
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Employee ID
                    </Typography>
                    <Typography variant="body1">
                      {job.projectManagerId}
                    </Typography>
                  </Box>
                </Box>
                
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Email sx={{ mr: 2, color: 'primary.main' }} />
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Email
                    </Typography>
                    <Typography variant="body1">
                      {job.projectManagerEmail}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Box sx={{ mt: 3 }}>
          <Typography variant="h6" gutterBottom>
            Skills Required
          </Typography>
          <Typography variant="body1" paragraph>
            {job.skillsRequired}
          </Typography>
        </Box>

        <Divider sx={{ my: 3 }} />

        {!submitted && !existingApplication && !isJobTakenByOtherUser ? (
          <Box>
            <Typography variant="h6" gutterBottom>
              Apply for this Job
            </Typography>
            <TextField
              fullWidth
              multiline
              rows={4}
              label="Why are you interested in this job?"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              error={!!error}
              helperText={error || 'Please provide a detailed reason (minimum 50 characters)'}
              sx={{ mb: 2 }}
            />
            <Button
              variant="contained"
              size="large"
              onClick={handleSubmit}
              disabled={!reason.trim() || isJobTakenByOtherUser}
            >
              Submit Application
            </Button>
          </Box>
        ) : isJobTakenByOtherUser ? (
          <Box>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              Application Not Available
            </Typography>
            <Typography variant="body1" color="text.secondary">
              This position is no longer available for applications.
            </Typography>
          </Box>
        ) : (
          <Box>
            <Alert severity="success" sx={{ mb: 3 }}>
              {existingApplication ? 
                `You have already applied for this position on ${new Date(existingApplication.submittedDate).toLocaleDateString()}. Your application is ${existingApplication.status.replace('_', ' ')}.` :
                'Your application has been submitted successfully! You can track its status in the "My Applications" section.'
              }
            </Alert>

            {existingApplication && (
              <>
                {/* Display Application Details */}
                <Typography variant="h6" gutterBottom>
                  Your Application Details
                </Typography>

                {/* Your Application Reason */}
                {existingApplication.reason && (
                  <Card variant="outlined" sx={{ mb: 2 }}>
                    <CardContent>
                      <Typography variant="subtitle1" gutterBottom color="primary">
                        Your Application Reason
                      </Typography>
                      <Typography variant="body2">
                        {existingApplication.reason}
                      </Typography>
                    </CardContent>
                  </Card>
                )}

                {/* PM Feedback */}
                {existingApplication.feedback && (
                  <Card variant="outlined" sx={{ mb: 2, bgcolor: 'grey.50' }}>
                    <CardContent>
                      <Typography variant="subtitle1" gutterBottom color="primary">
                        Project Manager Feedback
                      </Typography>
                      <Typography variant="body2">
                        {existingApplication.feedback}
                      </Typography>
                    </CardContent>
                  </Card>
                )}

                {/* Communication Section - Available for all application statuses */}
                {existingApplication && (
                  <Card variant="outlined" sx={{ mb: 2 }}>
                    <CardContent>
                      <Typography variant="subtitle1" gutterBottom color="primary" sx={{ display: 'flex', alignItems: 'center' }}>
                        <Chat sx={{ mr: 1 }} />
                        Task Communication
                      </Typography>
                      
                      <Paper variant="outlined" sx={{ p: 2, bgcolor: 'grey.50' }}>
                        {/* Messages Display */}
                        <Box sx={{ maxHeight: 250, overflow: 'auto', mb: 2 }}>
                          {localMessages && localMessages.length > 0 ? (
                            <>
                              {localMessages.map((msg) => (
                                <Box 
                                  key={msg.id} 
                                  sx={{ 
                                    mb: 1.5,
                                    display: 'flex',
                                    justifyContent: msg.senderType === 'employee' ? 'flex-end' : 'flex-start'
                                  }}
                                >
                                  <Box sx={{ maxWidth: '70%' }}>
                                    <Typography variant="caption" color="text.secondary">
                                      {msg.senderName} • {new Date(msg.timestamp).toLocaleString()}
                                    </Typography>
                                    <Paper
                                      sx={{ 
                                        p: 1.5, 
                                        bgcolor: msg.senderType === 'employee' ? 'primary.main' : 'grey.200',
                                        color: msg.senderType === 'employee' ? 'white' : 'text.primary',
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
                              No messages yet. Start a conversation with the Project Manager.
                            </Typography>
                          )}
                        </Box>

                        {/* Message Input */}
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <TextField
                            fullWidth
                            size="small"
                            placeholder="Type a message to the Project Manager..."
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
                    </CardContent>
                  </Card>
                )}

                {/* Communication History (Read-only for backward compatibility) */}
                {existingApplication?.messages && existingApplication.messages.length > 0 && false && (
                  <Card variant="outlined" sx={{ mb: 2 }}>
                    <CardContent>
                      <Typography variant="subtitle1" gutterBottom color="primary">
                        Communication History
                      </Typography>
                      <Box sx={{ maxHeight: 200, overflow: 'auto' }}>
                        {existingApplication.messages.map((msg) => (
                          <Box key={msg.id} sx={{ mb: 1.5 }}>
                            <Typography variant="caption" color="text.secondary">
                              {msg.senderName} • {new Date(msg.timestamp).toLocaleString()}
                            </Typography>
                            <Paper sx={{ 
                              p: 1, 
                              bgcolor: msg.senderType === 'employee' ? 'info.lighter' : 'grey.100',
                              bgcolor: msg.senderType === 'employee' ? 'rgba(33, 150, 243, 0.08)' : 'rgba(0, 0, 0, 0.04)',
                              mt: 0.5
                            }}>
                              <Typography variant="body2">
                                {msg.message}
                              </Typography>
                            </Paper>
                          </Box>
                        ))}
                      </Box>
                    </CardContent>
                  </Card>
                )}

                {/* Action Buttons */}
                <Box sx={{ mt: 2, display: 'flex', gap: 2 }}>
                  <Button
                    variant="outlined"
                    onClick={() => navigate('/employee/applications')}
                  >
                    View All Applications
                  </Button>
                  {(existingApplication.status === 'approved' || existingApplication.status === 'in_progress' || existingApplication.status === 'pending_review') && (
                    <Button
                      variant="contained"
                      onClick={() => navigate(`/employee/task-completion/${existingApplication.id}`, { 
                        state: { application: existingApplication } 
                      })}
                    >
                      {existingApplication.status === 'approved' ? 'Start Task' : 'View Task Progress'}
                    </Button>
                  )}
                </Box>
              </>
            )}
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default JobDetails; 