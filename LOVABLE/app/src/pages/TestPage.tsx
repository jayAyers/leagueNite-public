import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const TestPage: React.FC = () => {
  const { user, isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-6">
      <div className="container mx-auto max-w-4xl">
        <Card className="shadow-lg border-0 dark:bg-gray-800 dark:border-gray-700">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg">
            <CardTitle className="flex items-center gap-2 text-xl">
              <Shield className="w-6 h-6" />
              Test Page - Authorization Status
            </CardTitle>
          </CardHeader>
          <CardContent className="bg-white dark:bg-gray-800 p-6">
            <div className="space-y-6">
              <div className="text-center">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-2">✅ This page is working!</h2>
                <p className="text-gray-600 dark:text-gray-300">The deployment and routing are functioning correctly.</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg border dark:border-gray-600">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Is Authenticated</p>
                  <p className="text-lg font-bold">
                    {isAuthenticated ? (
                      <span className="text-green-600">✅ YES</span>
                    ) : (
                      <span className="text-red-600">❌ NO</span>
                    )}
                  </p>
                </div>
                
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg border dark:border-gray-600">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">User Email</p>
                  <p className="font-medium text-gray-800 dark:text-gray-200">
                    {user?.email || <span className="text-gray-500 dark:text-gray-400 italic">Not logged in</span>}
                  </p>
                </div>
                
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg border dark:border-gray-600">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">User Role</p>
                  <p className="font-medium text-gray-800 dark:text-gray-200">
                    {user?.role ? (
                      <span className="capitalize bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-1 rounded">{user.role}</span>
                    ) : (
                      <span className="text-gray-500 dark:text-gray-400 italic">No role</span>
                    )}
                  </p>
                </div>
                
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg border dark:border-gray-600">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">User Name</p>
                  <p className="font-medium text-gray-800 dark:text-gray-200">
                    {user?.firstName || user?.lastName ? 
                      `${user?.firstName || ''} ${user?.lastName || ''}`.trim() : 
                      <span className="text-gray-500 dark:text-gray-400 italic">No name</span>
                    }
                  </p>
                </div>
              </div>

              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 p-4 rounded-lg">
                <h3 className="font-semibold text-green-800 dark:text-green-300 mb-3 flex items-center gap-2">
                  🧪 Test Results
                </h3>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2">
                    <span className="text-green-600">✅</span>
                    <span className="text-gray-700 dark:text-gray-300">Page loads successfully</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-600">✅</span>
                    <span className="text-gray-700 dark:text-gray-300">React components render</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-600">✅</span>
                    <span className="text-gray-700 dark:text-gray-300">Auth context is accessible</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className={isAuthenticated ? "text-green-600" : "text-red-600"}>
                      {isAuthenticated ? '✅' : '❌'}
                    </span>
                    <span className="text-gray-700 dark:text-gray-300">User is authenticated</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className={user?.role ? "text-green-600" : "text-red-600"}>
                      {user?.role ? '✅' : '❌'}
                    </span>
                    <span className="text-gray-700 dark:text-gray-300">User has role</span>
                  </li>
                </ul>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-4 rounded-lg">
                <h3 className="font-semibold text-blue-800 dark:text-blue-300 mb-3 flex items-center gap-2">
                  🔍 Next Steps
                </h3>
                <div className="text-sm text-gray-700 dark:text-gray-300 space-y-2">
                  <p>
                    <strong>✅ Deployment Status:</strong> Working perfectly! The page loads and shows data.
                  </p>
                  <p>
                    <strong>🔐 Authorization Status:</strong> {isAuthenticated ? 
                      'You are logged in and the authorization system is working.' : 
                      'You are not logged in. Try logging in to test the authorization system.'
                    }
                  </p>
                  <p>
                    <strong>🧪 Test Authorization:</strong> Try accessing /dashboard, /play, or /settings in an incognito window - they should redirect you to login.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default TestPage;
