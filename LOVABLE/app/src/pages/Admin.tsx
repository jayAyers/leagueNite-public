import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Shield, UserPlus, UserMinus, Users, AlertCircle, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

interface AdminStatus {
  userId: string;
  email: string;
  isAdmin: boolean;
  roles: string[];
  userName: string;
}

interface AdminUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  userName: string;
  isActive: boolean;
  emailConfirmed: boolean;
}

const AdminPage: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [adminStatus, setAdminStatus] = useState<AdminStatus | null>(null);
  const [allAdmins, setAllAdmins] = useState<AdminUser[]>([]);
  const [emailToPromote, setEmailToPromote] = useState('');
  const [loading, setLoading] = useState(false);
  const [statusLoading, setStatusLoading] = useState(true);

  const checkAdminStatus = async () => {
    try {
      setStatusLoading(true);
      const authToken = localStorage.getItem('authToken') || localStorage.getItem('accessToken');
      
      if (!authToken) {
        throw new Error('No authentication token found');
      }

      const response = await fetch('http://localhost:7003/api/admin/admin-status', {
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const status = await response.json();
        setAdminStatus(status);
        
        // If user is admin, also fetch all admins
        if (status.isAdmin) {
          await fetchAllAdmins();
        }
      } else {
        console.error('Failed to check admin status:', response.status);
      }
    } catch (error) {
      console.error('Error checking admin status:', error);
      toast({
        title: "Error",
        description: "Failed to check admin status",
        variant: "destructive"
      });
    } finally {
      setStatusLoading(false);
    }
  };

  const fetchAllAdmins = async () => {
    try {
      const authToken = localStorage.getItem('authToken') || localStorage.getItem('accessToken');
      
      if (!authToken) {
        throw new Error('No authentication token found');
      }

      const response = await fetch('http://localhost:7003/api/admin/all-admins', {
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setAllAdmins(data.admins);
      } else {
        console.error('Failed to fetch admins:', response.status);
      }
    } catch (error) {
      console.error('Error fetching admins:', error);
    }
  };

  const makeAdmin = async (email: string) => {
    try {
      setLoading(true);
      const authToken = localStorage.getItem('authToken') || localStorage.getItem('accessToken');
      
      if (!authToken) {
        throw new Error('No authentication token found');
      }

      const response = await fetch('http://localhost:7003/api/admin/make-admin', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email })
      });

      if (response.ok) {
        const result = await response.json();
        toast({
          title: "Success",
          description: result.message
        });
        
        // Refresh admin list
        await fetchAllAdmins();
        setEmailToPromote('');
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to make user admin');
      }
    } catch (error) {
      console.error('Error making user admin:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to make user admin",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const createFirstAdmin = async (email: string) => {
    try {
      setLoading(true);
      const authToken = localStorage.getItem('authToken') || localStorage.getItem('accessToken');
      
      if (!authToken) {
        throw new Error('No authentication token found');
      }

      const response = await fetch('http://localhost:7003/api/admin/create-first-admin', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email })
      });

      if (response.ok) {
        const result = await response.json();
        toast({
          title: "Success",
          description: result.message
        });
        
        // Refresh status
        await checkAdminStatus();
        setEmailToPromote('');
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create first admin');
      }
    } catch (error) {
      console.error('Error creating first admin:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create first admin",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!emailToPromote.trim()) {
      toast({
        title: "Error",
        description: "Please enter an email address",
        variant: "destructive"
      });
      return;
    }

    // Try to make admin first, if that fails and user is not admin, try creating first admin
    if (adminStatus?.isAdmin) {
      await makeAdmin(emailToPromote);
    } else {
      await createFirstAdmin(emailToPromote);
    }
  };

  useEffect(() => {
    if (isAuthenticated && user) {
      checkAdminStatus();
    }
  }, [isAuthenticated, user]);

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto p-6">
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Please log in to access admin functions.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (statusLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <span className="ml-2">Checking admin status...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
          <Shield className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h1 className="text-3xl font-bold">Admin Management</h1>
          <p className="text-muted-foreground">
            Manage administrator privileges for LeagueNite
          </p>
        </div>
      </div>

      {/* Current User Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Your Admin Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          {adminStatus ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="font-medium">Email:</span>
                <span>{adminStatus.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-medium">Name:</span>
                <span>{adminStatus.userName}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-medium">Admin Status:</span>
                <Badge variant={adminStatus.isAdmin ? "default" : "secondary"}>
                  {adminStatus.isAdmin ? (
                    <>
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Administrator
                    </>
                  ) : (
                    "Regular User"
                  )}
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-medium">Roles:</span>
                <div className="flex gap-1">
                  {adminStatus.roles.map((role, index) => (
                    <Badge key={index} variant="outline">{role}</Badge>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-muted-foreground">Unable to load admin status</p>
          )}
        </CardContent>
      </Card>

      {/* Promote User to Admin */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {adminStatus?.isAdmin ? (
              <>
                <UserPlus className="w-5 h-5" />
                Promote User to Admin
              </>
            ) : (
              <>
                <AlertCircle className="w-5 h-5" />
                Create First Admin
              </>
            )}
          </CardTitle>
          <CardDescription>
            {adminStatus?.isAdmin 
              ? "Grant administrator privileges to another user"
              : "Create the first administrator for the system"
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter user's email address"
                value={emailToPromote}
                onChange={(e) => setEmailToPromote(e.target.value)}
                required
              />
            </div>
            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Processing...
                </>
              ) : (
                <>
                  {adminStatus?.isAdmin ? (
                    <>
                      <UserPlus className="w-4 h-4 mr-2" />
                      Make Admin
                    </>
                  ) : (
                    <>
                      <Shield className="w-4 h-4 mr-2" />
                      Create First Admin
                    </>
                  )}
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Current Admins List */}
      {adminStatus?.isAdmin && allAdmins.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Current Administrators ({allAdmins.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {allAdmins.map((admin) => (
                <div key={admin.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <div className="font-medium">{admin.userName}</div>
                    <div className="text-sm text-muted-foreground">{admin.email}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={admin.isActive ? "default" : "secondary"}>
                      {admin.isActive ? "Active" : "Inactive"}
                    </Badge>
                    <Badge variant={admin.emailConfirmed ? "default" : "destructive"}>
                      {admin.emailConfirmed ? "Verified" : "Unverified"}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Special Instructions */}
      {!adminStatus?.isAdmin && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <strong>No administrators found.</strong> Use the form above to create the first administrator. 
            The user must already be registered in the system.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
};

export default AdminPage;
