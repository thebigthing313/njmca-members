import { createFileRoute } from '@tanstack/react-router';
import { FirstTimeAccess } from '../components/FirstTimeAccess';

export const Route = createFileRoute('/first-time-access')({
  component: FirstTimeAccess,
});
