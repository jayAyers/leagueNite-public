import React from 'react';
import { useAuth } from '@/contexts/AuthContext';

interface PermissionGuardProps {
  children: React.ReactNode;
  permission: string;
  fallback?: React.ReactNode;
  requireOwnership?: boolean;
  resourceOwnerId?: string;
}

export const PermissionGuard: React.FC<PermissionGuardProps> = ({ 
  children, 
  permission, 
  fallback = null,
  requireOwnership = false,
  resourceOwnerId
}) => {
  const { user, isAuthenticated } = useAuth();

  // If not authenticated, show fallback
  if (!isAuthenticated || !user) {
    return <>{fallback}</>;
  }

  // Check if user has permission
  const hasPermission = checkPermission(user, permission);
  
  // Check ownership if required
  const isOwner = requireOwnership && resourceOwnerId 
    ? user.id === resourceOwnerId 
    : true;

  // Check role hierarchy
  const hasSufficientRole = checkRoleHierarchy(user, permission);

  if (hasPermission && isOwner && hasSufficientRole) {
    return <>{children}</>;
  }

  return <>{fallback}</>;
};

// Helper function to check permissions based on user role
function checkPermission(user: any, permission: string): boolean {
  const rolePermissions = {
    player: [
      'view_own_profile',
      'edit_own_profile', 
      'view_public_events',
      'join_events',
      'view_own_scores',
      'create_quick_games'
    ],
    organizer: [
      'view_own_profile',
      'edit_own_profile',
      'view_other_profiles',
      'view_public_events',
      'view_all_events',
      'create_events',
      'edit_own_events',
      'delete_own_events',
      'join_events',
      'manage_event_participants',
      'view_event_statistics',
      'moderate_event_chat',
      'view_own_scores',
      'view_all_scores',
      'create_quick_games',
      'manage_scoring'
    ],
    admin: ['*'] // Admin has all permissions
  };

  const userPermissions = rolePermissions[user.role as keyof typeof rolePermissions] || [];
  return userPermissions.includes('*') || userPermissions.includes(permission);
}

// Helper function to check role hierarchy
function checkRoleHierarchy(user: any, permission: string): boolean {
  const roleLevels = { player: 1, organizer: 2, admin: 3 };
  const userRoleLevel = roleLevels[user.role as keyof typeof roleLevels] || 0;
  
  // Define minimum role requirements for permissions
  const permissionRoleRequirements = {
    'manage_users': 3, // admin only
    'manage_system_settings': 3, // admin only
    'view_system_analytics': 3, // admin only
    'edit_all_events': 3, // admin only
    'delete_all_events': 3, // admin only
    'create_events': 2, // organizer or admin
    'edit_own_events': 2, // organizer or admin
    'delete_own_events': 2, // organizer or admin
    'manage_event_participants': 2, // organizer or admin
    'moderate_event_chat': 2, // organizer or admin
    'manage_scoring': 2, // organizer or admin
    'view_all_scores': 2, // organizer or admin
    'view_all_events': 2, // organizer or admin
    'view_other_profiles': 2, // organizer or admin
  };

  const requiredLevel = permissionRoleRequirements[permission as keyof typeof permissionRoleRequirements] || 1;
  return userRoleLevel >= requiredLevel;
}
