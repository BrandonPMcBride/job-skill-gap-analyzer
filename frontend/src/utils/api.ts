/**
 * API Utility Functions
 * 
 * Common utilities for making authenticated API requests
 */

/**
 * Get authentication token from localStorage
 */
export function getAuthToken(): string | null {
  return localStorage.getItem('auth_token');
}

/**
 * Create headers for authenticated API requests
 * 
 * @param additionalHeaders - Additional headers to include
 * @returns Headers object with Authorization and Content-Type
 */
export function createAuthHeaders(additionalHeaders: Record<string, string> = {}): HeadersInit {
  const token = getAuthToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...additionalHeaders,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return headers;
}

/**
 * Handle API response errors, including 401 authentication errors
 * 
 * @param response - Fetch response object
 * @returns Promise that rejects with an error message
 */
export async function handleApiError(response: Response): Promise<never> {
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
    errorMessage = response.statusText || errorMessage;
  }

  throw new Error(errorMessage);
}

