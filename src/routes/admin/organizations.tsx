import { createFileRoute } from '@tanstack/react-router';

import { permissionKeys } from '../../domain/permissions';
import { getCurrentMemberAccess } from '../../lib/member-context';
import { getOrganizationAdminData } from '../../lib/organizations';
import { requireProtectedRouteAccess } from '../../lib/protected-route-guard';
import {
  OrganizationsAdmin,
} from '../../components/admin/organizations/OrganizationsAdmin';

export const Route = createFileRoute('/admin/organizations')({
  beforeLoad: async ({ location }) => {
    const access = await getCurrentMemberAccess();

    return {
      access: requireProtectedRouteAccess(access, {
        currentHref: location.href,
        requiredPermission: permissionKeys.manageOrganizations,
      }),
    };
  },
  loader: async () => getOrganizationAdminData(),
  component: OrganizationsAdmin,
});
