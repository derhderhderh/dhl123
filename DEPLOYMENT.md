# DHL Flight Operations Deployment Guide

## System Overview

The DHL Flight Operations system consists of three components:

1. Discord Bot Backend (Python + Flask)
2. Web Dashboard (Next.js)
3. Firebase Firestore Database

## Prerequisites

- Python 3.9+
- Node.js 18+
- Firebase account with Firestore enabled
- Discord Developer account
- Ngrok account (for local development)
- AWS account (for production deployment - optional)

## Environment Variables

### Required Environment Variables

**Discord Bot Backend (.env file):**

\`\`\`
DISCORD_BOT_TOKEN=your_discord_bot_token
DISCORD_CLIENT_ID=your_discord_client_id
DISCORD_CLIENT_SECRET=your_discord_client_secret
DISCORD_PUBLIC_KEY=your_discord_public_key
DISCORD_GUILD_ID=your_discord_server_id
DISCORD_ADMIN_ROLE_ID=your_admin_role_id
FIREBASE_PROJECT_ID=your_firebase_project_id
FIREBASE_CLIENT_EMAIL=your_firebase_client_email
FIREBASE_PRIVATE_KEY=your_firebase_private_key
\`\`\`

**Web Dashboard (Add to Vercel dashboard or .env.local for local dev):**

\`\`\`
DISCORD_CLIENT_ID=your_discord_client_id
DISCORD_CLIENT_SECRET=your_discord_client_secret
DISCORD_GUILD_ID=your_discord_server_id
DISCORD_ADMIN_ROLE_ID=your_admin_role_id
OAUTH_REDIRECT_URI=https://your-domain.com/api/auth/callback
BACKEND_URL=your_ngrok_or_backend_url
SESSION_SECRET=random_session_secret
\`\`\`

Note: Environment variables do NOT need the `NEXT_PUBLIC_` prefix since they are only used server-side in API routes.

### Getting Discord IDs

**Guild ID:**
1. Enable Developer Mode in Discord (Settings > Advanced > Developer Mode)
2. Right-click on your server name
3. Click "Copy ID"

**Role ID:**
1. Go to Server Settings > Roles
2. Right-click on the admin role
3. Click "Copy ID"
4. Use this ID for `DISCORD_ADMIN_ROLE_ID`

## Local Development Setup

### 1. Install Dependencies

\`\`\`bash
pip install discord.py firebase-admin flask flask-cors python-dotenv
npm install
\`\`\`

### 2. Set Up Firebase

1. Go to Firebase Console (https://console.firebase.google.com)
2. Create a new project
3. Enable Firestore Database (not Realtime Database):
   - Go to Build > Firestore Database
   - Click "Create database"
   - Select production mode or test mode
   - Choose a location
4. Set up security rules (for development, you can start with test mode):
   \`\`\`
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /{document=**} {
         allow read, write: if true;
       }
     }
   }
   \`\`\`
5. Generate service account credentials:
   - Go to Project Settings > Service Accounts
   - Click "Generate new private key"
   - Save the JSON file securely
6. Copy credentials to environment variables:
   - `FIREBASE_PROJECT_ID`: from the JSON file
   - `FIREBASE_CLIENT_EMAIL`: from the JSON file
   - `FIREBASE_PRIVATE_KEY`: from the JSON file (keep the \n characters)

### 3. Set Up Discord Bot

1. Go to Discord Developer Portal
2. Create New Application
3. Go to Bot section, create bot, copy token
4. Go to OAuth2 section, add redirect URI
5. Enable required intents (message content, guilds)
6. Copy credentials to environment variables

### 4. Run Backend with Ngrok

Terminal 1 - Start Discord Bot:
\`\`\`bash
python scripts/discord_bot.py
\`\`\`

Terminal 2 - Start Ngrok:
\`\`\`bash
ngrok http 5000
\`\`\`

Copy the Ngrok HTTPS URL to `BACKEND_URL`

### 5. Run Frontend

\`\`\`bash
npm run dev
\`\`\`

Visit http://localhost:3000

## Production Deployment

### Deploy Frontend to Vercel

1. Push code to GitHub
2. Connect repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

\`\`\`bash
vercel --prod
\`\`\`

### Deploy Frontend to AWS S3 + CloudFront

1. Build the application:

\`\`\`bash
npm run build
\`\`\`

2. Create S3 bucket:

\`\`\`bash
aws s3 mb s3://dhl-flight-operations
\`\`\`

3. Configure bucket for static website hosting:

\`\`\`bash
aws s3 website s3://dhl-flight-operations --index-document index.html --error-document 404.html
\`\`\`

4. Upload build files:

\`\`\`bash
aws s3 sync out/ s3://dhl-flight-operations --acl public-read
\`\`\`

5. Create CloudFront distribution:

\`\`\`bash
aws cloudfront create-distribution --origin-domain-name dhl-flight-operations.s3.amazonaws.com --default-root-object index.html
\`\`\`

6. Update DNS records to point to CloudFront domain

7. Invalidate cache after updates:

\`\`\`bash
aws cloudfront create-invalidation --distribution-id YOUR_DIST_ID --paths "/*"
\`\`\`

### Deploy Backend

For production, replace Ngrok with a permanent hosting solution:

#### Option 1: Deploy to Railway

1. Create Railway account
2. Create new project
3. Deploy from GitHub
4. Add environment variables
5. Copy Railway URL to frontend environment variables

#### Option 2: Deploy to Google Cloud Run

1. Create `Dockerfile`:

\`\`\`dockerfile
FROM python:3.9-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install -r requirements.txt

COPY scripts/discord_bot.py .

CMD ["python", "discord_bot.py"]
\`\`\`

2. Build and deploy:

\`\`\`bash
gcloud builds submit --tag gcr.io/PROJECT_ID/dhl-bot
gcloud run deploy dhl-bot --image gcr.io/PROJECT_ID/dhl-bot --platform managed
\`\`\`

## Firebase Collections Schema

The system uses Firestore (NoSQL database) with the following collections:

### Users Collection

\`\`\`
users/
  {discordId}/
    discordId: string
    username: string
    loyaltyPoints: number
    packagesSubmitted: number
    packagesDelivered: number
    registeredAt: timestamp
\`\`\`

### Packages Collection

\`\`\`
packages/
  {packageId}/
    id: string
    userId: string
    destination: string
    status: "pending" | "in-transit" | "delivered"
    flightNumber?: string
    submittedAt: timestamp
    deliveredAt?: timestamp
\`\`\`

### Flights Collection

\`\`\`
flights/
  {flightId}/
    id: string
    flightNumber: string
    destination: string
    status: "scheduled" | "in-flight" | "completed"
    packagesAssigned: number
    departureTime: timestamp
\`\`\`

### Sessions Collection

\`\`\`
sessions/
  {sessionToken}/
    userId: string
    createdAt: timestamp
\`\`\`

## Discord Commands

Available slash commands:

- `/register` - Register with DHL system
- `/submit_package [destination]` - Submit package
- `/assign_flight [package_id] [flight_number]` - Admin only
- `/complete_flight [flight_number]` - Admin only
- `/check_points` - Check loyalty points
- `/track_package [package_id]` - Track package status

## Troubleshooting

### Bot not responding
- Check bot token is correct
- Verify intents are enabled in Discord Developer Portal
- Ensure bot has proper permissions in server

### Frontend can't connect to backend
- Verify Ngrok URL is correct in environment variables
- Check CORS settings in Flask
- Ensure backend is running

### Discord OAuth not working
- Verify redirect URI matches in both Discord and environment variables
- Check client ID and secret are correct
- Ensure OAuth scopes include "identify" and "email"

### Firebase errors
- Verify service account credentials are correct
- Ensure Firestore (not Realtime Database) is enabled
- Check Firestore security rules allow read/write operations
- Ensure Firebase project ID matches in environment variables
- Verify private key includes proper line breaks (\n)

## Security Notes

- Never commit `.env` files
- Use environment variables for all secrets
- Enable Firebase security rules
- Use HTTPS in production
- Implement rate limiting for API endpoints
- Validate all user input
- Use secure session tokens
