const { execFileSync } = require('child_process');

// Runs at build time (from next.config.js). Serverless functions have no git checkout,
// so calling git at request time only produced errors and empty <lastmod> values.
const getLastModifiedDate = (filePath) => {
  try {
    const lastModifiedDate = execFileSync('git', ['log', '-1', '--format=%cI', '--', filePath], {
      stdio: ['ignore', 'pipe', 'ignore'],
    }).toString().trim();
    return lastModifiedDate || null;
  } catch (error) {
    return null;
  }
};

module.exports = getLastModifiedDate;
