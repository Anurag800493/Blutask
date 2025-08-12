import { createSlice } from '@reduxjs/toolkit';

// Generate initial mock jobs
const generateMockJobs = () => {
  const accounts = ['Banking', 'Healthcare', 'Retail', 'Insurance', 'Manufacturing', 'Telecom'];
  const technologies = ['React', 'Java', 'Python', 'AWS', 'Azure', '.NET', 'Angular', 'Node.js', 'MongoDB', 'SQL'];
  const pmNames = ['Michael Brown', 'Sarah Wilson', 'David Lee', 'Emma Davis', 'Robert Taylor'];
  const pmEmails = ['michael.brown@cognizant.com', 'sarah.wilson@cognizant.com', 'david.lee@cognizant.com', 'emma.davis@cognizant.com', 'robert.taylor@cognizant.com'];
  const pmIds = ['PM001', 'PM002', 'PM003', 'PM004', 'PM005'];
  
  const complexityOptions = [
    { type: 'very_complex', points: 100 },
    { type: 'complex', points: 50 },
    { type: 'moderate', points: 25 }
  ];
  
  const jobs = [];
  for (let i = 1; i <= 90; i++) {
    const pmIndex = Math.floor(Math.random() * pmNames.length);
    const complexityIndex = Math.floor(Math.random() * complexityOptions.length);
    const complexity = complexityOptions[complexityIndex];
    
    jobs.push({
      id: `Blutask${String(10000 + i).padStart(5, '0')}`,
      projectName: `Project ${i}`,
      projectManagerName: pmNames[pmIndex],
      projectManagerId: pmIds[pmIndex],
      projectManagerEmail: pmEmails[pmIndex],
      accountName: accounts[Math.floor(Math.random() * accounts.length)],
      taskDetails: `This is a ${Math.random() > 0.5 ? 'development' : 'research'} task involving ${technologies[Math.floor(Math.random() * technologies.length)]} and ${technologies[Math.floor(Math.random() * technologies.length)]}. The project requires experienced professionals to deliver high-quality solutions.`,
      deadline: `${Math.floor(Math.random() * 6) + 1} ${Math.random() > 0.5 ? 'months' : 'weeks'}`,
      technology: technologies.slice(0, Math.floor(Math.random() * 3) + 2).join(', '),
      skillsRequired: `Strong problem-solving skills, ${Math.floor(Math.random() * 3) + 2}+ years experience`,
      isResearch: Math.random() > 0.7,
      complexity: complexity.type,
      points: complexity.points,
      postedDate: new Date(2024 - Math.floor(Math.random() * 30)).toISOString(),
      status: 'active'
    });
  }
  return jobs;
};

const initialState = {
  jobs: generateMockJobs(),
  loading: false,
  error: null,
};

const jobsSlice = createSlice({
  name: 'jobs',
  initialState,
  reducers: {
    addJob: (state, action) => {
      const newJob = {
        ...action.payload,
        id: `Blutask${String(Math.floor(Math.random() * 90000) + 10000)}`,
        postedDate: new Date().toISOString(),
        status: 'active'
      };
      state.jobs.unshift(newJob);
    },
    updateJob: (state, action) => {
      const index = state.jobs.findIndex(job => job.id === action.payload.id);
      if (index !== -1) {
        state.jobs[index] = { ...state.jobs[index], ...action.payload };
      }
    },
    deleteJob: (state, action) => {
      state.jobs = state.jobs.filter(job => job.id !== action.payload);
    },
    setJobs: (state, action) => {
      state.jobs = action.payload;
    },
    markJobAsTaken: (state, action) => {
      const job = state.jobs.find(job => job.id === action.payload.jobId);
      if (job) {
        job.status = 'taken';
        job.takenBy = action.payload.employeeId;
        job.takenByName = action.payload.employeeName;
        job.takenDate = new Date().toISOString();
      }
    },
    reopenJob: (state, action) => {
      const job = state.jobs.find(job => job.id === action.payload);
      if (job) {
        job.status = 'active';
        delete job.takenBy;
        delete job.takenByName;
        delete job.takenDate;
      }
    },
  },
});

export const { addJob, updateJob, deleteJob, setJobs, markJobAsTaken, reopenJob } = jobsSlice.actions;
export default jobsSlice.reducer; 