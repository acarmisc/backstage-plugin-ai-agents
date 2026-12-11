import React from 'react';
import { Container } from '@backstage/ui';
import { ReactRouterV6PageRouter } from '@backstage/frontend-adapter-react-router-v6';
import { RiRobot2Line } from '@remixicon/react';
import {
  ApiBlueprint,
  FrontendPlugin,
  PageBlueprint,
  SubPageBlueprint,
  createFrontendPlugin,
  fetchApiRef,
} from '@backstage/frontend-plugin-api';
import { catalogApiRef } from '@backstage/plugin-catalog-react';
import {
  EntityCardBlueprint,
  EntityContentBlueprint,
} from '@backstage/plugin-catalog-react/alpha';
import { aiAgentsApiRef, AiAgentsApi } from './api';

const aiAgentsApi = ApiBlueprint.make({
  params: defineParams =>
    defineParams({
      api: aiAgentsApiRef,
      deps: { fetchApi: fetchApiRef, catalogApi: catalogApiRef },
      factory: ({ fetchApi, catalogApi }) =>
        new AiAgentsApi({ fetchApi, catalogApi }),
    }),
});

// The /ai-agents page has no loader of its own: its two views are sub-pages,
// so the app shell draws the plugin header (title, icon) with an "Agents" and
// an "Activity" tab, like other Backstage plugins.
const aiAgentsPage = PageBlueprint.make({
  params: {
    path: '/ai-agents',
    title: 'AI Agents',
    icon: <RiRobot2Line />,
  },
});

const aiAgentsGalleryPage = SubPageBlueprint.make({
  name: 'agents',
  params: {
    path: 'agents',
    title: 'Agents',
    loader: async () => {
      const { AgentsGallery } = await import('./components/AgentsGallery');
      return (
        <ReactRouterV6PageRouter>
          <Container>
            <AgentsGallery />
          </Container>
        </ReactRouterV6PageRouter>
      );
    },
  },
});

const aiAgentsActivityPage = SubPageBlueprint.make({
  name: 'activity',
  params: {
    path: 'activity',
    title: 'Activity',
    loader: async () => {
      const { ActivityWorkspace } =
        await import('./components/activity/ActivityWorkspace');
      return (
        <ReactRouterV6PageRouter>
          <Container>
            <ActivityWorkspace />
          </Container>
        </ReactRouterV6PageRouter>
      );
    },
  },
});

// Entity-page card shown on Component entities with spec.type: ai-agent.
// Renders an agent overview (runtime, billing, capabilities, status) inside
// the catalog entity Overview page. The filter restricts it to ai-agent
// entities so it stays hidden on regular services/APIs/resources.
const aiAgentOverviewCard = EntityCardBlueprint.make({
  name: 'overview',
  params: {
    filter: {
      'spec.type': 'ai-agent',
    },
    loader: async () => {
      const { AgentOverviewCard } =
        await import('./components/AgentOverviewCard');
      return <AgentOverviewCard />;
    },
  },
});

// Entity-page card with the agent's recent invocation history (status, user,
// latency). Same ai-agent filter as the overview card.
const aiAgentInvocationsCard = EntityCardBlueprint.make({
  name: 'invocations',
  params: {
    filter: {
      'spec.type': 'ai-agent',
    },
    loader: async () => {
      const { AgentInvocationsCard } =
        await import('./components/AgentInvocationsCard');
      return <AgentInvocationsCard />;
    },
  },
});

// "Activity" tab on ai-agent entity pages: runs in progress, recent runs with
// their tool timeline, and per-agent statistics. Only for ai-agent entities.
const aiAgentActivityTab = EntityContentBlueprint.make({
  name: 'activity',
  params: {
    path: '/activity',
    title: 'Activity',
    filter: { 'spec.type': 'ai-agent' },
    loader: async () => {
      const { AgentActivityTab } =
        await import('./components/AgentActivityTab');
      return <AgentActivityTab />;
    },
  },
});

// Explicit type annotation: without it, tsc may fail with TS2742 when
// node_modules layouts nest a second copy of frontend-plugin-api.
/** @public */
export const aiAgentsPlugin: FrontendPlugin = createFrontendPlugin({
  pluginId: 'ai-agents',
  extensions: [
    aiAgentsApi,
    aiAgentsPage,
    aiAgentsGalleryPage,
    aiAgentsActivityPage,
    aiAgentOverviewCard,
    aiAgentInvocationsCard,
    aiAgentActivityTab,
  ],
});
