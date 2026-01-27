import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleProfileClick = () => {
    if (user) {
      navigate('/profile');
    } else {
      navigate('/signin');
    }
  };

  const handleEditSkillsClick = () => {
    if (user) {
      navigate('/profile');
    } else {
      navigate('/signin');
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="w-full px-8 py-6 flex items-center justify-between">
        {/* Logo */}
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 hover:opacity-80 transition-opacity"
        >
          <svg
            className="w-8 h-8 text-brand"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
            />
          </svg>
          <span className="text-2xl font-semibold text-gray-900">SkillGap</span>
        </button>

        {/* Navigation */}
        <nav className="flex items-center gap-6">
          <button
            onClick={() => navigate('/analyze')}
            className="bg-brand text-white px-6 py-2 rounded-lg font-medium hover:bg-brand-hover transition-colors"
          >
            Analyze Job
          </button>
          <button
            onClick={() => navigate('/history')}
            className="text-gray-600 hover:text-gray-900 transition-colors"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </button>
          <button
            onClick={handleProfileClick}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
              />
            </svg>
            <span className="text-sm font-medium">
              {user ? user.firstName || 'Profile' : 'Sign In'}
            </span>
          </button>
        </nav>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-8 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          {/* Logo */}
          <div className="flex justify-center mb-8">
            <div className="flex items-center gap-3">
              <svg
                className="w-16 h-16 text-brand"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                />
              </svg>
              <span className="text-4xl font-semibold text-gray-900">SkillGap</span>
            </div>
          </div>
          <h1 className="text-5xl font-bold text-gray-900 mb-4 leading-tight">
            Understand What Skills You Need
            <br />
            Before You Apply
          </h1>
          <p className="text-xl text-gray-600 mt-6">
            Paste a job description and instantly see where you match and where to improve.
          </p>
        </div>

        {/* Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
          {/* Card 1: Analyze a New Job Posting */}
          <div className="bg-white border border-gray-200 rounded-xl p-8 shadow-sm hover:shadow-md transition-shadow flex flex-col">
            <h2 className="text-xl font-bold text-gray-900 mb-3">
              Analyze a New Job Posting
            </h2>
            <p className="text-gray-600 mb-6">
              Compare your skills against any job description
            </p>
            <button
              onClick={() => navigate('/analyze')}
              className="w-full bg-brand text-white px-6 py-3 rounded-lg font-medium hover:bg-brand-hover transition-colors flex items-center justify-center gap-2 mt-auto"
            >
              Analyze Skills
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>
          </div>

          {/* Card 2: View Past Analyses */}
          <div className="bg-white border border-gray-200 rounded-xl p-8 shadow-sm hover:shadow-md transition-shadow flex flex-col">
            <h2 className="text-xl font-bold text-gray-900 mb-3">
              View Past Analyses
            </h2>
            <p className="text-gray-600 mb-6">
              Review your previous skill gap assessments
            </p>
            <button
              onClick={() => navigate('/history')}
              className="w-full bg-white text-gray-900 border border-gray-300 px-6 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors mt-auto"
            >
              View History
            </button>
          </div>

          {/* Card 3: Update Your Skills */}
          <div className="bg-white border border-gray-200 rounded-xl p-8 shadow-sm hover:shadow-md transition-shadow flex flex-col">
            <h2 className="text-xl font-bold text-gray-900 mb-3">
              Update Your Skills
            </h2>
            <p className="text-gray-600 mb-6">
              Keep your skill profile up to date
            </p>
            <button
              onClick={handleEditSkillsClick}
              className="w-full bg-white text-gray-900 border border-gray-300 px-6 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors mt-auto"
            >
              Edit Skills
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;

