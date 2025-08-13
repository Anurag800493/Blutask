import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { store } from './store/store';
import CustomThemeProvider, { useTheme } from './context/ThemeContext';

// Components
import Layout from './components/Layout/Layout';
import EmployeeLogin from './components/Auth/EmployeeLogin';
import EmployeeDashboard from './components/Employee/EmployeeDashboard';
import JobDetails from './components/Employee/JobDetails';
import ApplicationHistory from './components/Employee/ApplicationHistory';
import TaskCompletion from './components/Employee/TaskCompletion';
import PMDashboard from './components/PM/PMDashboard';
import PostJob from './components/PM/PostJob';
import ReviewApplications from './components/PM/ReviewApplications';
import ProtectedRoute from './components/Auth/ProtectedRoute';

// Inner App component that uses the theme
function AppContent() {
  const { theme } = useTheme();
  
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Navigate to="/login" />} />
            <Route path="/login" element={<EmployeeLogin />} />
            
            {/* Employee Routes */}
            <Route
              path="/employee/dashboard"
              element={
                <ProtectedRoute userType="employee">
                  <EmployeeDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/employee/job/:jobId"
              element={
                <ProtectedRoute userType="employee">
                  <JobDetails />
                </ProtectedRoute>
              }
            />
            <Route
              path="/employee/applications"
              element={
                <ProtectedRoute userType="employee">
                  <ApplicationHistory />
                </ProtectedRoute>
              }
            />
            <Route
              path="/employee/task-completion/:applicationId"
              element={
                <ProtectedRoute userType="employee">
                  <TaskCompletion />
                </ProtectedRoute>
              }
            />
            
            {/* PM Routes */}
            <Route
              path="/pm/dashboard"
              element={
                <ProtectedRoute userType="pm">
                  <PMDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/pm/post-job"
              element={
                <ProtectedRoute userType="pm">
                  <PostJob />
                </ProtectedRoute>
              }
            />
            <Route
              path="/pm/applications"
              element={
                <ProtectedRoute userType="pm">
                  <ReviewApplications />
                </ProtectedRoute>
              }
            />
          </Routes>
        </Layout>
      </Router>
    </ThemeProvider>
  );
}

// Main App component with providers
function App() {
  return (
    <Provider store={store}>
      <CustomThemeProvider>
        <AppContent />
      </CustomThemeProvider>
    </Provider>
  );
}

export default App; 