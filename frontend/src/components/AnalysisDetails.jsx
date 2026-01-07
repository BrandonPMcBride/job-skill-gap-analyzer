import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { analyzeJob } from '../api/analyze';

/**
 * Helper function to get category for a skill
 * Maps skills to categories (Frontend, Backend, Testing, Tools, etc.)
 */
function getSkillCategory(skill) {
  const skillLower = skill.toLowerCase();
  
  const categoryMap = {
    // Frontend
    'react': 'Frontend',
    'javascript': 'Frontend',
    'typescript': 'Frontend',
    'html': 'Frontend',
    'css': 'Frontend',
    'next.js': 'Frontend',
    'nextjs': 'Frontend',
    'tailwind css': 'Frontend',
    'tailwindcss': 'Frontend',
    'vue': 'Frontend',
    'angular': 'Frontend',
    'svelte': 'Frontend',
    
    // Backend
    'node.js': 'Backend',
    'nodejs': 'Backend',
    'python': 'Backend',
    'postgresql': 'Backend',
    'sql': 'Backend',
    'mysql': 'Backend',
    'mongodb': 'Backend',
    'rest apis': 'Backend',
    'graphql': 'Backend',
    'express': 'Backend',
    
    // Testing
    'jest': 'Testing',
    'react testing library': 'Testing',
    'cypress': 'Testing',
    'mocha': 'Testing',
    'chai': 'Testing',
    
    // Tools
    'git': 'Tools',
    'docker': 'Tools',
    'ci/cd': 'Tools',
    'webpack': 'Tools',
    'vite': 'Tools',
    'rest apis': 'Tools',
  };
  
  return categoryMap[skillLower] || 'Other';
}

/**
 * Organize skills by category
 */
function organizeSkillsByCategory(skills) {
  const organized = {};
  
  skills.forEach(skill => {
    const category = getSkillCategory(skill);
    if (!organized[category]) {
      organized[category] = [];
    }
    organized[category].push(skill);
  });
  
  // Sort categories in a specific order
  const categoryOrder = ['Frontend', 'Backend', 'Testing', 'Tools', 'Other'];
  const sortedCategories = {};
  
  categoryOrder.forEach(cat => {
    if (organized[cat]) {
      sortedCategories[cat] = organized[cat].sort();
    }
  });
  
  // Add any remaining categories
  Object.keys(organized).forEach(cat => {
    if (!categoryOrder.includes(cat)) {
      sortedCategories[cat] = organized[cat].sort();
    }
  });
  
  return sortedCategories;
}

/**
 * Calculate match percentage
 */
function calculateMatchPercentage(matched, missing) {
  const total = matched + missing;
  if (total === 0) return 0;
  return Math.round((matched / total) * 100);
}

/**
 * Organize learning path into stages
 */
function organizeLearningPath(skills) {
  if (!skills || skills.length === 0) return [];
  
  // For now, create simple stages based on skill count
  // Stage 1: First 2-3 skills (Core)
  // Stage 2: Next 2-3 skills (Supporting)
  // Stage 3: Remaining skills (Advanced)
  
  const stage1Skills = skills.slice(0, Math.min(3, Math.ceil(skills.length * 0.4)));
  const stage2Skills = skills.slice(stage1Skills.length, stage1Skills.length + Math.min(3, Math.ceil(skills.length * 0.4)));
  const stage3Skills = skills.slice(stage1Skills.length + stage2Skills.length);
  
  const stages = [];
  
  if (stage1Skills.length > 0) {
    stages.push({
      stage: 'Stage 1 — Core Skills',
      description: 'Essential skills required for the role',
      skills: stage1Skills,
      color: 'blue',
      icon: 'target',
      tag: 'Essential',
      estimatedTime: '4-8 weeks',
    });
  }
  
  if (stage2Skills.length > 0) {
    stages.push({
      stage: 'Stage 2 — Supporting Skills',
      description: 'Important skills to strengthen your application',
      skills: stage2Skills,
      color: 'indigo',
      icon: 'star',
      tag: 'Important',
      estimatedTime: '6-12 weeks',
    });
  }
  
  if (stage3Skills.length > 0) {
    stages.push({
      stage: 'Stage 3 — Nice-to-Have / Advanced',
      description: 'Additional skills that will make you stand out',
      skills: stage3Skills,
      color: 'purple',
      icon: 'trophy',
      tag: 'Bonus',
      estimatedTime: '4-8 weeks',
    });
  }
  
  return stages;
}

function AnalysisDetails() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  
  const [analysisData, setAnalysisData] = useState(null);
  const [jobTitle, setJobTitle] = useState('');
  const [company, setCompany] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Get analysis data from location state (passed from AnalyzeJob)
    if (location.state && location.state.analysisData) {
      const data = location.state.analysisData;
      setAnalysisData(data);
      setJobTitle(location.state.jobTitle || '');
      setCompany(location.state.company || '');
      setIsLoading(false);
    } else {
      // If no state, try to get from URL params or show error
      setError('Analysis data not found. Please run a new analysis.');
      setIsLoading(false);
    }
  }, [location.state]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-gray-600">Loading analysis...</div>
      </div>
    );
  }

  if (error || !analysisData) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error || 'Analysis data not found'}</p>
          <button
            onClick={() => navigate('/analyze')}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
          >
            Run New Analysis
          </button>
        </div>
      </div>
    );
  }

  const { matchedSkills = [], missingSkills = [], learningPath = [] } = analysisData;
  const matchPercentage = calculateMatchPercentage(matchedSkills.length, missingSkills.length);
  
  const matchedByCategory = organizeSkillsByCategory(matchedSkills);
  const missingByCategory = organizeSkillsByCategory(missingSkills);
  const stages = organizeLearningPath(learningPath);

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
          onClick={() => navigate('/analyze')}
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
          <span>Back to Analysis</span>
        </button>

        {/* Page Title */}
        <div className="mb-6">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Skill Gap Analysis</h1>
          <p className="text-lg text-gray-600">
            {jobTitle || 'Job'} at {company || 'Company'}
          </p>
        </div>

        {/* Main Stats Card */}
        <div className="bg-white border border-gray-200 rounded-xl p-8 mb-8 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <h2 className="text-4xl font-bold text-gray-900 mb-2">
                {jobTitle || 'Job Title'}
              </h2>
              
              {/* Circular Progress */}
              <div className="flex items-center gap-8 mt-6">
                <div className="flex flex-col items-center">
                  <div className="relative w-32 h-32">
                    <svg className="transform -rotate-90 w-32 h-32">
                      <circle
                        cx="64"
                        cy="64"
                        r="56"
                        stroke="#e5e7eb"
                        strokeWidth="12"
                        fill="none"
                      />
                      <circle
                        cx="64"
                        cy="64"
                        r="56"
                        stroke="#2563eb"
                        strokeWidth="12"
                        fill="none"
                        strokeDasharray={`${2 * Math.PI * 56}`}
                        strokeDashoffset={`${2 * Math.PI * 56 * (1 - matchPercentage / 100)}`}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-3xl font-bold text-blue-600">{matchPercentage}%</span>
                    </div>
                  </div>
                  <span className="text-sm text-gray-600 mt-2">Match</span>
                </div>

                {/* Skill Counts */}
                <div className="flex-1 space-y-4">
                  <div>
                    <div className="text-4xl font-bold text-gray-900">{matchedSkills.length}</div>
                    <div className="text-sm text-gray-600">Skills Matched</div>
                  </div>
                  <div>
                    <div className="text-4xl font-bold text-orange-600">{missingSkills.length}</div>
                    <div className="text-sm text-gray-600">Skills to Learn</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Matched Skills */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Matched Skills</h2>
          {Object.keys(matchedByCategory).length > 0 ? (
            <div className="space-y-6">
              {Object.entries(matchedByCategory).map(([category, skills]) => (
                <div key={category}>
                  <h3 className="text-lg font-semibold text-gray-700 mb-3">{category}</h3>
                  <div className="flex flex-wrap gap-2">
                    {skills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-green-100 text-green-800 border border-green-200"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No matched skills</p>
          )}
        </div>

        {/* Skills to Learn */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Skills to Learn</h2>
          {Object.keys(missingByCategory).length > 0 ? (
            <div className="space-y-6">
              {Object.entries(missingByCategory).map(([category, skills]) => (
                <div key={category}>
                  <h3 className="text-lg font-semibold text-gray-700 mb-3">{category}</h3>
                  <div className="flex flex-wrap gap-2">
                    {skills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800 border border-yellow-200"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No skills to learn</p>
          )}
        </div>

        {/* Learning Path */}
        {stages.length > 0 && (
          <div className="mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Your Personalized Learning Path</h2>
            <p className="text-lg text-gray-600 mb-8">
              Follow this roadmap to close your skill gaps and land your dream job.
            </p>
            
            <div className="space-y-6">
              {stages.map((stage, index) => {
                const colorClasses = {
                  blue: {
                    border: 'border-blue-400',
                    iconBg: 'bg-blue-100',
                    iconColor: 'text-blue-600',
                    tagBg: 'bg-blue-500',
                  },
                  indigo: {
                    border: 'border-indigo-500',
                    iconBg: 'bg-indigo-100',
                    iconColor: 'text-indigo-600',
                    tagBg: 'bg-blue-500',
                  },
                  purple: {
                    border: 'border-purple-500',
                    iconBg: 'bg-purple-100',
                    iconColor: 'text-purple-600',
                    tagBg: 'bg-purple-500',
                  },
                };
                
                const colors = colorClasses[stage.color] || colorClasses.blue;
                
                return (
                  <div
                    key={index}
                    className={`bg-white border-2 ${colors.border} rounded-xl p-6 shadow-sm relative`}
                  >
                    {/* Tag */}
                    <div className={`absolute top-4 right-4 ${colors.tagBg} text-white px-3 py-1 rounded-full text-xs font-medium`}>
                      {stage.tag}
                    </div>
                    
                    <div className="flex items-start gap-6">
                      {/* Icon */}
                      <div className={`${colors.iconBg} ${colors.iconColor} w-16 h-16 rounded-full flex items-center justify-center flex-shrink-0`}>
                        {stage.icon === 'target' && (
                          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        )}
                        {stage.icon === 'star' && (
                          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                          </svg>
                        )}
                        {stage.icon === 'trophy' && (
                          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                          </svg>
                        )}
                      </div>
                      
                      {/* Content */}
                      <div className="flex-1">
                        <h3 className="text-2xl font-bold text-gray-900 mb-2">{stage.stage}</h3>
                        <p className="text-gray-600 mb-4">{stage.description}</p>
                        
                        {/* Skills */}
                        <div className="flex flex-wrap gap-2 mb-4">
                          {stage.skills.map((skill) => (
                            <span
                              key={skill}
                              className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800 border border-yellow-200"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                        
                        {/* Estimated Time */}
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span>Estimated time: {stage.estimatedTime}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default AnalysisDetails;

