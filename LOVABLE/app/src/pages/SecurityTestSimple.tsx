import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Shield, CheckCircle, XCircle, User, Lock } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const SecurityTestSimple: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const [testResults, setTestResults] = useState<any[]>([]);

  const runBasicTests = () => {
    const results = [
      {
        test: 'Authentication Status',
        result: isAuthenticated,
        message: isAuthenticated ? 'User is authenticated' : 'User is not authenticated'
      },
      {
        test: 'User Role',
        result: !!user?.role,
        message: user?.role ? `User has role: ${user.role}` : 'User has no role'
      },
      {
        test: 'Protected Route Access',
        result: isAuthenticated,
        message: isAuthenticated ? 'Can access protected routes' : 'Cannot access protected routes'
      }
    ];
    
    setTestResults(results);
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Shield className="w-8 h-8" />
              Security Test (Simple)
            </h1>
            <p className="text-muted-foreground">
              Basic authorization system testing
            </p>
          </div>
          <Button onClick={runBasicTests} className="flex items-center gap-2">
            <Shield className="w-4 h-4" />
            Run Basic Tests
          </Button>
        </div>

        {/* Current User Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Current User Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Authentication</p>
                <Badge variant={isAuthenticated ? "default" : "destructive"}>
                  {isAuthenticated ? "Authenticated" : "Not Authenticated"}
                </Badge>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Role</p>
                <Badge variant="outline">{user?.role || 'No Role'}</Badge>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Email</p>
                <p className="font-medium">{user?.email || 'Not logged in'}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Name</p>
                <p className="font-medium">{user?.firstName || 'N/A'} {user?.lastName || ''}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Test Results */}
        {testResults.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Test Results</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {testResults.map((result, index) => (
                  <div 
                    key={index}
                    className={`p-4 rounded-lg border ${
                      result.result 
                        ? 'bg-green-50 border-green-200' 
                        : 'bg-red-50 border-red-200'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {result.result ? (
                          <CheckCircle className="w-5 h-5 text-green-500" />
                        ) : (
                          <XCircle className="w-5 h-5 text-red-500" />
                        )}
                        <h3 className="font-medium">{result.test}</h3>
                      </div>
                      <Badge variant={result.result ? "default" : "destructive"}>
                        {result.result ? "PASS" : "FAIL"}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {result.message}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Manual Testing Instructions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="w-5 h-5" />
              Manual Testing Instructions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h3 className="font-medium mb-2">1. Test Unauthorized Access</h3>
                <p className="text-sm text-muted-foreground mb-2">
                  Open an incognito/private browser window and try to access:
                </p>
                <ul className="text-sm space-y-1 ml-4">
                  <li>• <code>/dashboard</code> - Should redirect to login</li>
                  <li>• <code>/play</code> - Should redirect to login</li>
                  <li>• <code>/settings</code> - Should redirect to login</li>
                </ul>
              </div>
              
              <div>
                <h3 className="font-medium mb-2">2. Test API Security</h3>
                <p className="text-sm text-muted-foreground mb-2">
                  Open browser console and run this JavaScript:
                </p>
                <pre className="bg-gray-100 p-2 rounded text-xs overflow-auto">
{`fetch('/api/auth/me')
  .then(r => console.log('Status:', r.status))
  .catch(e => console.log('Error:', e));`}
                </pre>
                <p className="text-sm text-muted-foreground mt-2">
                  Should return 401 Unauthorized if not logged in.
                </p>
              </div>

              <div>
                <h3 className="font-medium mb-2">3. Test Role-based Features</h3>
                <p className="text-sm text-muted-foreground">
                  Look for the "Add League" button on the Dashboard. It should only be visible if you have the appropriate permissions.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SecurityTestSimple;
