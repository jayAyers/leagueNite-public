import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Shield, Lock, ArrowLeft, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

const Unauthorized: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const handleGoBack = () => {
    navigate(-1);
  };

  const handleLogin = () => {
    navigate('/');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-orange-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
            <Shield className="w-8 h-8 text-red-600" />
          </div>
          <CardTitle className="text-2xl text-red-800">Access Denied</CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <div className="space-y-2">
            <Lock className="w-12 h-12 text-red-500 mx-auto" />
            <h2 className="text-lg font-semibold text-gray-800">
              You don't have permission to access this page
            </h2>
            <p className="text-gray-600">
              This page requires specific permissions or a higher user role.
            </p>
          </div>

          {/* Current User Info */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <User className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700">Current Status:</span>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-gray-600">
                <span className="font-medium">Authentication:</span>{' '}
                {isAuthenticated ? (
                  <span className="text-green-600">✓ Logged In</span>
                ) : (
                  <span className="text-red-600">✗ Not Logged In</span>
                )}
              </p>
              {user && (
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Role:</span>{' '}
                  <span className="capitalize">{user.role}</span>
                </p>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <Button 
              onClick={handleGoBack}
              variant="outline"
              className="w-full flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Go Back
            </Button>
            
            {!isAuthenticated && (
              <Button 
                onClick={handleLogin}
                className="w-full flex items-center gap-2"
              >
                <User className="w-4 h-4" />
                Log In
              </Button>
            )}
          </div>

          {/* Help Text */}
          <div className="text-xs text-gray-500 space-y-1">
            <p>If you believe this is an error, please contact support.</p>
            <p>Different user roles have access to different features:</p>
            <ul className="text-left mt-2 space-y-1">
              <li>• <strong>Player:</strong> Basic features, own data</li>
              <li>• <strong>Organizer:</strong> Create events, manage participants</li>
              <li>• <strong>Admin:</strong> Full system access</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Unauthorized;
