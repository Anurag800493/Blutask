**Share Point INFO of the project **
**Code path** : https://cognizantonline.sharepoint.com/sites/Vibe_Cursorsite_Code/UserID/Forms/AllItems.aspx?id=%2Fsites%2FVibe%5FCursorsite%5FCode%2FUserID%2F800493%2Fblutask%20clone&viewid=9ba56fcb%2Dcbf7%2D4cff%2Da310%2D59dceab8fcb7&FolderCTID=0x01200050F036572B99F04E8C4F6E94E275949F

**Video path** : https://cognizantonline.sharepoint.com/sites/Vibe_Cursorsite2_Video/UserID/Forms/AllItems.aspx?FolderCTID=0x0120001B86A3ED76750B4E8A07518352914B28&id=%2Fsites%2FVibe%5FCursorsite2%5FVideo%2FUserID%2F800493


# Blutask - Cognizant Job Portal

A React-based web application that allows Cognizant employees to browse and apply for internal job opportunities during their bench period. The portal also includes a Project Manager interface for posting jobs and reviewing applications.

## Features

### Employee Portal
- **User Authentication**: Secure login with employee credentials
- **Job Dashboard**: Browse through 90+ available job opportunities
- **Advanced Search & Filters**: Search by project name, technology, or account
- **Job Application**: Apply for positions with detailed reasoning
- **Application History**: Track the status of submitted applications
- **Pagination**: Navigate through jobs with easy-to-use pagination

### Project Manager Portal
- **PM Login**: Separate authentication for Project Managers
- **Post Jobs**: Create new job postings with detailed requirements
- **Review Applications**: Approve or reject employee applications
- **Dashboard Statistics**: View metrics on posted jobs and applications
- **Application Management**: Tabbed interface for pending, approved, and rejected applications

## Tech Stack

- **Frontend**: React 18.2
- **State Management**: Redux Toolkit
- **UI Framework**: Material-UI (MUI) v5
- **Routing**: React Router v6
- **Styling**: Emotion (CSS-in-JS)

## Installation

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn package manager

### Setup Instructions

1. **Install Node.js**
   - Download and install Node.js from [nodejs.org](https://nodejs.org/)
   - Verify installation:
     ```bash
     node --version
     npm --version
     ```

2. **Install Dependencies**
   ```bash
   cd blutask
   npm install
   ```

3. **Start the Development Server**
   ```bash
   npm start
   ```
   The application will open in your browser at `http://localhost:3000`

## Demo Credentials

### Employee Login
- **Employee 1**: 
  - ID: `EMP001`
  - Password: `password123`
  
- **Employee 2**: 
  - ID: `EMP002`
  - Password: `password123`

- **Employee 3**: 
  - ID: `EMP003`
  - Password: `password123`

### Project Manager Login
Click on "Login as PM" button in the top right corner

- **PM 1**: 
  - ID: `PM001`
  - Password: `123`
  
- **PM 2**: 
  - ID: `PM002`
  - Password: `123`

- **PM 3**: 
  - ID: `PM003`
  - Password: `123`

## Application Structure

```
blutask/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Auth/
│   │   │   ├── EmployeeLogin.js
│   │   │   └── ProtectedRoute.js
│   │   ├── Employee/
│   │   │   ├── EmployeeDashboard.js
│   │   │   ├── JobDetails.js
│   │   │   └── ApplicationHistory.js
│   │   ├── PM/
│   │   │   ├── PMDashboard.js
│   │   │   ├── PostJob.js
│   │   │   └── ReviewApplications.js
│   │   └── Layout/
│   │       └── Layout.js
│   ├── store/
│   │   ├── store.js
│   │   └── slices/
│   │       ├── authSlice.js
│   │       ├── jobsSlice.js
│   │       └── applicationsSlice.js
│   ├── App.js
│   ├── index.js
│   └── index.css
├── package.json
└── README.md
```

## Key Features Implemented

### Employee Features
1. **Job Grid View**: Display jobs in a responsive grid layout with cards
2. **Search Functionality**: Real-time search across job titles and descriptions
3. **Filter Options**: Filter by account and technology
4. **Pagination**: 12 jobs per page with pagination controls
5. **Application Submission**: Required field for application reason (min 50 characters)
6. **Application Tracking**: View all submitted applications with status

### PM Features
1. **Job Posting Form**: Comprehensive form with validation
2. **Auto-generated Job ID**: Format: "Blutask" + 5-digit random number
3. **Application Review**: Tabbed interface for different application statuses
4. **Approve/Reject Actions**: Update application status with optional feedback
5. **Dashboard Statistics**: View metrics for jobs and applications

## Usage Guide

### For Employees
1. Login with your employee credentials
2. Browse available jobs on the dashboard
3. Use search and filters to find relevant positions
4. Click "Apply" on any job card
5. Fill in the application reason (minimum 50 characters)
6. Submit your application
7. Track your applications in "My Applications"

### For Project Managers
1. Click "Login as PM" and enter credentials
2. Navigate to PM Dashboard
3. Click "Submit a Job" to post new positions
4. Fill in all required fields in the job posting form
5. View and manage applications in "Review Applications"
6. Approve or reject applications with feedback

## Build for Production

```bash
npm run build
```

This creates an optimized production build in the `build` folder.

## Available Scripts

- `npm start` - Runs the app in development mode
- `npm run build` - Builds the app for production
- `npm test` - Runs the test suite
- `npm run eject` - Ejects from Create React App (one-way operation)

## Notes

- All data is currently stored in Redux state (client-side)
- Mock data includes 90 pre-populated jobs
- Application data persists only during the session
- For production, integrate with a backend API and database

## Future Enhancements

- Backend integration with Node.js/Express
- Database integration (MongoDB/PostgreSQL)
- Real Cognizant SSO authentication
- Email notifications for application updates
- Advanced analytics and reporting
- Export functionality for PM reports
- Mobile responsive improvements

## License

This project is for internal Cognizant use only.

## Support

For issues or questions, please contact the development team. 
