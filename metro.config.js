// Learn more https://docs.expo.dev/guides/customizing-metro
const path = require('node:path');

const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// The website (web/) is a separate Next.js project with its own node_modules; keep Metro out of it.
const webDir = path.join(__dirname, 'web');
config.resolver.blockList = [
  ...[].concat(config.resolver.blockList ?? []),
  new RegExp(`^${webDir.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\/.*`),
];

module.exports = config;
