# Job Skill Gap Analyzer

A full-stack web application that helps job seekers analyze job postings and identify skill gaps between their current skillset and job requirements. Users can paste job descriptions, and the system automatically extracts required skills, compares them against their profile, and provides insights on matched and missing skills.

## Screenshots

### Dashboard
The main landing page provides an overview of the application's features and quick access to key functionalities.

![Dashboard](screenshots/dashboard-landing-page.png)

### Authentication
Secure sign-up and sign-in pages for user account management.

![Sign Up](screenshots/sign-up-page.png)
![Sign In](screenshots/sign-in-page.png)

### Job Analysis
Input job details and description to analyze skill requirements.

![Analyze Job](screenshots/analyze-job-posting-form.png)

### Analysis Results
View detailed skill gap analysis with matched and missing skills, organized by category.

![Analysis Details](screenshots/skill-gap-analysis-results.png)
![Learning Path](screenshots/personalized-learning-path.png)

### Analysis History
Track and review all past job analyses with save and delete functionality.

![History Empty State](screenshots/analysis-history-empty-state.png)
![History with Analyses](screenshots/analysis-history-with-cards.png)

### User Profile
Manage your skills and view saved analyses.

![Profile Page](screenshots/user-profile-skills-management.png)

## Features

- **Job Analysis**: Paste job descriptions and automatically extract required skills using intelligent parsing
- **Skill Matching**: Compare your skills against job requirements to see what matches and what's missing
- **User Profiles**: Create and manage your skill profile with an easy-to-use interface
- **Learning Paths**: Get recommendations on which skills to learn based on missing requirements
- **Analysis History**: Track and review past job analyses with save and delete functionality
- **Saved Analyses**: Save important analyses to your profile for quick access

## Tech Stack

### Frontend
- **React 18** - UI framework
- **React Router** - Client-side routing
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **Context API** - State management for authentication

### Backend
- **Node.js** - Runtime environment
- **Express 5** - Web framework
- **PostgreSQL** - Relational database
- **pg** - PostgreSQL client for Node.js

## Project Structure

```
job-skill-gap-analyzer/
├── backend/
│   ├── src/
│   │   ├── controllers/        # Request handlers
│   │   │   ├── analysisController.js
│   │   │   ├── healthController.js
│   │   │   ├── jobController.js
│   │   │   ├── profileController.js
│   │   │   └── skillsController.js
│   │   ├── data/
│   │   │   └── skillsCatalog.js  # Skills database seed data
│   │   ├── models/              # Database models (if needed)
│   │   ├── routes/
│   │   │   └── index.js         # API route definitions
│   │   ├── seeds/               # Database seeding scripts
│   │   │   ├── cleanupAndSeed.js
│   │   │   └── seedSkills.js
│   │   ├── utils/
│   │   │   ├── db.js            # Database connection
│   │   │   └── jobParser.js     # Job description parser
│   │   └── server.js            # Express server entry point
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/          # React components
│   │   │   ├── AnalyzeJob.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Profile.jsx
│   │   │   └── SignIn.jsx
│   │   ├── contexts/
│   │   │   └── AuthContext.jsx  # Authentication context
│   │   ├── App.jsx              # Main app component
│   │   ├── main.jsx             # React entry point
│   │   └── index.css            # Global styles
│   ├── public/                  # Static assets
│   ├── tailwind.config.cjs      # Tailwind configuration
│   ├── vite.config.js           # Vite configuration
│   └── package.json
│
├── screenshots/                 # Application screenshots
│   └── README.md               # Screenshot documentation
│
└── README.md
```

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- PostgreSQL database
- npm or yarn

### Backend Setup

1. Navigate to the backend folder:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the `backend` directory with the following variables:
   ```env
   DATABASE_URL=postgresql://username:password@localhost:5432/job_skill_gap_analyzer
   PORT=3000
   ```

4. Set up your PostgreSQL database and run the seed scripts to populate the skills catalog:
   ```bash
   node src/seeds/seedSkills.js
   ```

5. Run the development server:
   ```bash
   npm run dev
   ```

The backend API will be available at `http://localhost:3000`

### Frontend Setup

1. Navigate to the frontend folder:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

The frontend will be available at `http://localhost:5173` (or the port Vite assigns)

## API Endpoints

### Health Check
- `GET /api/health` - Check if the API is running

### Skills
- `GET /api/skills` - Get all available skills from the catalog

### Jobs
- `POST /api/jobs` - Create a new job posting
  - Body: `{ "raw_text": "job description text" }`
  - Returns: Job ID, parsed skills, and creation timestamp

### Profiles
- `POST /api/profiles` - Create a new user profile
  - Body: `{ "skills": ["React", "Node.js"] }`

### Analysis
- `POST /api/analyze` - Run skill gap analysis
  - Body: 
    ```json
    {
      "jobDescription": "job description text",
      "userSkills": ["React", "JavaScript"] // or comma-separated string
    }
    ```
  - Returns:
    ```json
    {
      "jobSummary": "Job requires X skill(s): ...",
      "matchedSkills": ["React", "JavaScript"],
      "missingSkills": ["Node.js", "Python"],
      "learningPath": ["Node.js", "Python"]
    }
    ```

## How It Works

1. **Job Parsing**: The system uses a deterministic parser (`jobParser.js`) that:
   - Normalizes job description text
   - Matches skills against a predefined skills catalog
   - Categorizes skills into technical (Frontend, Backend, DevOps, etc.) and general skills

2. **Skill Matching**: User skills are normalized and matched against the job's required skills to identify:
   - **Matched Skills**: Skills the user has that match job requirements
   - **Missing Skills**: Skills required by the job that the user doesn't have

3. **Data Storage**: All analyses are stored in PostgreSQL with the following key tables:
   - `skills` - Skills catalog
   - `job_descriptions` - Stored job postings
   - `user_profiles` - User skill profiles
   - `analyses` - Analysis records linking jobs and profiles
   - `analysis_skills` - Skill status (matched/missing) for each analysis

## Skills Catalog

The system includes a predefined skills catalog covering:
- **Frontend**: JavaScript, React, CSS, TypeScript
- **Backend**: Node.js, Python, SQL, REST APIs
- **DevOps**: Git, Docker, CI/CD
- **Soft Skills**: Communication, Problem Solving, Teamwork, Time Management

Skills can be easily extended by adding entries to `backend/src/data/skillsCatalog.js`.

## Development

### Running in Development Mode

- **Backend**: `npm run dev` (runs on port 3000 by default)
- **Frontend**: `npm run dev` (runs on port 5173 by default)

### Building for Production

- **Frontend**: `npm run build` (creates optimized build in `dist/` folder)
- **Backend**: `npm start` (runs production server)

## Future Enhancements

- User authentication and authorization
- Analysis history and saved job postings
- Advanced learning path recommendations
- Skill proficiency levels
- Job posting import from popular job boards
- Export analysis reports
