import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  applications: [],
  loading: false,
  error: null,
  employeeMetrics: {}, // Track employee metrics updates
};

const applicationsSlice = createSlice({
  name: 'applications',
  initialState,
  reducers: {
    submitApplication: (state, action) => {
      const newApplication = {
        id: `APP${Date.now()}`,
        ...action.payload,
        submittedDate: new Date().toISOString(),
        status: 'pending', // pending, approved, rejected, in_progress, pending_review, completed
        taskProgress: null,
        messages: [], // Array of messages for ongoing communication
        scoreProcessed: false, // Track if score was already processed
      };
      state.applications.push(newApplication);
    },
    updateApplicationStatus: (state, action) => {
      const { applicationId, status, feedback } = action.payload;
      const application = state.applications.find(app => app.id === applicationId);
      if (application) {
        application.status = status;
        if (feedback) {
          application.feedback = feedback;
        }
        application.reviewedDate = new Date().toISOString();
        
        // If approved, set task start date for progression
        if (status === 'approved') {
          application.taskStartDate = new Date().toISOString();
        }
      }
    },
    startTaskProgress: (state, action) => {
      const { applicationId } = action.payload;
      const application = state.applications.find(app => app.id === applicationId);
      if (application && application.status === 'approved') {
        application.status = 'in_progress';
        application.taskProgress = {
          startDate: new Date().toISOString(),
          progressPercentage: 0,
        };
      }
    },
    completeTask: (state, action) => {
      const { applicationId, completionStatus } = action.payload;
      const application = state.applications.find(app => app.id === applicationId);
      if (application) {
        application.status = 'pending_review'; // Changed from 'completed' to 'pending_review'
        application.taskProgress = {
          ...application.taskProgress,
          completionDate: new Date().toISOString(),
          completionStatus: completionStatus, // Employee's completion comments
          progressPercentage: 100,
        };
      }
    },
    finalReviewTask: (state, action) => {
      const { applicationId, finalReview, reviewStatus, bonusPoints } = action.payload;
      const application = state.applications.find(app => app.id === applicationId);
      if (application) {
        // Set status based on review - rejected/incomplete go to 'rejected', only task_completed goes to 'completed'
        application.status = (reviewStatus === 'incomplete' || reviewStatus === 'rejected') ? 'rejected' : 'completed';
        application.finalReview = {
          reviewDate: new Date().toISOString(),
          review: finalReview, // PM's final review comments
          reviewStatus: reviewStatus, // 'task_completed', 'incomplete', 'rejected'
          isSuccessful: reviewStatus === 'task_completed',
          bonusPoints: bonusPoints || 0 // Store bonus points
        };
        
        // Track if this is a successful completion for metrics
        if (reviewStatus === 'task_completed' && !application.scoreProcessed) {
          application.scoreProcessed = true;
          
          // Track employee metrics update
          const employeeId = application.employeeId;
          if (!state.employeeMetrics[employeeId]) {
            state.employeeMetrics[employeeId] = {
              blutaskScore: 0,
              completedProjects: 0,
              taskIncomplete: 0
            };
          }
          // Note: Actual score calculation with job points is done in the ReviewApplications component
          state.employeeMetrics[employeeId].completedProjects += 1;
        } else if ((reviewStatus === 'incomplete' || reviewStatus === 'rejected') && !application.scoreProcessed) {
          // Track incomplete/rejected tasks
          application.scoreProcessed = true;
          
          const employeeId = application.employeeId;
          if (!state.employeeMetrics[employeeId]) {
            state.employeeMetrics[employeeId] = {
              blutaskScore: 0,
              completedProjects: 0,
              taskIncomplete: 0
            };
          }
          state.employeeMetrics[employeeId].taskIncomplete += 1;
        }
      }
    },
    reopenApplication: (state, action) => {
      const { applicationId } = action.payload;
      const applicationIndex = state.applications.findIndex(app => app.id === applicationId);
      if (applicationIndex !== -1) {
        // Remove the application so employee can reapply
        state.applications.splice(applicationIndex, 1);
      }
    },
    addMessage: (state, action) => {
      const { applicationId, message, senderType, senderName } = action.payload;
      const application = state.applications.find(app => app.id === applicationId);
      if (application) {
        if (!application.messages) {
          application.messages = [];
        }
        application.messages.push({
          id: `MSG${Date.now()}`,
          message,
          senderType, // 'employee' or 'pm'
          senderName,
          timestamp: new Date().toISOString(),
        });
      }
    },
    getApplicationsByEmployee: (state, action) => {
      const { employeeId, employeeEmail } = action.payload;
      return state.applications.filter(
        app => app.employeeId === employeeId || app.employeeEmail === employeeEmail
      );
    },
    getApplicationsByPM: (state, action) => {
      const { pmId, pmEmail } = action.payload;
      return state.applications.filter(
        app => app.projectManagerId === pmId || app.projectManagerEmail === pmEmail
      );
    },
    getApplicationByJobAndEmployee: (state, action) => {
      const { jobId, employeeId } = action.payload;
      return state.applications.find(
        app => app.jobId === jobId && app.employeeId === employeeId
      );
    },
  },
});

export const { 
  submitApplication, 
  updateApplicationStatus, 
  startTaskProgress,
  completeTask,
  finalReviewTask,
  reopenApplication,
  addMessage,
  getApplicationsByEmployee, 
  getApplicationsByPM,
  getApplicationByJobAndEmployee 
} = applicationsSlice.actions;

export default applicationsSlice.reducer; 