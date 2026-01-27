import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { analyzeJob } from '../api/analyze';

function AnalyzeJob() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [jobTitle, setJobTitle] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [company, setCompany] = useState('');
  const [skills, setSkills] = useState([]);
  const [results, setResults] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load skills from localStorage on mount
  useEffect(() => {
    const savedSkills = localStorage.getItem('userSkills');
    if (savedSkills) {
      try {
        setSkills(JSON.parse(savedSkills));
      } catch (e) {
        // Keep default skills
        setSkills(['React', 'JavaScript', 'CSS', 'HTML', 'Git', 'REST APIs']);
      }
    } else {
      setSkills(['React', 'JavaScript', 'CSS', 'HTML', 'Git', 'REST APIs']);
    }
  }, []);

  // Check if form is valid (job title and description required)
  const isFormValid = jobTitle.trim() && jobDescription.trim();

  const handleAnalyze = async () => {
    if (!isFormValid) {
      return;
    }

    // Reset previous state
    setError(null);
    setResults(null);
    setIsLoading(true);

    try {
      // Ensure skills is a string array (handle comma-separated strings if needed)
      const skillsArray = Array.isArray(skills)
        ? skills
        : typeof skills === 'string'
          ? skills.split(',').map(s => s.trim()).filter(s => s.length > 0)
          : [];

      // Call the API
      const response = await analyzeJob({
        jobDescription,
        userSkills: skillsArray,
        jobTitle,
        company,
      });

      // Navigate to analysis details page with the results
      navigate('/analysis', {
        state: {
          analysisData: response,
          jobTitle,
          company,
        },
      });
    } catch (err) {
      // Store error message
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  // Skill icons mapping
  const getSkillIcon = (skill) => {
    const iconMap = {
      'React': '{}',
      'JavaScript': '<>',
      'CSS': '@',
      'HTML': '</>',
      'Git': '>',
      'REST APIs': '⑂',
    };
    return iconMap[skill] || '•';
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="w-full px-8 py-6 flex items-center justify-between border-b border-gray-200">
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
            onClick={() => navigate(user ? '/profile' : '/signin')}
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
            {user && (
              <span className="text-sm font-medium">
                {user.firstName || 'Profile'}
              </span>
            )}
          </button>
        </nav>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-8 py-8">
        {/* Back Link */}
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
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
              d="M15 19l-7-7 7-7"
            />
          </svg>
          <span>Back</span>
        </button>

        {/* Heading */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Analyze Job Posting</h1>
          <p className="text-gray-600">Paste the job description and add your skills to get started.</p>
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Left Column - Job Details */}
          <div className="space-y-6">
            {/* Job Title */}
            <div>
              <label htmlFor="jobTitle" className="block text-sm font-medium text-gray-900 mb-2">
                Job Title
              </label>
              <input
                id="jobTitle"
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="e.g., Senior Frontend Developer"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand"
              />
            </div>

            {/* Job Description */}
            <div>
              <label htmlFor="jobDescription" className="block text-sm font-medium text-gray-900 mb-2">
                Job Description
              </label>
              <textarea
                id="jobDescription"
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the full job description here..."
                rows={12}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand resize-none"
              />
              <p className="mt-2 text-sm text-gray-600">
                We'll automatically extract required skills, technologies, and qualifications.
              </p>
            </div>
          </div>

          {/* Right Column - Company & Skills */}
          <div className="space-y-6">
            {/* Company */}
            <div>
              <label htmlFor="company" className="block text-sm font-medium text-gray-900 mb-2">
                Company
              </label>
              <input
                id="company"
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g., Tech Company Inc."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand"
              />
            </div>

            {/* Your Skills */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-900">
                  Your Skills
                </label>
                <button
                  onClick={() => navigate('/profile')}
                  className="flex items-center gap-1 text-sm text-gray-600 hover:text-brand transition-colors"
                >
                  <svg
                    className="w-4 h-4"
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
                  <span>View Profile to Add More</span>
                </button>
              </div>

              {/* Skills Grid */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                {skills.map((skill) => (
                  <div
                    key={skill}
                    className="flex items-center gap-2 bg-gray-50 px-4 py-3 rounded-lg border border-gray-200"
                  >
                    <span className="text-lg font-mono">{getSkillIcon(skill)}</span>
                    <span className="text-sm text-gray-900">{skill}</span>
                  </div>
                ))}
              </div>

              <p className="text-sm text-gray-600">
                Your skills from your profile will be compared against the job requirements.
              </p>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-start gap-3">
              <svg
                className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <div className="flex-1">
                <h3 className="text-sm font-medium text-red-800 mb-1">
                  Analysis Failed
                </h3>
                <p className="text-sm text-red-700">{error}</p>
              </div>
              <button
                onClick={() => setError(null)}
                className="text-red-600 hover:text-red-800 transition-colors"
                aria-label="Dismiss error"
              >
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
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* Analyze Button */}
        <div className="flex flex-col items-center gap-4">
          <button
            onClick={handleAnalyze}
            disabled={!isFormValid || isLoading}
            className={`px-8 py-3 rounded-lg font-medium transition-colors flex items-center gap-2 ${
              isFormValid && !isLoading
                ? 'bg-brand text-white hover:bg-brand-hover cursor-pointer'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            {isLoading && (
              <svg
                className="animate-spin h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
            )}
            <span>{isLoading ? 'Analyzing...' : 'Analyze Skills'}</span>
          </button>
        </div>

        {/* Results will be shown on analysis details page */}
        {false && results && (
          <div className="mt-8 space-y-6">
            {/* Matched Skills */}
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Matched Skills
              </h2>
              {Array.isArray(results.matchedSkills) && results.matchedSkills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {results.matchedSkills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800 border border-green-200"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No matched skills</p>
              )}
            </div>

            {/* Missing Skills */}
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Missing Skills
              </h2>
              {Array.isArray(results.missingSkills) && results.missingSkills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {results.missingSkills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-amber-100 text-amber-800 border border-amber-200"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No missing skills</p>
              )}
            </div>

            {/* Learning Path */}
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Learning Path
              </h2>
              {Array.isArray(results.learningPath) && results.learningPath.length > 0 ? (
                <div className="space-y-4">
                  {results.learningPath.map((item, index) => {
                    // Handle structured format: { stage: string; skills: string[] }[]
                    if (typeof item === 'object' && item !== null && 'stage' in item && 'skills' in item) {
                      return (
                        <div
                          key={index}
                          className="bg-gray-50 border border-gray-200 rounded-lg p-4"
                        >
                          <h3 className="text-lg font-semibold text-gray-900 mb-2">
                            {item.stage}
                          </h3>
                          {Array.isArray(item.skills) && item.skills.length > 0 ? (
                            <div className="flex flex-wrap gap-2">
                              {item.skills.map((skill) => (
                                <span
                                  key={skill}
                                  className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800 border border-blue-200"
                                >
                                  {skill}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <p className="text-sm text-gray-500">No skills in this stage</p>
                          )}
                        </div>
                      );
                    } else {
                      // Handle simple format: string[]
                      return (
                        <span
                          key={index}
                          className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800 border border-blue-200 mr-2 mb-2"
                        >
                          {String(item)}
                        </span>
                      );
                    }
                  })}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No learning path available</p>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default AnalyzeJob;




