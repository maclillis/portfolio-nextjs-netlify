/**
 * Lets you run `npx sanity [command]` in this folder, for example `npx sanity deploy`
 * to publish the hosted Studio. See https://www.sanity.io/docs/cli
 **/
import { defineCliConfig } from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID,
    dataset: process.env.SANITY_STUDIO_DATASET,
  },
  // Deploys to https://portfolio-f8yoduqd.sanity.studio
  studioHost: 'portfolio-f8yoduqd',
})
