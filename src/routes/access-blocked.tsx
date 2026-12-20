import { createFileRoute } from '@tanstack/react-router';

import { getCurrentMemberAccess } from '../lib/member-context';
import { requireBlockedRouteAccess } from '../lib/protected-route-guard';
import { AccessBlocked } from '../components/AccessBlocked';

export const Route = createFileRoute('/access-blocked')({
  beforeLoad: async ({ location }) => {
    const access = await getCurrentMemberAccess();

    return {
      access: requireBlockedRouteAccess(access, {
        currentHref: location.href,
      }),
    };
  },
  validateSearch: (search: Record<string, unknown>) => ({
    reason: typeof search.reason === 'string' ? search.reason : undefined,
  }),
  component: AccessBlocked,
});
