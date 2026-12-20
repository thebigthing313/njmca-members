import { createFileRoute } from '@tanstack/react-router';

import { type ManagedMember } from '../../domain/member-management';
import { hasPermission, permissionKeys } from '../../domain/permissions';
import { getCurrentMemberAccess } from '../../lib/member-context';
import { listManagedMembers } from '../../lib/member-management';
import { getRoleAssignmentAdminData } from '../../lib/role-assignments';
import { requireProtectedRouteAccess } from '../../lib/protected-route-guard';
import { MembersAdmin } from '../../components/admin/members/MembersAdmin';
import type {
  RoleAssignmentAdminData,
} from '../../components/admin/members/member-admin-model';

export const Route = createFileRoute('/admin/members')({
  beforeLoad: async ({ location }) => {
    const access = await getCurrentMemberAccess();

    return {
      access: requireProtectedRouteAccess(access, {
        currentHref: location.href,
        requiredPermissions: [
          permissionKeys.manageMembers,
          permissionKeys.manageRoles,
        ],
      }),
    };
  },
  // Either permission alone admits you, so each fetch is gated on the one it
  // needs. The server functions guard themselves as well; this only avoids
  // asking for data the page will not render.
  loader: async ({ context }) => {
    const { permissions } = context.access;

    const [memberResult, roleResult] = await Promise.all([
      hasPermission(permissions, permissionKeys.manageMembers)
        ? listManagedMembers()
        : null,
      hasPermission(permissions, permissionKeys.manageRoles)
        ? getRoleAssignmentAdminData()
        : null,
    ]);

    return {
      ...loadedMembers(memberResult),
      ...loadedRoleAssignments(roleResult),
    };
  },
  component: MembersAdmin,
});

// The two server functions report failure differently, so each result is
// unwrapped once here and the component only ever renders.
type MembersResult = Awaited<ReturnType<typeof listManagedMembers>>;
type RoleAssignmentsResult = Awaited<
  ReturnType<typeof getRoleAssignmentAdminData>
>;

function loadedMembers(result: MembersResult | null): {
  members: ManagedMember[];
  membersError: string | null;
} {
  if (!result) {
    return { members: [], membersError: null };
  }

  return result.ok
    ? { members: result.data, membersError: null }
    : { members: [], membersError: result.error.message };
}

function loadedRoleAssignments(result: RoleAssignmentsResult | null): {
  roleAssignments: RoleAssignmentAdminData | null;
  roleAssignmentsError: string | null;
} {
  if (!result) {
    return { roleAssignments: null, roleAssignmentsError: null };
  }

  return result.ok
    ? { roleAssignments: result.data, roleAssignmentsError: null }
    : { roleAssignments: null, roleAssignmentsError: result.message };
}
