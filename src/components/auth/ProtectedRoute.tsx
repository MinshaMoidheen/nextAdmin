"use client";
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { isUserLoggedIn } from '../../utils/auth';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAuth?: boolean;
  redirectTo?: string;
}

export default function ProtectedRoute({ 
  children, 
  requireAuth = true, 
  redirectTo = '/signin' 
}: ProtectedRouteProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const checkAuth = () => {
      const loggedIn = isUserLoggedIn();
      setIsAuthenticated(loggedIn);
      
      if (requireAuth && !loggedIn) {
        // User needs to be logged in but isn't - redirect to login
        router.push(redirectTo);
      } else if (!requireAuth && loggedIn) {
        // User is logged in but trying to access auth pages - redirect to dashboard
        router.push('/');
      } else {
        // User is in the correct state - allow access
        setIsLoading(false);
      }
    };

    checkAuth();
  }, [requireAuth, redirectTo, router]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return <>{children}</>;
} 