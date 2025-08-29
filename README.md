# 🎨 Virtual Salon

AI-powered virtual hair salon using Google Gemini 2.5 Flash for generating different hairstyles.

## Features

- 📸 Photo upload with preview
- 👨👩 Gender-based style selection
- 🎨 6 different hairstyles per gender
- 🖼️ Collage output display
- ⚡ Real-time generation

## Tech Stack

- **Frontend**: React + Vite
- **Backend**: Node.js + Express
- **AI**: Google Gemini 2.5 Flash Image Generation
- **Image Processing**: Sharp + Multer

## Setup Instructions

### 1. Install Dependencies

```bash
# Install root dependencies
npm run install:all
```

### 2. Environment Setup

```bash
# Copy environment template
cp backend/.env.example backend/.env

# Add your Gemini API key to backend/.env
GEMINI_API_KEY=your_actual_api_key_here
PORT=3001
```

### 3. Get Gemini API Key

1. Visit [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Create a new API key
3. Add it to your `.env` file

### 4. Run the Application

```bash
# Start both frontend and backend
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3001

## Hair Styles

### Male Styles
- Short buzz cut with fade
- Modern pompadour with slicked back sides
- Long flowing hair with beard
- Classic crew cut
- Messy textured quiff
- Bald with full beard

### Female Styles
- Long wavy beach hair
- Short pixie cut
- Shoulder-length bob with bangs
- Curly afro hairstyle
- Straight long hair with layers
- Elegant updo bun

## API Endpoints

- `POST /api/generate-styles` - Generate hair styles
- `GET /api/health` - Health check

## Usage

1. Select your gender (Male/Female)
2. Upload a clear photo of yourself
3. Click "Generate Hair Styles"
4. View your new looks in a 6-style collage

## Notes

- Image files up to 10MB supported
- Images are automatically resized to 512x512px
- Requires active internet connection for AI generation
- Processing time: ~30-60 seconds per style

## Troubleshooting

- Ensure Gemini API key is valid and has image generation access
- Check that both frontend and backend servers are running
- Verify image file format is supported (JPG, PNG, etc.)