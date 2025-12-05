/**
 * Script unificado para converter SVGs para WebP e deletar os originais
 * 
 * Uso:
 *   node scripts/convert-svg-to-webp.js                    # Converte todos os SVGs da pasta Icons (recursivo)
 *   node scripts/convert-svg-to-webp.js --dir Dashboard    # Converte SVGs de uma pasta específica
 *   node scripts/convert-svg-to-webp.js --dir "Icones Principais" --size 256
 *   node scripts/convert-svg-to-webp.js --size 128         # Tamanho customizado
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

// Parse argumentos da linha de comando
function parseArgs() {
  const args = process.argv.slice(2);
  const config = {
    dir: null,
    size: 256,
    recursive: false,
  };

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--dir' && args[i + 1]) {
      config.dir = args[i + 1];
      i++;
    } else if (args[i] === '--size' && args[i + 1]) {
      config.size = parseInt(args[i + 1], 10);
      i++;
    } else if (args[i] === '--recursive' || args[i] === '-r') {
      config.recursive = true;
    }
  }

  return config;
}

async function convertSvgToWebP(svgPath, outputPath, size) {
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

function findSvgFiles(dir, recursive = false, fileList = []) {
  const files = fs.readdirSync(dir);
  
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory() && recursive) {
      findSvgFiles(filePath, recursive, fileList);
    } else if (file.toLowerCase().endsWith('.svg') && !file.includes('README')) {
      fileList.push(filePath);
    }
  });
  
  return fileList;
}

async function main() {
  const config = parseArgs();
  const iconsDir = path.join(__dirname, '../assets/Icons');
  
  // Determinar diretório de destino
  let targetDir;
  let isRecursive = config.recursive;
  let folderName;

  if (config.dir) {
    targetDir = path.join(iconsDir, config.dir);
    folderName = config.dir;
    isRecursive = false; // Se especificou uma pasta, não busca recursivo
  } else {
    targetDir = iconsDir;
    folderName = 'todos os ícones';
    isRecursive = true; // Se não especificou, busca recursivo em toda a pasta Icons
  }

  // Verificar se a pasta existe
  if (!fs.existsSync(targetDir)) {
    console.error(`❌ Pasta não encontrada: ${targetDir}`);
    process.exit(1);
  }

  console.log(`🔄 Convertendo SVGs da pasta "${folderName}" para WebP...`);
  console.log(`   📁 Diretório: ${path.relative(process.cwd(), targetDir)}`);
  console.log(`   📐 Tamanho: ${config.size}x${config.size}px`);
  console.log(`   🔍 Recursivo: ${isRecursive ? 'Sim' : 'Não'}\n`);

  // Encontrar arquivos SVG
  const svgFiles = findSvgFiles(targetDir, isRecursive);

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
    
    const result = await convertSvgToWebP(svgPath, outputPath, config.size);
    
    if (result.success) {
      console.log(`    ✅ ${baseName}.webp (${config.size}x${config.size}, ${result.size}KB)`);
      successCount++;
      totalSize += parseFloat(result.size);
      filesToDelete.push(svgPath);
    } else {
      console.log(`    ❌ Falha ao criar ${baseName}.webp: ${result.error || 'Erro desconhecido'}`);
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








