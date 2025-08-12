import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Grid,
  Card,
  CardContent,
  LinearProgress,
  Alert,
  Chip,
  Divider,
  IconButton,
} from '@mui/material';
import {
  ArrowBack,
  Timer,
  Business,
  Person,
  Computer,
  CheckCircle,
  Assignment,
  CalendarToday,
  Warning,
  Comment,
  RateReview,
  EmojiEvents,
  Send,
  Chat,
  Error,
} from '@mui/icons-material';
import { startTaskProgress, completeTask, addMessage } from '../../store/slices/applicationsSlice';

const TaskCompletion = () => {
  const { applicationId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  
  const { applications } = useSelector((state) => state.applications);
  const { jobs } = useSelector((state) => state.jobs);
  const { user } = useSelector((state) => state.auth);
  
  const [taskStatus, setTaskStatus] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [localMessages, setLocalMessages] = useState([]);
  const messagesEndRef = useRef(null);
  
  // Get application from state or location
  const application = location.state?.application || 
    applications.find(app => app.id === applicationId);
  
  const job = jobs.find(j => j.id === application?.jobId);

  // Sync local messages with application messages
  useEffect(() => {
    if (application?.messages) {
      setLocalMessages(application.messages);
    }
  }, [application?.messages]);

  // Auto-scroll to bottom when new messages are added
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [localMessages]);

  // Calculate days left
  const calculateDaysLeft = () => {
    if (!job?.deadline || !application?.taskStartDate) return 'N/A';
    
    const startDate = new Date(application.taskStartDate);
    const deadlineMatch = job.deadline.match(/(\d+)\s*(days?|weeks?|months?)/i);
    
    if (!deadlineMatch) return 'N/A';
    
    const [, amount, unit] = deadlineMatch;
    const deadlineDate = new Date(startDate);
    
    switch(unit.toLowerCase()) {
      case 'day':
      case 'days':
        deadlineDate.setDate(deadlineDate.getDate() + parseInt(amount));
        break;
      case 'week':
      case 'weeks':
        deadlineDate.setDate(deadlineDate.getDate() + (parseInt(amount) * 7));
        break;
      case 'month':
      case 'months':
        deadlineDate.setMonth(deadlineDate.getMonth() + parseInt(amount));
        break;
    }
    
    const today = new Date();
    const daysLeft = Math.ceil((deadlineDate - today) / (1000 * 60 * 60 * 24));
    
    return daysLeft;
  };

  const daysLeft = calculateDaysLeft();
  const isOverdue = typeof daysLeft === 'number' && daysLeft < 0;

  useEffect(() => {
    if (!application) {
      navigate('/employee/applications');
      return;
    }
    
    // Start task progress if it's approved but not yet in progress
    if (application.status === 'approved' && !application.taskProgress) {
      dispatch(startTaskProgress({ applicationId: application.id }));
    }
  }, [application, dispatch, navigate, applicationId]);

  const handleFinishTask = () => {
    if (!taskStatus.trim()) {
      setError('Please provide detailed status of the task');
      return;
    }

    if (taskStatus.trim().length < 50) {
      setError('Please provide more detailed status (at least 50 characters)');
      return;
    }

    dispatch(completeTask({
      applicationId: application.id,
      completionStatus: taskStatus.trim(),
    }));

    setShowSuccess(true);
    setTimeout(() => {
      navigate('/employee/applications');
    }, 2000);
  };

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;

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
      applicationId: application.id,
      message: newMessage.trim(),
      senderType: 'employee',
      senderName: user.name,
    }));

    setNewMessage('');
  };

  if (!application || !job) {
    return null;
  }

  const isCompleted = application.status === 'completed';
  const isPendingReview = application.status === 'pending_review';
  const isRejected = application.status === 'rejected';

  return (
    <Box>
      <Button
        startIcon={<ArrowBack />}
        onClick={() => navigate('/employee/applications')}
        sx={{ mb: 2 }}
      >
        Back to Applications
      </Button>

      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom>
          Task Completion
        </Typography>

        <Divider sx={{ my: 3 }} />

        {/* Task Overview */}
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Typography variant="h6" gutterBottom>
              {job.projectName}
            </Typography>
            
            <Typography variant="body1" paragraph>
              {job.taskDetails}
            </Typography>

            {/* Task Details */}
            <Grid container spacing={2} sx={{ mt: 2 }}>
              <Grid item xs={12} sm={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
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
              </Grid>

              <Grid item xs={12} sm={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Person sx={{ mr: 2, color: 'primary.main' }} />
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Project Manager
                    </Typography>
                    <Typography variant="body1">
                      {job.projectManagerName}
                    </Typography>
                  </Box>
                </Box>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Computer sx={{ mr: 2, color: 'primary.main' }} />
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Technology
                    </Typography>
                    <Typography variant="body1">
                      {job.technology}
                    </Typography>
                  </Box>
                </Box>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <CalendarToday sx={{ mr: 2, color: 'primary.main' }} />
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Start Date
                    </Typography>
                    <Typography variant="body1">
                      {application.taskStartDate ? 
                        new Date(application.taskStartDate).toLocaleDateString() : 
                        'Not started'}
                    </Typography>
                  </Box>
                </Box>
              </Grid>
            </Grid>

            {/* PM Feedback Section */}
            {application.feedback && (
              <Box sx={{ mt: 3, p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
                <Typography variant="subtitle2" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                  <Comment sx={{ mr: 1, fontSize: 18 }} />
                  PM Initial Feedback
                </Typography>
                <Typography variant="body2" sx={{ ml: 3 }}>
                  {application.feedback}
                </Typography>
              </Box>
            )}

            {/* Ongoing Communication Section - Available for all statuses except rejected/completed */}
            {(application.status === 'pending' || application.status === 'approved' || application.status === 'in_progress' || application.status === 'pending_review') && (
              <Box sx={{ mt: 3 }}>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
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
                        No messages yet. Start a conversation {application.status === 'pending' ? 'with the Project Manager' : 'about your task progress'}.
                      </Typography>
                    )}
                  </Box>

                  {/* Message Input */}
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder={application.status === 'pending' ? "Type a message to the Project Manager..." : "Type a message about your task progress..."}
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
              </Box>
            )}
          </Grid>

          {/* Days Left Card */}
          <Grid item xs={12} md={4}>
            {isCompleted ? (
              // Congratulations Card for Completed Tasks
              <Card sx={{ 
                background: 'linear-gradient(135deg, #4caf50 0%, #8bc34a 100%)',
                color: 'white'
              }}>
                <CardContent sx={{ textAlign: 'center' }}>
                  <CheckCircle sx={{ fontSize: 64, mb: 2 }} />
                  <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold' }}>
                    Congratulations!
                  </Typography>
                  <Typography variant="h6" gutterBottom>
                    Task Completed
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 2, mb: 3 }}>
                    You have successfully completed this task
                  </Typography>
                  
                  <Box sx={{ mt: 3 }}>
                    <Typography variant="body2" gutterBottom>
                      Progress
                    </Typography>
                    <LinearProgress 
                      variant="determinate" 
                      value={100} 
                      sx={{ 
                        height: 10, 
                        borderRadius: 5,
                        backgroundColor: 'rgba(255,255,255,0.3)',
                        '& .MuiLinearProgress-bar': {
                          backgroundColor: 'white'
                        }
                      }}
                    />
                    <Typography variant="body2" sx={{ mt: 1 }}>
                      100% Complete
                    </Typography>
                  </Box>

                  {application.finalReview?.reviewStatus === 'task_completed' && (
                    <Chip 
                      icon={<EmojiEvents />} 
                      label="Successful Delivery" 
                      sx={{ 
                        mt: 2, 
                        backgroundColor: 'rgba(255,255,255,0.2)',
                        color: 'white',
                        fontWeight: 'bold'
                      }} 
                    />
                  )}
                </CardContent>
              </Card>
            ) : (
              // Days Left Card for Active Tasks
              <Card sx={{ 
                background: isOverdue ? 
                  'linear-gradient(135deg, #f44336 0%, #e91e63 100%)' :
                  daysLeft <= 7 ? 
                  'linear-gradient(135deg, #ff9800 0%, #ff5722 100%)' :
                  'linear-gradient(135deg, #4caf50 0%, #8bc34a 100%)',
                color: 'white'
              }}>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Timer sx={{ fontSize: 48, mb: 2 }} />
                  <Typography variant="h6" gutterBottom>
                    Days Left
                  </Typography>
                  <Typography variant="h2" sx={{ fontWeight: 'bold' }}>
                    {isOverdue ? `${Math.abs(daysLeft)}` : daysLeft}
                  </Typography>
                  {isOverdue && (
                    <Chip 
                      icon={<Warning />} 
                      label="OVERDUE" 
                      sx={{ 
                        mt: 2, 
                        backgroundColor: 'rgba(255,255,255,0.2)',
                        color: 'white'
                      }} 
                    />
                  )}
                  <Typography variant="body2" sx={{ mt: 2 }}>
                    Deadline: {job.deadline}
                  </Typography>
                </CardContent>
              </Card>
            )}

            {application.taskProgress && !isCompleted && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="body2" gutterBottom>
                  Progress
                </Typography>
                <LinearProgress 
                  variant="determinate" 
                  value={application.taskProgress?.progressPercentage || 0} 
                  sx={{ height: 10, borderRadius: 5 }}
                />
              </Box>
            )}
          </Grid>
        </Grid>

        <Divider sx={{ my: 3 }} />

        {/* Task Completion Section */}
        {!isCompleted && !isPendingReview && !isRejected ? (
          <Box>
            <Typography variant="h6" gutterBottom>
              Complete the task and submit for review
            </Typography>

            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}

            {showSuccess && (
              <Alert severity="success" sx={{ mb: 2 }}>
                Task submitted for review! Redirecting...
              </Alert>
            )}

            <TextField
              fullWidth
              multiline
              rows={4}
              label="Provide detailed status of the task *"
              placeholder="Please describe what has been completed, any challenges faced, and the final deliverables..."
              value={taskStatus}
              onChange={(e) => {
                setTaskStatus(e.target.value);
                setError('');
              }}
              sx={{ mb: 2 }}
              required
              helperText={`${taskStatus.length}/50 characters minimum`}
              error={taskStatus.length > 0 && taskStatus.length < 50}
            />

            <Button
              variant="contained"
              size="large"
              startIcon={<CheckCircle />}
              onClick={handleFinishTask}
              disabled={!taskStatus.trim() || taskStatus.trim().length < 50 || showSuccess}
            >
              Finish Task
            </Button>
          </Box>
        ) : (
          <Box>
            {isPendingReview && (
              <Alert severity="warning" icon={<RateReview />}>
                <Typography variant="body1">
                  <strong>Status:</strong> Task submitted and pending PM review
                </Typography>
                {application.taskProgress?.completionStatus && (
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Your Submitted Comments:
                    </Typography>
                    <Typography variant="body2" sx={{ ml: 2 }}>
                      {application.taskProgress.completionStatus}
                    </Typography>
                  </Box>
                )}
              </Alert>
            )}

            {isRejected && (
              <Alert 
                severity={application.finalReview?.reviewStatus === 'incomplete' ? 'warning' : 'error'} 
                icon={application.finalReview?.reviewStatus === 'incomplete' ? <Warning /> : <Error />}
              >
                <Typography variant="body1">
                  <strong>Status:</strong> Task {
                    application.finalReview?.reviewStatus === 'incomplete' ? 'Marked as Incomplete' :
                    application.finalReview?.reviewStatus === 'rejected' ? 'Rejected' :
                    'Rejected'
                  }
                </Typography>
                {application.taskProgress?.completionStatus && (
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Your Task Completion Comments:
                    </Typography>
                    <Typography variant="body2" sx={{ ml: 2 }}>
                      {application.taskProgress.completionStatus}
                    </Typography>
                  </Box>
                )}
                {application.finalReview && (
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      PM Final Review:
                    </Typography>
                    <Typography variant="body2" sx={{ ml: 2 }}>
                      {application.finalReview.review}
                    </Typography>
                    <Chip 
                      label={
                        application.finalReview.reviewStatus === 'incomplete' ? "Incomplete Task" :
                        application.finalReview.reviewStatus === 'rejected' ? "Rejected" :
                        "Rejected"
                      }
                      color={
                        application.finalReview.reviewStatus === 'incomplete' ? "warning" :
                        "error"
                      }
                      size="small"
                      sx={{ ml: 2, mt: 1 }}
                    />
                    <Box sx={{ mt: 2, p: 2, bgcolor: 'warning.light', bgcolor: 'rgba(255, 152, 0, 0.1)', borderRadius: 1 }}>
                      <Typography variant="body2" color="warning.dark" sx={{ fontWeight: 'bold' }}>
                        ⚠️ This task has been {application.finalReview.reviewStatus === 'incomplete' ? 'marked as incomplete' : 'rejected'}
                      </Typography>
                      <Typography variant="body2" color="warning.dark" sx={{ ml: 2, mt: 1 }}>
                        • The job may be reopened by the PM for you to reapply
                      </Typography>
                      <Typography variant="body2" color="warning.dark" sx={{ ml: 2 }}>
                        • Please review the PM's feedback above
                      </Typography>
                    </Box>
                  </Box>
                )}
              </Alert>
            )}

            {isCompleted && (
              <Alert 
                severity={
                  application.finalReview?.reviewStatus === 'task_completed' ? 'success' : 
                  application.finalReview?.reviewStatus === 'incomplete' ? 'warning' : 
                  application.finalReview?.reviewStatus === 'rejected' ? 'error' : 
                  'info'
                } 
                icon={
                  application.finalReview?.reviewStatus === 'task_completed' ? <Assignment /> :
                  application.finalReview?.reviewStatus === 'incomplete' ? <Warning /> :
                  application.finalReview?.reviewStatus === 'rejected' ? <Error /> :
                  <Assignment />
                }
              >
                <Typography variant="body1">
                  <strong>Status:</strong> Task {
                    application.finalReview?.reviewStatus === 'task_completed' ? 'Completed Successfully' :
                    application.finalReview?.reviewStatus === 'incomplete' ? 'Marked as Incomplete' :
                    application.finalReview?.reviewStatus === 'rejected' ? 'Rejected' :
                    'Completed'
                  }
                </Typography>
                {application.taskProgress?.completionStatus && (
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Your Task Completion Comments:
                    </Typography>
                    <Typography variant="body2" sx={{ ml: 2 }}>
                      {application.taskProgress.completionStatus}
                    </Typography>
                  </Box>
                )}
                {application.finalReview && (
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      PM Final Review:
                    </Typography>
                    <Typography variant="body2" sx={{ ml: 2 }}>
                      {application.finalReview.review}
                    </Typography>
                    <Chip 
                      label={
                        application.finalReview.reviewStatus === 'task_completed' ? "Task Completed" :
                        application.finalReview.reviewStatus === 'incomplete' ? "Incomplete Task" :
                        application.finalReview.reviewStatus === 'rejected' ? "Rejected" :
                        application.finalReview.isSuccessful ? "Successful" : "Needs Improvement"
                      }
                      color={
                        application.finalReview.reviewStatus === 'task_completed' ? "success" :
                        application.finalReview.reviewStatus === 'incomplete' ? "warning" :
                        application.finalReview.reviewStatus === 'rejected' ? "error" :
                        application.finalReview.isSuccessful ? "success" : "warning"
                      }
                      size="small"
                      sx={{ ml: 2, mt: 1 }}
                    />
                    {application.finalReview.reviewStatus === 'task_completed' && (
                      <Box sx={{ mt: 2, p: 2, bgcolor: 'success.light', bgcolor: 'rgba(76, 175, 80, 0.1)', borderRadius: 1 }}>
                        <Typography variant="body2" color="success.dark" sx={{ fontWeight: 'bold' }}>
                          🎉 Congratulations! Your successful completion has earned you:
                        </Typography>
                        <Typography variant="body2" color="success.dark" sx={{ ml: 2, mt: 1 }}>
                          • +10 points to your Blutask Meter
                        </Typography>
                        <Typography variant="body2" color="success.dark" sx={{ ml: 2 }}>
                          • +1 to your Completed Projects count
                        </Typography>
                      </Box>
                    )}
                    {(application.finalReview.reviewStatus === 'incomplete' || application.finalReview.reviewStatus === 'rejected') && (
                      <Box sx={{ mt: 2, p: 2, bgcolor: 'warning.light', bgcolor: 'rgba(255, 152, 0, 0.1)', borderRadius: 1 }}>
                        <Typography variant="body2" color="warning.dark" sx={{ fontWeight: 'bold' }}>
                          ⚠️ This task has been {application.finalReview.reviewStatus === 'incomplete' ? 'marked as incomplete' : 'rejected'}
                        </Typography>
                        <Typography variant="body2" color="warning.dark" sx={{ ml: 2, mt: 1 }}>
                          • +1 to your Incomplete/Rejected Tasks count
                        </Typography>
                        <Typography variant="body2" color="warning.dark" sx={{ ml: 2 }}>
                          • Please review the PM's feedback above
                        </Typography>
                      </Box>
                    )}
                  </Box>
                )}
              </Alert>
            )}
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default TaskCompletion; 