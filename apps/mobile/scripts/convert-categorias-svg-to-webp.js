/**
 * Script para converter SVGs de categorias para WebP
 * 
 * Uso: node scripts/convert-categorias-svg-to-webp.js
 * 
 * WebP é ~30% menor que PNG com mesma qualidade
 * Geramos apenas @2x que funciona bem em todas as telas
 */

const fs = require('fs');
const path = require('path');

// Verificar se sharp está instalado
let sharp;
try {
  sharp = require('sharp');
} catch (e) {
  console.error('❌ Erro: sharp não está instalado.');
  console.log('\n📦 Instale com: npm install --save-dev sharp');
  process.exit(1);
}

const inputDir = path.join(__dirname, '../assets/Icons/Categorias');
const outputDir = inputDir;

// Apenas @2x (48px) - funciona bem em todas as telas
// React Native escala automaticamente se necessário
const size = 48;

async function convertSvgToWebP(svgPath, outputPath) {
  try {
    await sharp(svgPath)
      .resize(size, size, {
        fit: 'contain',
        background: { r: 0, g: 0, b: 0, alpha: 0 } // Transparente
      })
      .webp({ 
        quality: 90, // Alta qualidade, mas ainda menor que PNG
        effort: 6    // Compressão otimizada
      })
      .toFile(outputPath);
    
    // Obter tamanho do arquivo
    const stats = fs.statSync(outputPath);
    const fileSizeKB = (stats.size / 1024).toFixed(2);
    
    return { success: true, size: fileSizeKB };
  } catch (error) {
    console.error(`Erro ao converter ${svgPath}:`, error.message);
    return { success: false, size: 0 };
  }
}

async function main() {
  console.log('🔄 Convertendo SVGs de Categorias para WebP (otimizado)...\n');

  // Ler todos os arquivos SVG
  const files = fs.readdirSync(inputDir)
    .filter(file => file.endsWith('.svg') && !file.includes('README'));

  if (files.length === 0) {
    console.log('❌ Nenhum arquivo SVG encontrado!');
    return;
  }

  console.log(`📁 Encontrados ${files.length} arquivos SVG:\n`);

  let successCount = 0;
  let failCount = 0;
  let totalSize = 0;

  // Limpar PNGs antigos se existirem
  const oldPngs = fs.readdirSync(inputDir)
    .filter(file => file.endsWith('.png'));
  
  if (oldPngs.length > 0) {
    console.log('🧹 Removendo PNGs antigos...\n');
    oldPngs.forEach(file => {
      fs.unlinkSync(path.join(inputDir, file));
    });
  }

  for (const file of files) {
    const svgPath = path.join(inputDir, file);
    const baseName = path.basename(file, '.svg');
    const outputPath = path.join(outputDir, `${baseName}.webp`);
    
    console.log(`  📄 ${file}`);
    
    const result = await convertSvgToWebP(svgPath, outputPath);
    
    if (result.success) {
      console.log(`    ✅ ${baseName}.webp (${size}x${size}, ${result.size}KB)`);
      successCount++;
      totalSize += parseFloat(result.size);
    } else {
      console.log(`    ❌ Falha ao criar ${baseName}.webp`);
      failCount++;
    }
    
    console.log('');
  }

  console.log('\n✨ Conversão concluída!');
  console.log(`   ✅ Sucesso: ${successCount} arquivos`);
  console.log(`   📦 Tamanho total: ${totalSize.toFixed(2)}KB`);
  if (failCount > 0) {
    console.log(`   ❌ Falhas: ${failCount} arquivos`);
  }
  
  console.log('\n💡 Vantagens do WebP:');
  console.log('   • ~30% menor que PNG');
  console.log('   • Mesma qualidade visual');
  console.log('   • Suporte nativo no React Native');
  console.log('   • Apenas 1 arquivo por ícone (React Native escala automaticamente)');
}

main().catch(console.error);

