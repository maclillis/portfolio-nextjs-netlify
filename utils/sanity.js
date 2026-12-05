import { createClient } from '@sanity/client';
import { createImageUrlBuilder } from '@sanity/image-url';


export const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID, // Ensure this environment variable is set correctly
  dataset: process.env.SANITY_STUDIO_DATASET || 'production', // Ensure this environment variable is set correctly
  useCdn: true, // `false` if you want to ensure fresh data
  apiVersion: '2023-01-01', // Use a date string in the format YYYY-MM-DD
  // No token: the dataset is public and the site only reads published content.
  // A token here would give every server request write access it never needs.
  perspective: 'published',
});

const builder = createImageUrlBuilder(client);

export const urlFor = (source) => builder.image(source);
export default client;