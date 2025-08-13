import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  Grid,
  Card,
  CardContent,
} from '@mui/material';
import { Login, Work, Campaign } from '@mui/icons-material';
import { loginEmployee, clearError } from '../../store/slices/authSlice';

const EmployeeLogin = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, userType, error } = useSelector((state) => state.auth);
  
  const [credentials, setCredentials] = useState({
    userId: '',
    password: '',
  });
  const triggerJobFair = true

  useEffect(() => {
    if (isAuthenticated && userType === 'employee') {
      navigate('/employee/dashboard');
    }
  }, [isAuthenticated, userType, navigate]);

  useEffect(() => {
    if (error) {
      setTimeout(() => {
        dispatch(clearError());
      }, 3000);
    }
  }, [error, dispatch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(loginEmployee(credentials));
  };

  const handleDemoLogin = (userId, password) => {
    setCredentials({ userId, password });
    dispatch(loginEmployee({ userId, password }));
  };

  return (
    <Container component="main" maxWidth="sm">
      <Box
        sx={{
          marginTop: 6,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Paper elevation={3} sx={{ padding: 3, width: '100%' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
            <Work sx={{ fontSize: 32, mr: 1.5, color: 'primary.main' }} />
            <Typography component="h1" variant="h5">
              Employee Login
            </Typography>
          </Box>
          
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2, textAlign: 'center' }}>
            Welcome to Blutask - Cognizant's internal job portal
          </Typography>
          
          {/* Moving notification banner */}
          {triggerJobFair && (<Box
            sx={{
              width: '100%',
              overflow: 'hidden',
              backgroundColor: 'primary.main',
              borderRadius: 1,
              mb: 2,
              py: 1,
              position: 'relative',
              '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                width: '20px',
                height: '100%',
                background: 'linear-gradient(90deg, rgba(255,255,255,0.3) 0%, transparent 100%)',
                zIndex: 2,
              },
              '&::after': {
                content: '""',
                position: 'absolute',
                top: 0,
                right: 0,
                width: '20px',
                height: '100%',
                background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.3) 100%)',
                zIndex: 2,
              }
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                animation: 'scroll-left 20s linear infinite',
                whiteSpace: 'nowrap',
                '@keyframes scroll-left': {
                  '0%': {
                    transform: 'translateX(100%)',
                  },
                  '100%': {
                    transform: 'translateX(-100%)',
                  },
                },
              }}
            >
              <Campaign sx={{ color: 'white', mr: 1, fontSize: 20 }} />
              <Typography
                variant="body1"
                sx={{
                  color: 'white',
                  fontWeight: 500,
                  letterSpacing: 0.5,
                }}
              >
                Job fair is coming soon, stay tuned!
              </Typography>
            </Box>
          </Box>)}
          
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          
          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              margin="dense"
              required
              fullWidth
              id="userId"
              label="Employee ID or Email"
              name="userId"
              autoComplete="username"
              autoFocus
              size="small"
              value={credentials.userId}
              onChange={(e) => setCredentials({ ...credentials, userId: e.target.value })}
            />
            <TextField
              margin="dense"
              required
              fullWidth
              name="password"
              label="Password"
              type="password"
              id="password"
              autoComplete="current-password"
              size="small"
              value={credentials.password}
              onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
              sx={{ mb: 2 }}
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="small"
              sx={{ mt: 1, mb: 2, py: 1 }}
              startIcon={<Login sx={{ fontSize: 18 }} />}
            >
              Sign In
            </Button>
          </Box>
          
          <Box sx={{ mt: 3 }}>
            <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 'bold' }}>
              Demo Accounts
            </Typography>
            <Grid container spacing={1.5}>
              <Grid item xs={12} sm={4}>
                <Card sx={{ backgroundColor: 'background.default' }}>
                  <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                    <Typography variant="caption" color="text.secondary">
                      Employee 1
                    </Typography>
                    <Typography variant="body2" sx={{ fontSize: '0.75rem' }}>
                      ID: 800493
                    </Typography>
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => handleDemoLogin('800493', 'password123')}
                      sx={{ mt: 0.5, fontSize: '0.7rem', py: 0.25 }}
                      fullWidth
                    >
                      Login
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Card sx={{ backgroundColor: 'background.default' }}>
                  <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                    <Typography variant="caption" color="text.secondary">
                      Employee 2
                    </Typography>
                    <Typography variant="body2" sx={{ fontSize: '0.75rem' }}>
                      ID: EMP002
                    </Typography>
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => handleDemoLogin('EMP002', 'password123')}
                      sx={{ mt: 0.5, fontSize: '0.7rem', py: 0.25 }}
                      fullWidth
                    >
                      Login
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Card sx={{ backgroundColor: 'background.default' }}>
                  <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                    <Typography variant="caption" color="text.secondary">
                      Project Manager
                    </Typography>
                    <Typography variant="body2" sx={{ fontSize: '0.75rem' }}>
                      Click button above
                    </Typography>
                    <Typography variant="caption" display="block" sx={{ fontSize: '0.65rem', mt: 0.5 }}>
                      (Top right corner)
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default EmployeeLogin; 