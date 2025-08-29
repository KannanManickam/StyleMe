import { GoogleGenerativeAI } from '@google/generative-ai';
import cors from 'cors';
import { createStyleVariation } from './imageGenerator.js';
import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
import sharp from 'sharp';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Middleware
app.use(cors());
app.use(express.json());

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Gender-based prompts
const PROMPTS = {
  male: "Change his hair and beard style. Create a collage with EXACTLY 6 different hairstyles arranged in a 3x2 grid. Show exactly 6 variations, no more, no less. Keep everything else identical: same face, facial features, skin tone, clothing, background, lighting, and photo quality.",
  female: "Change her hairstyle. Create a collage with EXACTLY 6 different hairstyles arranged in a 3x2 grid. Show exactly 6 variations, no more, no less. Keep everything else identical: same face, facial features, skin tone, clothing, background, lighting, and photo quality."
};

// Convert buffer to base64
function bufferToBase64(buffer) {
  return buffer.toString('base64');
}

// Progress tracking
const progressMap = new Map();

// Progress endpoint
app.get('/api/progress/:sessionId', (req, res) => {
  const progress = progressMap.get(req.params.sessionId) || { current: 0, total: 6, status: 'waiting', results: [] };
  res.json(progress);
});

// Generate hair style variations
app.post('/api/generate-styles', upload.single('photo'), async (req, res) => {
  const sessionId = Date.now().toString();
  
  try {
    console.log('🚀 Starting hair style generation...');
    
    if (!req.file) {
      console.log('❌ No photo uploaded');
      return res.status(400).json({ error: 'No photo uploaded' });
    }

    const { gender } = req.body;
    console.log(`👤 Gender selected: ${gender}`);
    
    if (!gender || !PROMPTS[gender]) {
      console.log('❌ Invalid gender selection');
      return res.status(400).json({ error: 'Invalid gender selection' });
    }

    // Initialize progress
    progressMap.set(sessionId, { current: 0, total: 1, status: 'processing', currentStyle: 'Generating collage...', results: [] });

    // Process image
    console.log('🖼️ Processing uploaded image...');
    const processedImage = await sharp(req.file.buffer)
      .resize(512, 512, { fit: 'cover' })
      .jpeg({ quality: 90 })
      .toBuffer();

    const base64Image = bufferToBase64(processedImage);
    const prompt = PROMPTS[gender];
    
    console.log(`🎨 Generating hairstyle collage for ${gender}...`);
    console.log(`📝 Prompt: ${prompt}`);

    // Get the model for image generation
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-image-preview" });

    try {
      // Generate collage with single API call
      const result = await model.generateContent({
        contents: [{
          role: "user",
          parts: [
            { text: prompt },
            {
              inlineData: {
                data: base64Image,
                mimeType: "image/jpeg"
              }
            }
          ]
        }]
      });

      // Extract image parts
      const candidate = result.response.candidates[0];
      const imageParts = candidate.content.parts.filter(part => part.inlineData) || [];
      
      if (imageParts.length > 0) {
        const imageData = imageParts[0].inlineData;
        
        const collageResult = {
          imageUrl: `data:${imageData.mimeType};base64,${imageData.data}`,
          success: true
        };
        
        console.log(`✅ Generated hairstyle collage`);
        
        // Complete progress
        progressMap.set(sessionId, { 
          current: 1, 
          total: 1, 
          status: 'completed', 
          currentStyle: 'Collage generated!',
          collageResult: collageResult,
          originalImage: `data:image/jpeg;base64,${base64Image}`
        });
      } else {
        console.log(`❌ No collage generated`);
        throw new Error('No image in response');
      }
      
    } catch (error) {
      console.error(`❌ Error generating collage:`, error.message);
      progressMap.set(sessionId, { 
        current: 0, 
        total: 1, 
        status: 'error', 
        currentStyle: 'Error occurred', 
        error: error.message 
      });
      throw error;
    }
    
    console.log('🎉 Collage generated successfully!');

    res.json({
      success: true,
      sessionId: sessionId,
      message: 'Generation started'
    });

    // Clean up progress after 5 minutes
    setTimeout(() => {
      progressMap.delete(sessionId);
    }, 5 * 60 * 1000);

  } catch (error) {
    console.error('💥 Error processing request:', error);
    progressMap.set(sessionId, { 
      current: 0, 
      total: 3, 
      status: 'error', 
      currentStyle: 'Error occurred', 
      error: error.message 
    });
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Virtual Salon API is running' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});