import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  DialogActions,
  Alert,
  Container,
  Avatar,
  Chip,
  Divider,
} from '@mui/material';
import {
  AccountCircle,
  Work,
  History,
  Logout,
  Palette,
  EmojiEvents,
  Dashboard,
} from '@mui/icons-material';
import { logout, loginPM, clearError } from '../../store/slices/authSlice';
import { useTheme } from '../../context/ThemeContext';

const Layout = ({ children }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const { isAuthenticated, user, userType, error } = useSelector((state) => state.auth);
  const { applications } = useSelector((state) => state.applications);
  const { theme, currentTheme, themes, changeTheme } = useTheme();
  
  const [pmModalOpen, setPmModalOpen] = useState(false);
  const [pmCredentials, setPmCredentials] = useState({ userId: '', password: '' });
  const [anchorEl, setAnchorEl] = useState(null);
  const [themeAnchorEl, setThemeAnchorEl] = useState(null);

  // Calculate real-time metrics based on completed applications
  const calculateMetrics = () => {
    if (userType !== 'employee' || !user) return { blutaskMeter: user?.blutaskMeter || 0, completedProjects: user?.completedProjects || 0 };
    
    const userApplications = applications.filter(
      app => app.employeeId === user?.id
    );
    
    const successfulCompletions = userApplications.filter(
      app => app.status === 'completed' && app.finalReview?.isSuccessful
    );
    
    const additionalMeter = successfulCompletions.length * 10;
    const additionalProjects = successfulCompletions.length;
    
    return {
      blutaskMeter: Math.min(100, (user?.blutaskMeter || 0) + additionalMeter),
      completedProjects: (user?.completedProjects || 0) + additionalProjects
    };
  };

  const metrics = calculateMetrics();

  const handleMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleThemeMenu = (event) => {
    setThemeAnchorEl(event.currentTarget);
  };

  const handleThemeClose = () => {
    setThemeAnchorEl(null);
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
    handleClose();
  };

  const handlePMLogin = () => {
    dispatch(loginPM(pmCredentials));
  };

  const handleThemeChange = (themeName) => {
    changeTheme(themeName);
    handleThemeClose();
  };

  const getWelcomeMessage = () => {
    const hour = new Date().getHours();
    let greeting = 'Good day';
    
    if (hour < 12) greeting = 'Good morning';
    else if (hour < 17) greeting = 'Good afternoon';
    else greeting = 'Good evening';
    
    return `${greeting}, ${user?.name}!`;
  };

  useEffect(() => {
    if (userType === 'pm' && pmModalOpen) {
      setPmModalOpen(false);
      navigate('/pm/dashboard');
    }
  }, [userType, pmModalOpen, navigate]);

  useEffect(() => {
    if (error) {
      setTimeout(() => {
        dispatch(clearError());
      }, 3000);
    }
  }, [error, dispatch]);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <AppBar position="static">
        <Toolbar>
          <Box sx={{ display: 'flex', alignItems: 'baseline', cursor: 'pointer', mr: 3 }} onClick={() => {
            if (isAuthenticated) {
              navigate(userType === 'employee' ? '/employee/dashboard' : '/pm/dashboard');
            } else {
              navigate('/login');
            }
          }}>
            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
              BLUTASK
            </Typography>
            <Typography variant="body2" sx={{ ml: 1, opacity: 0.9 }}>
              by Cognizant
            </Typography>
          </Box>
          
          {/* Welcome Message */}
          {isAuthenticated && (
            <Box sx={{ flexGrow: 1, display: 'flex', alignItems: 'center' }}>
              <Typography variant="h6" sx={{ 
                fontWeight: 400,
                fontSize: '1.1rem',
                color: 'rgba(255, 255, 255, 0.95)'
              }}>
                {getWelcomeMessage()}
              </Typography>
              {/* Show Blutask Meter for Employees */}
              {isAuthenticated && userType === 'employee' && (
                <Chip
                  icon={<EmojiEvents />}
                  label={`Blutask Meter: ${metrics.blutaskMeter}%`}
                  color="secondary"
                  variant="outlined"
                  sx={{ 
                    mr: 2,
                    borderColor: 'rgba(255, 255, 255, 0.7)',
                    color: 'white',
                    '& .MuiChip-icon': {
                      color: 'gold'
                    }
                  }}
                />
              )}
            </Box>
          )}
          
          {!isAuthenticated && location.pathname === '/login' && (
            <>
              <Box sx={{ flexGrow: 1 }} />
              <Button className={"pmLoginLnk"} color="inherit" onClick={() => setPmModalOpen(true)}>
                Login as Project manager
              </Button>
            </>
          )}
          
          {isAuthenticated && (
            <>
              {userType === 'employee' && (
                <>
                  <Button
                    color="inherit"
                    startIcon={<Dashboard />}
                    onClick={() => navigate('/employee/dashboard')}
                    size="small"
                  >
                    Dashboard
                  </Button>
                  <Button
                    color="inherit"
                    startIcon={<History />}
                    onClick={() => navigate('/employee/applications')}
                    size="small"
                  >
                    My Applications
                  </Button>
                </>
              )}
              
              {userType === 'pm' && (
                <>
                  <Button
                    color="inherit"
                    startIcon={<Dashboard />}
                    onClick={() => navigate('/pm/dashboard')}
                    size="small"
                  >
                    Dashboard
                  </Button>
                  <Button
                    color="inherit"
                    startIcon={<Work />}
                    onClick={() => navigate('/pm/post-job')}
                    size="small"
                  >
                    Post Job
                  </Button>
                  <Button
                    color="inherit"
                    startIcon={<History />}
                    onClick={() => navigate('/pm/applications')}
                    size="small"
                  >
                    Review Applications
                  </Button>
                </>
              )}
              
              {/* Theme Switcher */}
              <IconButton
                size="large"
                onClick={handleThemeMenu}
                color="inherit"
                sx={{ ml: 1 }}
              >
                <Palette />
              </IconButton>
              <Menu
                anchorEl={themeAnchorEl}
                open={Boolean(themeAnchorEl)}
                onClose={handleThemeClose}
              >
                <MenuItem disabled>
                  <Typography variant="body2" fontWeight="bold">
                    Select Theme
                  </Typography>
                </MenuItem>
                <Divider />
                {Object.entries(themes).map(([key, theme]) => (
                  <MenuItem
                    key={key}
                    onClick={() => handleThemeChange(key)}
                    selected={currentTheme === key}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                      <Box
                        sx={{
                          width: 20,
                          height: 20,
                          borderRadius: '50%',
                          backgroundColor: theme.palette.primary.main,
                          mr: 2,
                          border: '2px solid',
                          borderColor: theme.palette.secondary?.main || theme.palette.primary.dark,
                        }}
                      />
                      {theme.name}
                    </Box>
                  </MenuItem>
                ))}
              </Menu>
              
              {/* Profile Picture and Menu */}
              <IconButton
                size="large"
                onClick={handleMenu}
                color="inherit"
                sx={{ ml: 1 }}
              >
                {user?.profilePicture ? (
                  <Avatar 
                    src={user.profilePicture} 
                    alt={user.name}
                    sx={{ width: 32, height: 32 }}
                  />
                ) : (
                  <AccountCircle />
                )}
              </IconButton>
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleClose}
              >
                <MenuItem disabled>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Avatar 
                      src={user?.profilePicture} 
                      alt={user?.name}
                      sx={{ width: 40, height: 40, mr: 2 }}
                    />
                    <Box>
                      <Typography variant="body2" fontWeight="bold">
                        {user?.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {userType === 'pm' ? 'Project Manager' : 'Employee'} • {user?.id}
                      </Typography>
                      {userType === 'employee' && user?.completedProjects !== undefined && (
                        <Typography variant="caption" display="block" color="primary">
                          {user.completedProjects} Projects Completed
                        </Typography>
                      )}
                    </Box>
                  </Box>
                </MenuItem>
                <Divider />
                <MenuItem onClick={handleLogout}>
                  <Logout fontSize="small" sx={{ mr: 1 }} />
                  Logout
                </MenuItem>
              </Menu>
            </>
          )}
        </Toolbar>
      </AppBar>
      
      <Box component="main" sx={{ flexGrow: 1, bgcolor: 'background.default', p: 3 }}>
        <Container maxWidth="xl">
          {children}
        </Container>
      </Box>
      
      {/* PM Login Modal */}
      <Dialog open={pmModalOpen} onClose={() => setPmModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Project Manager Login</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <TextField
            autoFocus
            margin="dense"
            label="User ID or Email"
            type="text"
            fullWidth
            variant="outlined"
            value={pmCredentials.userId}
            onChange={(e) => setPmCredentials({ ...pmCredentials, userId: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Password"
            type="password"
            fullWidth
            variant="outlined"
            value={pmCredentials.password}
            onChange={(e) => setPmCredentials({ ...pmCredentials, password: e.target.value })}
            helperText="Default password: 123"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPmModalOpen(false)}>Cancel</Button>
          <Button onClick={handlePMLogin} variant="contained">Login</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Layout; 