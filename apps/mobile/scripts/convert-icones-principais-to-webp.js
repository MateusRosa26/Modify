/**
 * Script para converter todos os SVGs da pasta "Icones Principais" para WebP e deletar os originais
 * 
 * Uso: node scripts/convert-icones-principais-to-webp.js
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

const targetDir = path.join(__dirname, '../assets/Icons/Icones Principais');
const size = 256; // Tamanho maior para ícones principais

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
    return { success: false, error: error.message };
  }
}

async function main() {
  console.log('🔄 Convertendo SVGs da pasta "Icones Principais" para WebP...\n');

  // Verificar se a pasta existe
  if (!fs.existsSync(targetDir)) {
    console.error(`❌ Pasta não encontrada: ${targetDir}`);
    process.exit(1);
  }

  // Encontrar todos os arquivos SVG na pasta
  const files = fs.readdirSync(targetDir);
  const svgFiles = files.filter(file => file.toLowerCase().endsWith('.svg'));

  if (svgFiles.length === 0) {
    console.log('❌ Nenhum arquivo SVG encontrado na pasta "Icones Principais"!');
    return;
  }

  console.log(`📁 Encontrados ${svgFiles.length} arquivos SVG:\n`);

  let successCount = 0;
  let failCount = 0;
  let totalSize = 0;
  const filesToDelete = [];

  for (const svgFile of svgFiles) {
    const svgPath = path.join(targetDir, svgFile);
    const baseName = path.basename(svgFile, '.svg');
    const outputPath = path.join(targetDir, `${baseName}.webp`);
    
    console.log(`  📄 ${svgFile}`);
    
    const result = await convertSvgToWebP(svgPath, outputPath);
    
    if (result.success) {
      console.log(`    ✅ ${baseName}.webp (${size}x${size}, ${result.size}KB)`);
      successCount++;
      totalSize += parseFloat(result.size);
      filesToDelete.push(svgPath);
    } else {
      console.log(`    ❌ Falha ao criar ${baseName}.webp: ${result.error}`);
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
        const fileName = path.basename(svgPath);
        console.log(`  ✅ Deletado: ${fileName}`);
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

