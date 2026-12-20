import { createFileRoute } from '@tanstack/react-router';

import { getCurrentMemberAccess } from '../lib/member-context';
import { requireProtectedRouteAccess } from '../lib/protected-route-guard';
import { Forbidden } from '../components/Forbidden';

export const Route = createFileRoute('/forbidden')({
  beforeLoad: async ({ location }) => {
    const access = await getCurrentMemberAccess();

    return {
      access: requireProtectedRouteAccess(access, {
        currentHref: location.href,
      }),
    };
  },
  component: Forbidden,
});
