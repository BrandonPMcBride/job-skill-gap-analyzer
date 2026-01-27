import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

function History() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [analyses, setAnalyses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAnalyses();
  }, []);

  const fetchAnalyses = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        navigate('/signin');
        return;
      }

      const response = await fetch('/api/analyze', {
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
        // Try to get error message
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Failed to fetch analyses (${response.status})`);
      }

      const data = await response.json();
      setAnalyses(data.analyses || []);
      setError(null); // Clear any previous errors
    } catch (err) {
      console.error('Error fetching analyses:', err);
      // Only show error if it's a real error, not just empty results
      if (err.message && !err.message.includes('Failed to fetch')) {
        setError(err.message);
      } else {
        // For network errors, just show empty state
        setAnalyses([]);
        setError(null);
      }
    } finally {
      setIsLoading(false);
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

      // Update local state
      setAnalyses(analyses.map(a => 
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

      // Update local state
      setAnalyses(analyses.map(a => 
        a.id === analysisId ? { ...a, isSaved: false } : a
      ));
    } catch (err) {
      console.error('Error unsaving analysis:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to unsave analysis. Please try again.';
      alert(errorMessage);
    }
  };

  const handleDeleteAnalysis = async (analysisId, e) => {
    e.stopPropagation(); // Prevent card click
    
    // Confirm deletion
    if (!window.confirm('Are you sure you want to delete this analysis? This action cannot be undone.')) {
      return;
    }
    
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`/api/analyze/${analysisId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        // Try to get error message from response
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to delete analysis');
      }

      // Remove from local state
      setAnalyses(analyses.filter(a => a.id !== analysisId));
    } catch (err) {
      console.error('Error deleting analysis:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete analysis. Please try again.';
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
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getMatchPercentage = (matched, missing) => {
    const total = matched.length + missing.length;
    if (total === 0) return 0;
    return Math.round((matched.length / total) * 100);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading analyses...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="w-full px-8 py-6 flex items-center justify-between border-b border-gray-200 bg-white">
        {/* Logo */}
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 hover:opacity-80 transition-opacity"
        >
          <svg
            className="w-8 h-8 text-blue-600"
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
            className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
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
      <main className="max-w-6xl mx-auto px-8 py-8">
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

        {/* Page Title */}
        <div className="mb-6">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Analysis History</h1>
          <p className="text-lg text-gray-600">Review all your past skill gap analyses.</p>
        </div>

        {/* Analyses List */}
        {error ? (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-800">{error}</p>
          </div>
        ) : analyses.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
            <div className="flex justify-center mb-6">
              <svg
                className="w-20 h-20 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h3 className="text-2xl font-semibold text-gray-900 mb-2">No analyses yet</h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              Start analyzing job postings to build your history. Each analysis will appear here so you can track your progress over time.
            </p>
            <button
              onClick={() => navigate('/analyze')}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors inline-flex items-center gap-2"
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
                  d="M12 4v16m8-8H4"
                />
              </svg>
              Analyze Your First Job
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {analyses.map((analysis) => {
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
                  onClick={() => handleCardClick(analysis.id)}
                  className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-shadow cursor-pointer"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <div>
                          <h3 className="text-xl font-semibold text-gray-900">{jobTitle}</h3>
                          {company && (
                            <p className="text-sm text-gray-600 mt-1">{company}</p>
                          )}
                        </div>
                        {analysis.isSaved && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                            Saved
                          </span>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-6 mb-4">
                        <div className="flex items-center gap-2">
                          <div className="relative w-16 h-16">
                            <svg className="transform -rotate-90 w-16 h-16">
                              <circle
                                cx="32"
                                cy="32"
                                r="28"
                                stroke="#e5e7eb"
                                strokeWidth="6"
                                fill="none"
                              />
                              <circle
                                cx="32"
                                cy="32"
                                r="28"
                                stroke="#2563eb"
                                strokeWidth="6"
                                fill="none"
                                strokeDasharray={`${2 * Math.PI * 28}`}
                                strokeDashoffset={`${2 * Math.PI * 28 * (1 - matchPercentage / 100)}`}
                                strokeLinecap="round"
                              />
                            </svg>
                            <div className="absolute inset-0 flex items-center justify-center">
                              <span className="text-sm font-bold text-blue-600">{matchPercentage}%</span>
                            </div>
                          </div>
                          <span className="text-sm text-gray-600">Match</span>
                        </div>

                        <div className="flex items-center gap-6">
                          <div>
                            <div className="text-2xl font-bold text-gray-900">{matchedCount}</div>
                            <div className="text-sm text-gray-600">Matched</div>
                          </div>
                          <div>
                            <div className="text-2xl font-bold text-orange-600">{missingCount}</div>
                            <div className="text-sm text-gray-600">Missing</div>
                          </div>
                          <div>
                            <div className="text-2xl font-bold text-gray-900">{totalSkills}</div>
                            <div className="text-sm text-gray-600">Total</div>
                          </div>
                        </div>
                      </div>

                      <p className="text-sm text-gray-500">
                        {formatDate(analysis.createdAt)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 ml-4">
                      <button
                        onClick={(e) => analysis.isSaved 
                          ? handleUnsaveAnalysis(analysis.id, e)
                          : handleSaveAnalysis(analysis.id, e)
                        }
                        className={`p-2 rounded-lg transition-colors ${
                          analysis.isSaved
                            ? 'text-yellow-600 hover:bg-yellow-50'
                            : 'text-gray-400 hover:bg-gray-100 hover:text-gray-600'
                        }`}
                        title={analysis.isSaved ? 'Unsave analysis' : 'Save analysis'}
                      >
                        <svg
                          className="w-6 h-6"
                          fill={analysis.isSaved ? 'currentColor' : 'none'}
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
                      <button
                        onClick={(e) => handleDeleteAnalysis(analysis.id, e)}
                        className="p-2 rounded-lg transition-colors text-gray-400 hover:bg-red-50 hover:text-red-600"
                        title="Delete analysis"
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
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

export default History;
