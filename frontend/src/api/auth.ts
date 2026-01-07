/**
 * Authentication API helper
 * 
 * Handles user authentication (signup, signin) and token management
 */

interface SignUpRequest {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}

interface SignInRequest {
  email: string;
  password: string;
}

interface AuthResponse {
  user: {
    id: number;
    email: string;
    firstName?: string;
    lastName?: string;
  };
  token: string;
}

interface UserResponse {
  user: {
    id: number;
    email: string;
    firstName?: string;
    lastName?: string;
    createdAt?: string;
  };
}

/**
 * Register a new user
 * 
 * @param request - Sign up request with email, password, and optional names
 * @returns Promise resolving to user data and JWT token
 * @throws Error if the request fails or returns non-200 status
 */
export async function signUp(request: SignUpRequest): Promise<AuthResponse> {
  const { email, password, firstName, lastName } = request;

  // Validation
  if (!email || typeof email !== 'string') {
    throw new Error('email is required and must be a string');
  }

  if (!password || typeof password !== 'string' || password.length < 6) {
    throw new Error('password is required, must be a string, and at least 6 characters');
  }

  try {
    const response = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        password,
        firstName,
        lastName,
      }),
    });

    if (!response.ok) {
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

    const data: AuthResponse = await response.json();
    return data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    
    throw new Error('Failed to sign up: Network error or unexpected response');
  }
}

/**
 * Sign in an existing user
 * 
 * @param request - Sign in request with email and password
 * @returns Promise resolving to user data and JWT token
 * @throws Error if the request fails or returns non-200 status
 */
export async function signIn(request: SignInRequest): Promise<AuthResponse> {
  const { email, password } = request;

  // Validation
  if (!email || typeof email !== 'string') {
    throw new Error('email is required and must be a string');
  }

  if (!password || typeof password !== 'string') {
    throw new Error('password is required and must be a string');
  }

  try {
    const response = await fetch('/api/auth/signin', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        password,
      }),
    });

    if (!response.ok) {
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

    const data: AuthResponse = await response.json();
    return data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    
    throw new Error('Failed to sign in: Network error or unexpected response');
  }
}

/**
 * Get current authenticated user
 * 
 * @param token - JWT token
 * @returns Promise resolving to current user data
 * @throws Error if the request fails or returns non-200 status
 */
export async function getCurrentUser(token: string): Promise<UserResponse> {
  if (!token || typeof token !== 'string') {
    throw new Error('Token is required');
  }

  try {
    const response = await fetch('/api/auth/me', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Authentication failed. Please sign in again.');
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

    const data: UserResponse = await response.json();
    return data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    
    throw new Error('Failed to get current user: Network error or unexpected response');
  }
}

