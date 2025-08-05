// TypeScript interfaces for user data
export interface UserData {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  loginId: string;
  isLoggedIn: boolean;
  loginTime: string;
}

export interface InitialLoginData {
  loginId: string;
  isLoggedIn: boolean;
  loginAttemptTime: string;
}

// LocalStorage keys
const USER_DATA_KEY = 'userData';
const INITIAL_LOGIN_DATA_KEY = 'initialLoginData';

// Save user data to localStorage and cookies
export const saveUserData = (userData: UserData): void => {
  try {
    // Save to localStorage
    localStorage.setItem(USER_DATA_KEY, JSON.stringify(userData));
    
    // Save to cookies for server-side protection
    document.cookie = `userData=${JSON.stringify(userData)}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Strict`;
    
    console.log('User data saved to localStorage and cookies:', userData);
  } catch (error) {
    console.error('Failed to save user data:', error);
  }
};

// Get user data from localStorage
export const getUserData = (): UserData | null => {
  try {
    const userData = localStorage.getItem(USER_DATA_KEY);
    return userData ? JSON.parse(userData) : null;
  } catch (error) {
    console.error('Failed to get user data from localStorage:', error);
    return null;
  }
};

// Check if user is logged in
export const isUserLoggedIn = (): boolean => {
  const userData = getUserData();
  return userData?.isLoggedIn === true;
};

// Clear user data from localStorage and cookies (logout)
export const clearUserData = (): void => {
  try {
    // Clear localStorage
    localStorage.removeItem(USER_DATA_KEY);
    localStorage.removeItem(INITIAL_LOGIN_DATA_KEY);
    
    // Clear cookies
    document.cookie = 'userData=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    
    console.log('User data cleared from localStorage and cookies');
  } catch (error) {
    console.error('Failed to clear user data:', error);
  }
};

// Save initial login data
export const saveInitialLoginData = (loginId: string): void => {
  try {
    const initialData: InitialLoginData = {
      loginId,
      isLoggedIn: false,
      loginAttemptTime: new Date().toISOString()
    };
    localStorage.setItem(INITIAL_LOGIN_DATA_KEY, JSON.stringify(initialData));
    console.log('Initial login data saved to localStorage:', initialData);
  } catch (error) {
    console.error('Failed to save initial login data to localStorage:', error);
  }
};

// Get initial login data
export const getInitialLoginData = (): InitialLoginData | null => {
  try {
    const data = localStorage.getItem(INITIAL_LOGIN_DATA_KEY);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Failed to get initial login data from localStorage:', error);
    return null;
  }
}; 