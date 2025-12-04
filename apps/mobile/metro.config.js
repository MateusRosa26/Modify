const path = require('path');
const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require('nativewind/metro');

// Obter configuração padrão do Expo
let config = getDefaultConfig(__dirname);

// Remove SVG das extensões de asset e adiciona às source extensions
config.resolver.assetExts = config.resolver.assetExts.filter((ext) => ext !== "svg");
config.resolver.sourceExts.push("svg");

// Garantir que o Metro resolva corretamente os módulos dentro de apps/mobile
config.resolver.nodeModulesPaths = [
  path.resolve(__dirname, 'node_modules'),
  path.resolve(__dirname, '../../node_modules'),
];

// Aplicar NativeWind primeiro
config = withNativeWind(config, { input: './global.css' });

// Depois configurar o transformer SVG - isso deve preservar as modificações do NativeWind
// O transformer do Expo já está sendo usado pelo NativeWind, então apenas adicionamos o SVG transformer
config.transformer.babelTransformerPath = require.resolve("react-native-svg-transformer/expo/index.js");

module.exports = config;