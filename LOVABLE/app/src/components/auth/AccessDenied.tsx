import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Shield, Lock, User } from 'lucide-react';
import { AuthModal } from '@/components/auth/AuthModal';

interface AccessDeniedProps {
  title?: string;
  message?: string;
  showLoginButton?: boolean;
}

export const AccessDenied: React.FC<AccessDeniedProps> = ({
  title = "Access Denied",
  message = "Please log in to access this page.",
  showLoginButton = true
}) => {
  const [showAuthModal, setShowAuthModal] = useState(false);

  return (
    <>
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-6">
        <div className="text-center max-w-md mx-auto">
          <div className="mx-auto w-20 h-20 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mb-6">
            <Shield className="w-10 h-10 text-red-600 dark:text-red-400" />
          </div>
          
          <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-4">
            {title}
          </h1>
          
          <div className="mb-6">
            <Lock className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-300 text-lg">
              {message}
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg border dark:border-gray-700 mb-6">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-3">
              Why am I seeing this?
            </h3>
            <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-2 text-left">
              <li className="flex items-center gap-2">
                <User className="w-4 h-4 text-blue-500" />
                This page requires authentication
              </li>
              <li className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-green-500" />
                Your data and privacy are protected
              </li>
              <li className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-purple-500" />
                Only authorized users can access this content
              </li>
            </ul>
          </div>

          {showLoginButton && (
            <div className="space-y-3">
              <Button 
                onClick={() => setShowAuthModal(true)}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 text-lg"
                size="lg"
              >
                <User className="w-5 h-5 mr-2" />
                Log In / Sign Up
              </Button>
              
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Don't have an account? You can create one when you click above.
              </p>
            </div>
          )}
        </div>
      </div>

      {showAuthModal && (
        <AuthModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
          onAuthSuccess={() => {
            setShowAuthModal(false);
            // Page will automatically re-render with authenticated state
          }}
        />
      )}
    </>
  );
};
