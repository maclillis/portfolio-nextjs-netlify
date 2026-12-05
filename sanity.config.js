/**
 * Configuration for the hosted Sanity Studio (https://portfolio-f8yoduqd.sanity.studio).
 * Build and deploy it with `npx sanity deploy`; the website itself does not include the Studio.
 */

import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { visionTool } from '@sanity/vision';
import { schemaTypes } from './sanity/schemaTypes';

export default defineConfig({
  name: 'default',
  title: 'Portfolio',

  // The Sanity CLI only inlines SANITY_STUDIO_* variables into the Studio bundle.
  projectId: process.env.SANITY_STUDIO_PROJECT_ID,
  dataset: process.env.SANITY_STUDIO_DATASET,

  plugins: [structureTool(), visionTool()],

  schema: {
    types: schemaTypes,
  },
});
