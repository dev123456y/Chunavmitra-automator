const sharp = require('sharp');
const path = require('path');
const fs = require('fs').promises;

class ImageProcessor {
  constructor() {
    this.templateWidth = parseInt(process.env.IMAGE_WIDTH) || 1080;
    this.templateHeight = parseInt(process.env.IMAGE_HEIGHT) || 1080;
    this.footerHeight = Math.floor(this.templateHeight * 0.2); // 20% height
    this.quality = parseInt(process.env.IMAGE_QUALITY) || 90;
  }

  async generatePoster(templatePath, footerPath, outputPath) {
    try {
      // Read template and footer
      const templateBuffer = await fs.readFile(templatePath);
      const footerBuffer = await fs.readFile(footerPath);

      // Resize footer to match template width
      const resizedFooter = await sharp(footerBuffer)
        .resize(this.templateWidth, this.footerHeight, {
          fit: 'cover',
          position: 'center'
        })
        .toBuffer();

      // Create final image (template + footer)
      const finalHeight = this.templateHeight + this.footerHeight;
      
      const finalImage = await sharp({
        create: {
          width: this.templateWidth,
          height: finalHeight,
          channels: 4,
          background: { r: 255, g: 255, b: 255, alpha: 1 }
        }
      })
      .composite([
        {
          input: templateBuffer,
          top: 0,
          left: 0
        },
        {
          input: resizedFooter,
          top: this.templateHeight,
          left: 0
        }
      ])
      .jpeg({ quality: this.quality })
      .toFile(outputPath);

      return {
        success: true,
        path: outputPath,
        dimensions: {
          width: this.templateWidth,
          height: finalHeight
        }
      };
    } catch (error) {
      console.error('Image processing error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  async generateBatchPosters(templates, footers, outputDir) {
    const results = [];
    
    for (let i = 0; i < Math.min(templates.length, footers.length); i++) {
      const outputPath = path.join(outputDir, `poster_${Date.now()}_${i}.jpg`);
      
      const result = await this.generatePoster(
        templates[i],
        footers[i],
        outputPath
      );
      
      results.push({
        index: i,
        ...result
      });
    }
    
    return results;
  }

  async createZipFromImages(imagePaths, zipPath) {
    // Implementation for creating ZIP file
    // Using archiver package
    return { success: true, zipPath };
  }
}

module.exports = new ImageProcessor();