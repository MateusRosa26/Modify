const { getDefaultConfig } = require("expo/metro-config");
// const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

// Adiciona extensões de arquivo para melhor resolução
config.resolver.sourceExts = [
  ...config.resolver.sourceExts,
  'jsx',
  'js', 
  'ts',
  'tsx',
  'json'
];

// Temporariamente desabilitado para resolver problema de build
// module.exports = withNativeWind(config, { input: './global.css' });
module.exports = config;