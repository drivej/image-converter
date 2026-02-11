const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

// Configuration
const CONFIG = {
  inputDir: './images-in',
  outputDir: './images-out',
  maxWidth: 640,      // Maximum width in pixels
  maxHeight: 640,     // Maximum height in pixels
  quality: 75,         // WebP quality (0-100)
  fit: 'inside',       // Resize to fit within dimensions without distortion
};

// Supported input formats
const SUPPORTED_FORMATS = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.tiff', '.bmp', '.svg'];

/**
 * Create directory if it doesn't exist
 */
function ensureDirectoryExists(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
    console.log(`✓ Created directory: ${dirPath}`);
  }
}

/**
 * Get all image files from a directory
 */
function getImageFiles(dirPath) {
  try {
    const files = fs.readdirSync(dirPath);
    return files.filter(file => {
      const ext = path.extname(file).toLowerCase();
      return SUPPORTED_FORMATS.includes(ext);
    });
  } catch (error) {
    console.error(`Error reading directory ${dirPath}:`, error.message);
    return [];
  }
}

/**
 * Convert a single image to WebP with resizing
 */
async function convertImage(inputPath, outputPath) {
  try {
    const startTime = Date.now();
    const inputFileName = path.basename(inputPath);

    // Get original image metadata
    const metadata = await sharp(inputPath).metadata();

    // Process the image
    await sharp(inputPath)
      .resize({
        width: CONFIG.maxWidth,
        height: CONFIG.maxHeight,
        fit: CONFIG.fit,           // Fit within dimensions without distortion
        withoutEnlargement: true,  // Don't enlarge if image is smaller
      })
      .webp({ quality: CONFIG.quality })
      .toFile(outputPath);

    // Get output metadata and file stats
    const outputMetadata = await sharp(outputPath).metadata();
    const outputStats = fs.statSync(outputPath);
    const inputStats = fs.statSync(inputPath);
    const compressionRatio = ((1 - outputStats.size / inputStats.size) * 100).toFixed(1);
    const processingTime = Date.now() - startTime;

    // Simple progress indicator
    console.log(`✓ Converted: ${inputFileName}`);

    return {
      success: true,
      inputFileName,
      inputWidth: metadata.width,
      inputHeight: metadata.height,
      inputSize: inputStats.size,
      outputWidth: outputMetadata.width,
      outputHeight: outputMetadata.height,
      outputSize: outputStats.size,
      compressionRatio,
      processingTime
    };
  } catch (error) {
    console.error(`✗ Error converting ${path.basename(inputPath)}:`, error.message);
    return { success: false, inputFileName: path.basename(inputPath), error: error.message };
  }
}

/**
 * Main conversion function
 */
async function convertAllImages() {
  console.log('=== Image Batch Converter ===\n');
  console.log('Configuration:');
  console.log(`  Input: ${CONFIG.inputDir}`);
  console.log(`  Output: ${CONFIG.outputDir}`);
  console.log(`  Max dimensions: ${CONFIG.maxWidth}x${CONFIG.maxHeight}`);
  console.log(`  Quality: ${CONFIG.quality}`);
  console.log(`  Fit mode: ${CONFIG.fit} (maintains aspect ratio)\n`);
  
  // Ensure directories exist
  ensureDirectoryExists(CONFIG.inputDir);
  ensureDirectoryExists(CONFIG.outputDir);
  
  // Get all image files
  const imageFiles = getImageFiles(CONFIG.inputDir);
  
  if (imageFiles.length === 0) {
    console.log(`No images found in ${CONFIG.inputDir}`);
    console.log(`Supported formats: ${SUPPORTED_FORMATS.join(', ')}`);
    return;
  }
  
  console.log(`Found ${imageFiles.length} image(s) to convert\n`);
  
  // Convert all images
  const results = [];
  for (const file of imageFiles) {
    const inputPath = path.join(CONFIG.inputDir, file);
    const outputFileName = path.parse(file).name + '.webp';
    const outputPath = path.join(CONFIG.outputDir, outputFileName);

    const result = await convertImage(inputPath, outputPath);
    results.push(result);
  }

  // Summary
  const successful = results.filter(r => r.success).length;
  const failed = results.filter(r => !r.success).length;

  console.log('\n=== Conversion Complete ===');
  console.log(`Total: ${imageFiles.length} | Success: ${successful} | Failed: ${failed}\n`);

  // Display all conversions in a single table
  if (successful > 0) {
    const successfulResults = results.filter(r => r.success);
    const tableData = {};

    successfulResults.forEach(r => {
      tableData[r.inputFileName] = {
        'Input W×H': `${r.inputWidth}×${r.inputHeight}`,
        'Input Size': `${(r.inputSize / 1024).toFixed(1)} KB`,
        'Output W×H': `${r.outputWidth}×${r.outputHeight}`,
        'Output Size': `${(r.outputSize / 1024).toFixed(1)} KB`,
        'Saved': `${r.compressionRatio}%`,
        'Time': `${r.processingTime}ms`
      };
    });

    console.log('=== Conversion Results ===');
    console.table(tableData);

    // Display summary statistics
    const totalInputSize = successfulResults.reduce((sum, r) => sum + r.inputSize, 0);
    const totalOutputSize = successfulResults.reduce((sum, r) => sum + r.outputSize, 0);
    const totalSaved = totalInputSize - totalOutputSize;
    const avgCompression = ((totalSaved / totalInputSize) * 100).toFixed(1);

    console.log('\n=== Summary Statistics ===');
    console.log(`Total input size: ${(totalInputSize / 1024).toFixed(1)} KB`);
    console.log(`Total output size: ${(totalOutputSize / 1024).toFixed(1)} KB`);
    console.log(`Total saved: ${(totalSaved / 1024).toFixed(1)} KB (${avgCompression}% compression)`);
  }

  if (failed > 0) {
    console.log('\n=== Failed Files ===');
    results.filter(r => !r.success).forEach(r => {
      console.log(`  - ${r.inputFileName}: ${r.error}`);
    });
  }
}

// Run the converter
convertAllImages().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});

