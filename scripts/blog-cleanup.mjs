// One-off: back up and delete the blog content (blog, tag, author, the legacy "post"
// and the images only they use) from the Sanity dataset.
//
//   node scripts/blog-cleanup.mjs backup   -> writes exports/blog-backup-<date>/
//   node scripts/blog-cleanup.mjs delete   -> deletes the documents and images
//
// Reads NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET and SANITY_API_TOKEN from
// .env.local. The site itself no longer uses a token: for this script, create a temporary
// Editor token in sanity.io/manage, put it in .env.local, and revoke it when done.
import { createClient } from '@sanity/client';
import fs from 'node:fs';
import path from 'node:path';

const TYPES = ['blog', 'tag', 'author', 'post'];

const env = Object.fromEntries(
  fs.readFileSync('.env.local', 'utf8').split('\n')
    .filter((line) => /^\w+=/.test(line))
    .map((line) => {
      const i = line.indexOf('=');
      return [line.slice(0, i), line.slice(i + 1).trim().replace(/^["']|["']$/g, '')];
    })
);

const client = createClient({
  projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: '2024-07-01',
  useCdn: false,
  perspective: 'raw',
  token: env.SANITY_API_TOKEN,
});

const docsQuery = `*[_type in $types]`;
// Images referenced by these documents and by nothing else.
const assetsQuery = `*[_type in ["sanity.imageAsset", "sanity.fileAsset"]
  && count(*[references(^._id)]) > 0
  && count(*[references(^._id) && !(_type in $types)]) == 0]`;

async function backup() {
  const docs = await client.fetch(docsQuery, { types: TYPES });
  const assets = await client.fetch(assetsQuery, { types: TYPES });
  const dir = path.join('exports', `blog-backup-${new Date().toISOString().slice(0, 10)}`);
  fs.mkdirSync(path.join(dir, 'images'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'documents.json'), JSON.stringify(docs, null, 2));
  fs.writeFileSync(path.join(dir, 'assets.json'), JSON.stringify(assets, null, 2));
  for (const asset of assets) {
    const res = await fetch(asset.url);
    if (!res.ok) throw new Error(`Could not download ${asset.url}: ${res.status}`);
    const file = `${asset._id}.${asset.extension}`;
    fs.writeFileSync(path.join(dir, 'images', file), Buffer.from(await res.arrayBuffer()));
  }
  console.log(`Backed up ${docs.length} documents and ${assets.length} images to ${dir}`);
}

async function remove() {
  const docs = await client.fetch(docsQuery, { types: TYPES });
  const assets = await client.fetch(assetsQuery, { types: TYPES });
  // Documents first (they hold the references), then the images in a second transaction.
  const docTx = client.transaction();
  docs.forEach((doc) => docTx.delete(doc._id));
  await docTx.commit({ visibility: 'sync' });
  const assetTx = client.transaction();
  assets.forEach((asset) => assetTx.delete(asset._id));
  if (assets.length) await assetTx.commit({ visibility: 'sync' });
  console.log(`Deleted ${docs.length} documents and ${assets.length} images`);
}

const command = process.argv[2];
if (command === 'backup') await backup();
else if (command === 'delete') await remove();
else console.log('Usage: node scripts/blog-cleanup.mjs backup|delete');
