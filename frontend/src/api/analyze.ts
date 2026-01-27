/**
 * API helper for job analysis
 * 
 * Calls the backend /api/analyze endpoint to analyze job descriptions
 * against user skills.
 */

interface AnalyzeJobRequest {
  jobDescription: string;
  userSkills: string[];
  jobTitle?: string;
  company?: string;
}

interface Skill {
  name: string;
  category: string;
}

interface AnalyzeJobResponse {
  analysisId: number;
  jobSummary: string;
  matchedSkills: Skill[];
  missingSkills: Skill[];
  learningPath: string[];
  jobTitle?: string;
  company?: string;
}

/**
 * Get authentication token from localStorage
 */
function getAuthToken(): string | null {
  return localStorage.getItem('auth_token');
}

/**
 * Analyzes a job description against user skills
 * 
 * @param request - Object containing jobDescription and userSkills
 * @returns Promise resolving to the analysis response
 * @throws Error if the request fails or returns non-200 status
 */
export async function analyzeJob(
  request: AnalyzeJobRequest
): Promise<AnalyzeJobResponse> {
  const { jobDescription, userSkills } = request;

  // Validate required fields
  if (!jobDescription || typeof jobDescription !== 'string') {
    throw new Error('jobDescription is required and must be a string');
  }

  if (!Array.isArray(userSkills)) {
    throw new Error('userSkills is required and must be an array');
  }

  const token = getAuthToken();
  if (!token) {
    throw new Error('Authentication required. Please sign in.');
  }

  try {
    const response = await fetch('/api/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        jobDescription,
        userSkills,
        jobTitle: request.jobTitle,
        company: request.company,
      }),
    });

    // Handle non-200 responses
    if (!response.ok) {
      // Handle 401 Unauthorized - token expired or invalid
      if (response.status === 401) {
        // Clear invalid token
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user');
        throw new Error('Authentication expired. Please sign in again.');
      }
      
      let errorMessage = `Request failed with status ${response.status}`;
      
      try {
        const errorData = await response.json();
        if (errorData.error) {
          errorMessage = errorData.error;
        }
      } catch {
        // If response is not JSON, use status text
        errorMessage = response.statusText || errorMessage;
      }
      
      throw new Error(errorMessage);
    }

    // Parse and return JSON response
    const data: AnalyzeJobResponse = await response.json();
    return data;
  } catch (error) {
    // Re-throw if it's already an Error with a message
    if (error instanceof Error) {
      throw error;
    }
    
    // Handle network errors or other unexpected errors
    throw new Error('Failed to analyze job: Network error or unexpected response');
  }
}

