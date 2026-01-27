import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

function Profile() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [newSkill, setNewSkill] = useState('');
  const [skills, setSkills] = useState(['React', 'JavaScript', 'CSS', 'HTML', 'Git', 'REST APIs']);
  const [savedAnalyses, setSavedAnalyses] = useState([]);
  const [isLoadingSaved, setIsLoadingSaved] = useState(true);

  // Note: Authentication is handled by ProtectedRoute wrapper

  // Load skills from localStorage on mount
  useEffect(() => {
    const savedSkills = localStorage.getItem('userSkills');
    if (savedSkills) {
      try {
        setSkills(JSON.parse(savedSkills));
      } catch (e) {
        // Keep default skills
      }
    }
  }, []);

  // Save skills to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('userSkills', JSON.stringify(skills));
  }, [skills]);

  // Fetch saved analyses
  useEffect(() => {
    fetchSavedAnalyses();
  }, []);

  const fetchSavedAnalyses = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        setIsLoadingSaved(false);
        return;
      }

      const response = await fetch('/api/analyze/saved', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem('auth_token');
          localStorage.removeItem('user');
          navigate('/signin');
          return;
        }
        // If 500 or other error, just set empty array (table might not exist yet)
        if (response.status >= 500) {
          console.warn('Server error fetching saved analyses - table may not exist yet');
          setSavedAnalyses([]);
          setIsLoadingSaved(false);
          return;
        }
        // For other errors, try to get error message
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to fetch saved analyses');
      }

      const data = await response.json();
      setSavedAnalyses(data.analyses || []);
    } catch (err) {
      console.error('Error fetching saved analyses:', err);
      // Set empty array on error so UI doesn't break
      setSavedAnalyses([]);
    } finally {
      setIsLoadingSaved(false);
    }
  };

  const handleSaveAnalysis = async (analysisId, e) => {
    e.stopPropagation(); // Prevent card click
    
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`/api/analyze/${analysisId}/save`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        // Try to get error message from response
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to save analysis');
      }

      // Update local state - mark as saved
      setSavedAnalyses(savedAnalyses.map(a => 
        a.id === analysisId ? { ...a, isSaved: true } : a
      ));
    } catch (err) {
      console.error('Error saving analysis:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to save analysis. Please try again.';
      alert(errorMessage);
    }
  };

  const handleUnsaveAnalysis = async (analysisId, e) => {
    e.stopPropagation(); // Prevent card click
    
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`/api/analyze/${analysisId}/save`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        // Try to get error message from response
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to unsave analysis');
      }

      // Remove from saved analyses list
      setSavedAnalyses(savedAnalyses.filter(a => a.id !== analysisId));
    } catch (err) {
      console.error('Error unsaving analysis:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to unsave analysis. Please try again.';
      alert(errorMessage);
    }
  };

  const handleCardClick = async (analysisId) => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`/api/analyze/${analysisId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch analysis details');
      }

      const data = await response.json();
      
      // Navigate to analysis details page
      navigate('/analysis', {
        state: {
          analysisData: data,
          jobTitle: data.jobTitle || '',
          company: data.company || '',
        },
      });
    } catch (err) {
      console.error('Error fetching analysis:', err);
      alert('Failed to load analysis. Please try again.');
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getMatchPercentage = (matched, missing) => {
    const total = matched.length + missing.length;
    if (total === 0) return 0;
    return Math.round((matched.length / total) * 100);
  };

  const handleAddSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setSkills(skills.filter(skill => skill !== skillToRemove));
  };

  const handleSignOut = () => {
    logout();
    navigate('/');
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleAddSkill();
    }
  };

  // Get user's full name or default
  const userName = user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : 'Alex Johnson';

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
          <button className="text-gray-600 hover:text-gray-900 transition-colors">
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
          </button>
          <button
            onClick={handleSignOut}
            className="bg-gray-100 text-gray-900 px-4 py-2 rounded-lg font-medium hover:bg-gray-200 transition-colors"
          >
            Sign Out
          </button>
        </nav>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-8 py-8">
        {/* Profile Heading */}
        <div className="mb-6">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Profile</h1>
          <p className="text-gray-600">Manage your skills and review past analyses</p>
        </div>

        {/* Welcome Message Card */}
        <div className="bg-gray-100 rounded-xl p-8 mb-6 shadow-sm">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-2">
            Welcome back, {userName}!
          </h2>
          <p className="text-gray-600 text-center">
            Keep your skills up to date for accurate job matching
          </p>
        </div>

        {/* Your Skills Section */}
        <div className="bg-gray-100 rounded-xl p-8 mb-6 shadow-sm">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Your Skills</h2>
          <p className="text-gray-600 mb-4">
            Add or remove skills to improve your analysis results
          </p>
          
          {/* Skill Input and Add Button */}
          <div className="flex gap-3 mb-4">
            <input
              type="text"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Add a skill (e.g., React, Python, AWS)"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand"
            />
            <button
              onClick={handleAddSkill}
              className="bg-brand text-white px-6 py-2 rounded-lg font-medium hover:bg-brand-hover transition-colors"
            >
              Add
            </button>
          </div>

          {/* Skills Tags */}
          <div className="flex flex-wrap gap-2">
            {skills.map((skill) => (
              <div
                key={skill}
                className="flex items-center gap-2 bg-white px-4 py-2 rounded-full border border-gray-300"
              >
                <span className="text-gray-900">{skill}</span>
                <button
                  onClick={() => handleRemoveSkill(skill)}
                  className="text-gray-500 hover:text-gray-900 transition-colors"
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
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Saved Analyses Section */}
        <div className="bg-gray-100 rounded-xl p-8 shadow-sm">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Saved Analyses ({savedAnalyses.length})</h2>
          
          {isLoadingSaved ? (
            <div className="flex items-center justify-center py-12">
              <p className="text-gray-600">Loading saved analyses...</p>
            </div>
          ) : savedAnalyses.length === 0 ? (
            <div className="flex items-center justify-center py-12">
              <p className="text-gray-600 text-center">
                No saved analyses yet. Start by analyzing a job posting and saving it from the history page!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {savedAnalyses.map((analysis) => {
                const matchPercentage = getMatchPercentage(
                  analysis.matchedSkills || [],
                  analysis.missingSkills || []
                );
                const matchedCount = analysis.matchedSkills?.length || 0;
                const missingCount = analysis.missingSkills?.length || 0;
                const totalSkills = matchedCount + missingCount;

                // Use stored job title, fallback to extracting from description for backward compatibility
                const jobDescription = analysis.jobDescription || '';
                const jobTitle = analysis.jobTitle || jobDescription.split('\n')[0].substring(0, 60) || 'Job Analysis';
                const company = analysis.company || '';

                return (
                  <div
                    key={analysis.id}
                    className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between">
                      <div 
                        className="flex-1 cursor-pointer"
                        onClick={() => handleCardClick(analysis.id)}
                      >
                        <div className="mb-3">
                          <h3 className="text-lg font-semibold text-gray-900">{jobTitle}</h3>
                          {company && (
                            <p className="text-sm text-gray-600 mt-1">{company}</p>
                          )}
                        </div>
                        
                        <div className="flex items-center gap-4 mb-2">
                          <div className="flex items-center gap-2">
                            <div className="relative w-12 h-12">
                              <svg className="transform -rotate-90 w-12 h-12">
                                <circle
                                  cx="24"
                                  cy="24"
                                  r="20"
                                  stroke="#e5e7eb"
                                  strokeWidth="4"
                                  fill="none"
                                />
                                <circle
                                  cx="24"
                                  cy="24"
                                  r="20"
                                  stroke="#2563eb"
                                  strokeWidth="4"
                                  fill="none"
                                  strokeDasharray={`${2 * Math.PI * 20}`}
                                  strokeDashoffset={`${2 * Math.PI * 20 * (1 - matchPercentage / 100)}`}
                                  strokeLinecap="round"
                                />
                              </svg>
                              <div className="absolute inset-0 flex items-center justify-center">
                                <span className="text-xs font-bold text-blue-600">{matchPercentage}%</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-4 text-sm">
                            <div>
                              <span className="font-semibold text-gray-900">{matchedCount}</span>
                              <span className="text-gray-600 ml-1">matched</span>
                            </div>
                            <div>
                              <span className="font-semibold text-orange-600">{missingCount}</span>
                              <span className="text-gray-600 ml-1">missing</span>
                            </div>
                            <div>
                              <span className="font-semibold text-gray-900">{totalSkills}</span>
                              <span className="text-gray-600 ml-1">total</span>
                            </div>
                          </div>
                        </div>

                        <p className="text-xs text-gray-500">
                          Saved {formatDate(analysis.savedAt || analysis.createdAt)}
                        </p>
                      </div>

                      <button
                        onClick={(e) => handleUnsaveAnalysis(analysis.id, e)}
                        className="ml-4 p-2 rounded-lg transition-colors text-yellow-600 hover:bg-yellow-50"
                        title="Unsave analysis"
                      >
                        <svg
                          className="w-6 h-6"
                          fill="currentColor"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default Profile;

