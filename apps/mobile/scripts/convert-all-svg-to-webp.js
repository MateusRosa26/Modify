/**
 * Script para converter todos os SVGs para WebP e deletar os originais
 * 
 * Uso: node scripts/convert-all-svg-to-webp.js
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

const iconsDir = path.join(__dirname, '../assets/Icons');
const size = 48;

async function convertSvgToWebP(svgPath, outputPath) {
  try {
    await sharp(svgPath)
      .resize(size, size, {
        fit: 'contain',
        background: { r: 0, g: 0, b: 0, alpha: 0 } // Transparente
      })
      .webp({ 
        quality: 90,
        effort: 6
      })
      .toFile(outputPath);
    
    const stats = fs.statSync(outputPath);
    const fileSizeKB = (stats.size / 1024).toFixed(2);
    
    return { success: true, size: fileSizeKB };
  } catch (error) {
    console.error(`Erro ao converter ${svgPath}:`, error.message);
    return { success: false, size: 0 };
  }
}

function findSvgFiles(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      findSvgFiles(filePath, fileList);
    } else if (file.endsWith('.svg') && !file.includes('README')) {
      fileList.push(filePath);
    }
  });
  
  return fileList;
}

async function main() {
  console.log('🔄 Convertendo todos os SVGs para WebP...\n');

  // Encontrar todos os arquivos SVG
  const svgFiles = findSvgFiles(iconsDir);

  if (svgFiles.length === 0) {
    console.log('❌ Nenhum arquivo SVG encontrado!');
    return;
  }

  console.log(`📁 Encontrados ${svgFiles.length} arquivos SVG:\n`);

  let successCount = 0;
  let failCount = 0;
  let totalSize = 0;
  const filesToDelete = [];

  for (const svgPath of svgFiles) {
    const dir = path.dirname(svgPath);
    const baseName = path.basename(svgPath, '.svg');
    const outputPath = path.join(dir, `${baseName}.webp`);
    
    const relativePath = path.relative(iconsDir, svgPath);
    console.log(`  📄 ${relativePath}`);
    
    const result = await convertSvgToWebP(svgPath, outputPath);
    
    if (result.success) {
      console.log(`    ✅ ${baseName}.webp (${size}x${size}, ${result.size}KB)`);
      successCount++;
      totalSize += parseFloat(result.size);
      filesToDelete.push(svgPath);
    } else {
      console.log(`    ❌ Falha ao criar ${baseName}.webp`);
      failCount++;
    }
    
    console.log('');
  }

  // Deletar arquivos SVG convertidos com sucesso
  if (filesToDelete.length > 0) {
    console.log('🗑️  Deletando arquivos SVG convertidos...\n');
    filesToDelete.forEach(svgPath => {
      try {
        fs.unlinkSync(svgPath);
        const relativePath = path.relative(iconsDir, svgPath);
        console.log(`  ✅ Deletado: ${relativePath}`);
      } catch (error) {
        console.error(`  ❌ Erro ao deletar ${svgPath}:`, error.message);
      }
    });
    console.log('');
  }

  console.log('\n✨ Conversão concluída!');
  console.log(`   ✅ Sucesso: ${successCount} arquivos`);
  console.log(`   📦 Tamanho total: ${totalSize.toFixed(2)}KB`);
  if (failCount > 0) {
    console.log(`   ❌ Falhas: ${failCount} arquivos`);
  }
  console.log(`   🗑️  Deletados: ${filesToDelete.length} arquivos SVG`);
}

main().catch(console.error);

