# Image Batch Converter

A Node.js tool to batch convert images to WebP format with automatic resizing and compression.

## Features

- **Batch Processing**: Convert all images in a folder at once
- **Smart Resizing**: Resize images to fit within specified dimensions while maintaining aspect ratio
- **WebP Compression**: Convert to modern WebP format with configurable quality
- **No Distortion**: Images are resized using 'fit: inside' mode to preserve aspect ratio
- **Multiple Formats**: Supports JPG, PNG, GIF, WebP, TIFF, BMP, and SVG input formats
- **Detailed Output**: Shows original size, output size, compression ratio, and processing time

## Installation

Dependencies are already installed. If you need to reinstall:

```bash
npm install
```

## Usage

1. Place your images in the `images-in` folder
2. Run the converter:

```bash
npm run convert
```

Or directly:

```bash
node convert.js
```

3. Find your converted images in the `images-out` folder

## Configuration

Edit the `CONFIG` object in `convert.js` to customize settings:

```javascript
const CONFIG = {
  inputDir: './images-in',
  outputDir: './images-out',
  maxWidth: 1920,      // Maximum width in pixels
  maxHeight: 1080,     // Maximum height in pixels
  quality: 80,         // WebP quality (0-100)
  fit: 'inside',       // Resize to fit within dimensions without distortion
};
```

### Resize Options

- **fit: 'inside'** (default): Resize to fit within dimensions, maintaining aspect ratio
- Images smaller than max dimensions won't be enlarged
- Aspect ratio is always preserved - no distortion

## Example Output

```
=== Image Batch Converter ===

Configuration:
  Input: ./images-in
  Output: ./images-out
  Max dimensions: 1920x1080
  Quality: 80
  Fit mode: inside (maintains aspect ratio)

Found 3 image(s) to convert

✓ photo1.jpg
  Original: 4000x3000 (2500.5 KB)
  Output: photo1.webp (450.2 KB)
  Compression: 82.0% | Time: 1250ms

✓ photo2.png
  Original: 1200x800 (1800.0 KB)
  Output: photo2.webp (320.5 KB)
  Compression: 82.2% | Time: 450ms

=== Conversion Complete ===
Total: 3 | Success: 3 | Failed: 0
```

## Supported Input Formats

- JPEG (.jpg, .jpeg)
- PNG (.png)
- GIF (.gif)
- WebP (.webp)
- TIFF (.tiff)
- BMP (.bmp)
- SVG (.svg)

## Output Format

All images are converted to WebP format with the `.webp` extension.

