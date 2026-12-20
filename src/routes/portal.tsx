import { createFileRoute } from '@tanstack/react-router';

import { getCurrentMemberAccess } from '../lib/member-context';
import { requireProtectedRouteAccess } from '../lib/protected-route-guard';
import { Portal } from '../components/Portal';

export const Route = createFileRoute('/portal')({
  beforeLoad: async ({ location }) => {
    const access = await getCurrentMemberAccess();

    return {
      access: requireProtectedRouteAccess(access, {
        currentHref: location.href,
      }),
    };
  },
  component: Portal,
});
