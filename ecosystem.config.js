module.exports = {
  apps: [
    {
      name: 'library-api',
      cwd: '/srv/library/current/backend',
      script: 'dist/src/main.js',
      env: { NODE_ENV: 'production', PORT: 3001 },
    },
    {
      name: 'library-web',
      cwd: '/srv/library/current/frontend',
      script: 'node_modules/next/dist/bin/next',
      args: 'start -p 3000',
      env: { NODE_ENV: 'production', API_URL: 'http://localhost:3001' },
    },
  ],
};