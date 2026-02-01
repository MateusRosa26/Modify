const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

// Garante que .webp seja reconhecido como asset
config.resolver.assetExts = [...(config.resolver.assetExts || []), 'webp'];

// Adiciona extensões de arquivo para melhor resolução
config.resolver.sourceExts = [
  ...config.resolver.sourceExts,
  'jsx',
  'js', 
  'ts',
  'tsx',
  'json'
];

// Habilita o NativeWind para processar o CSS
module.exports = withNativeWind(config, { input: './global.css' });