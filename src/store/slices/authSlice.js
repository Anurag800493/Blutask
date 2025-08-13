import { createSlice } from '@reduxjs/toolkit';

// Mock users data with profile pictures and blutask score
const mockEmployees = [
  { 
    id: '800493', 
    email: '800493@cognizant.com', 
    password: 'password123', 
    name: 'Anurag Chaturvedi',
    profilePicture: '/Image.jpg',
    blutaskScore: 750,
    completedProjects: 12,
    taskIncomplete: 2
  },
  { 
    id: 'EMP002', 
    email: 'jane.smith@cognizant.com', 
    password: 'password123', 
    name: 'Jane Smith',
    profilePicture: 'https://ui-avatars.com/api/?name=Jane+Smith&background=9c27b0&color=fff&size=200',
    blutaskScore: 600,
    completedProjects: 8,
    taskIncomplete: 1
  },
  { 
    id: 'EMP003', 
    email: 'alex.johnson@cognizant.com', 
    password: 'password123', 
    name: 'Alex Johnson',
    profilePicture: 'https://ui-avatars.com/api/?name=Alex+Johnson&background=00796b&color=fff&size=200',
    blutaskScore: 900,
    completedProjects: 15,
    taskIncomplete: 0
  },
];

const mockPMs = [
  { 
    id: 'PM001', 
    email: 'michael.brown@cognizant.com', 
    password: '123', 
    name: 'Michael Brown',
    profilePicture: 'https://ui-avatars.com/api/?name=Michael+Brown&background=d32f2f&color=fff&size=200'
  },
  { 
    id: 'PM002', 
    email: 'sarah.wilson@cognizant.com', 
    password: '123', 
    name: 'Sarah Wilson',
    profilePicture: 'https://ui-avatars.com/api/?name=Sarah+Wilson&background=388e3c&color=fff&size=200'
  },
  { 
    id: 'PM003', 
    email: 'david.lee@cognizant.com', 
    password: '123', 
    name: 'David Lee',
    profilePicture: 'https://ui-avatars.com/api/?name=David+Lee&background=f57c00&color=fff&size=200'
  },
];

// Store for persistent employee metrics
const employeeMetricsStore = {};

const initialState = {
  user: null,
  isAuthenticated: false,
  userType: null, // 'employee' or 'pm'
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginEmployee: (state, action) => {
      const { userId, password } = action.payload;
      const employee = mockEmployees.find(
        emp => (emp.id === userId || emp.email === userId) && emp.password === password
      );
      
      if (employee) {
        // Apply any stored metrics updates
        const storedMetrics = employeeMetricsStore[employee.id];
        const userWithMetrics = {
          ...employee,
          blutaskScore: storedMetrics ? 
            (employee.blutaskScore || 0) + (storedMetrics.blutaskScore || 0) : 
            employee.blutaskScore,
          completedProjects: storedMetrics ? 
            (employee.completedProjects || 0) + (storedMetrics.completedProjects || 0) : 
            employee.completedProjects,
          taskIncomplete: storedMetrics ? 
            (employee.taskIncomplete || 0) + (storedMetrics.taskIncomplete || 0) : 
            (employee.taskIncomplete || 0)
        };
        
        state.user = userWithMetrics;
        state.isAuthenticated = true;
        state.userType = 'employee';
        state.error = null;
      } else {
        state.error = 'Invalid credentials';
      }
    },
    loginPM: (state, action) => {
      const { userId, password } = action.payload;
      const pm = mockPMs.find(
        pm => (pm.id === userId || pm.email === userId) && pm.password === password
      );
      
      if (pm) {
        state.user = pm;
        state.isAuthenticated = true;
        state.userType = 'pm';
        state.error = null;
      } else {
        state.error = 'Invalid PM credentials';
      }
    },
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.userType = null;
      state.error = null;
    },
    clearError: (state) => {
      state.error = null;
    },
    updateEmployeeMetrics: (state, action) => {
      const { employeeId, blutaskScore, completedProjects, taskIncomplete } = action.payload;
      
      // Store metrics for when employee logs in
      if (!employeeMetricsStore[employeeId]) {
        employeeMetricsStore[employeeId] = {
          blutaskScore: 0,
          completedProjects: 0,
          taskIncomplete: 0
        };
      }
      employeeMetricsStore[employeeId].blutaskScore += (blutaskScore || 0);
      employeeMetricsStore[employeeId].completedProjects += (completedProjects || 0);
      employeeMetricsStore[employeeId].taskIncomplete += (taskIncomplete || 0);
      
      // If this employee is currently logged in, update their metrics immediately
      if (state.user && state.user.id === employeeId && state.userType === 'employee') {
        state.user.blutaskScore = (state.user.blutaskScore || 0) + (blutaskScore || 0);
        state.user.completedProjects = (state.user.completedProjects || 0) + (completedProjects || 0);
        state.user.taskIncomplete = (state.user.taskIncomplete || 0) + (taskIncomplete || 0);
      }
    },
  },
});

export const { loginEmployee, loginPM, logout, clearError, updateEmployeeMetrics } = authSlice.actions;
export default authSlice.reducer; 