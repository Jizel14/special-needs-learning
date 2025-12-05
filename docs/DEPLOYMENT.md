# Deployment Guide

## Prerequisites

- MongoDB Atlas account
- Vercel account (for frontend)
- Railway account (for backend and AI service)
- API keys:
  - Grok API key
  - Eleven Labs API key
  - Hugging Face API key (optional, for free tier)

## Step 1: MongoDB Atlas Setup

1. Create a MongoDB Atlas account at https://www.mongodb.com/cloud/atlas
2. Create a new cluster
3. Create a database user
4. Whitelist your IP addresses (or use 0.0.0.0/0 for development)
5. Get your connection string: `mongodb+srv://username:password@cluster.mongodb.net/database`

## Step 2: Backend Deployment (Railway)

1. Go to https://railway.app
2. Create a new project
3. Add a new service from GitHub (connect your repository)
4. Select the `backend` directory
5. Add environment variables:
   ```
   PORT=5000
   MONGODB_URI=your-mongodb-connection-string
   JWT_SECRET=your-secret-key
   FRONTEND_URL=https://your-frontend.vercel.app
   GROK_API_KEY=your-grok-api-key
   ELEVEN_LABS_KEY=your-eleven-labs-key
   AI_SERVICE_URL=https://your-ai-service.railway.app
   ```
6. Railway will automatically detect Node.js and deploy
7. Note the deployment URL (e.g., `https://your-backend.railway.app`)

## Step 3: AI Service Deployment (Railway)

1. In the same Railway project, add another service
2. Select the `ai-service` directory
3. Railway should detect Python
4. Add environment variables:
   ```
   HF_API_KEY=your-huggingface-api-key (optional)
   ```
5. Set the start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
6. Note the deployment URL

## Step 4: Frontend Deployment (Vercel)

1. Go to https://vercel.com
2. Import your GitHub repository
3. Set the root directory to `frontend`
4. Add environment variables:
   ```
   NEXT_PUBLIC_API_URL=https://your-backend.railway.app/api
   NEXT_PUBLIC_GROK_API_KEY=your-grok-api-key
   NEXT_PUBLIC_ELEVEN_LABS_KEY=your-eleven-labs-key
   NEXT_PUBLIC_HF_API_KEY=your-huggingface-api-key
   ```
5. Deploy

## Step 5: Update Backend Environment

Update the backend's `FRONTEND_URL` and `AI_SERVICE_URL` with the actual deployed URLs.

## Step 6: Verify Deployment

1. Check that all services are running
2. Test the frontend URL
3. Verify API connectivity
4. Test authentication flow
5. Test exam creation and AI analysis

## Troubleshooting

### Backend Issues
- Check MongoDB connection string
- Verify JWT_SECRET is set
- Check CORS settings match frontend URL

### AI Service Issues
- Verify Python dependencies are installed
- Check Hugging Face API key if using
- Verify the service is accessible from backend

### Frontend Issues
- Verify all NEXT_PUBLIC_* environment variables are set
- Check API URL is correct
- Verify CORS is configured on backend

## Local Development

For local development, use the `.env.example` files as templates:

1. Copy `.env.example` to `.env` in each directory
2. Fill in your API keys and connection strings
3. Run services locally:
   - Frontend: `cd frontend && npm run dev`
   - Backend: `cd backend && npm run dev`
   - AI Service: `cd ai-service && python main.py`

