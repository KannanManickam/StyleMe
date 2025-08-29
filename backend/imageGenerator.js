import sharp from 'sharp';

// Create style variations by adding text overlays and filters
export async function createStyleVariation(originalBuffer, style, index) {
  try {
    // Create different variations using image processing
    const variations = [
      { brightness: 1.1, contrast: 1.1, saturation: 1.2 }, // Brighter
      { brightness: 0.9, contrast: 1.2, saturation: 0.8 }, // Darker/Moody
      { brightness: 1.0, contrast: 0.9, saturation: 1.3 }, // Vibrant
      { brightness: 1.05, contrast: 1.15, saturation: 1.1 }, // Warm
      { brightness: 0.95, contrast: 1.1, saturation: 0.9 }, // Cool
      { brightness: 1.0, contrast: 1.0, saturation: 1.0 } // Original
    ];

    const variation = variations[index % variations.length];
    
    // Apply image processing
    let processedImage = sharp(originalBuffer)
      .resize(512, 512, { fit: 'cover' })
      .modulate({
        brightness: variation.brightness,
        saturation: variation.saturation
      });

    // Add a subtle border color based on style
    const borderColors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD'];
    const borderColor = borderColors[index % borderColors.length];
    
    processedImage = processedImage.extend({
      top: 5,
      bottom: 5,
      left: 5,
      right: 5,
      background: borderColor
    });

    const buffer = await processedImage.jpeg({ quality: 90 }).toBuffer();
    return buffer.toString('base64');
    
  } catch (error) {
    console.error('Error creating style variation:', error);
    throw error;
  }
}