/// <reference types="vite/client" />

import fontsourceVariableRobotoCss from '@fontsource-variable/roboto?url';
import { createRootRoute } from '@tanstack/react-router';

import { RootComponent } from '../components/RootComponent';
import '../styles.css';

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      { title: 'NJMCA Members' },
      {
        name: 'description',
        content: 'NJMCA members portal',
      },
    ],
    links: [{ rel: 'stylesheet', href: fontsourceVariableRobotoCss }],
  }),
  component: RootComponent,
});
