# Self-Hosting Guide

This guide will help you deploy Direct Studio Screen Recorder on your own infrastructure.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Required Services](#required-services)
- [Environment Setup](#environment-setup)
- [Deployment Options](#deployment-options)
- [Post-Deployment Configuration](#post-deployment-configuration)
- [Troubleshooting](#troubleshooting)

## Prerequisites

### System Requirements

- **Node.js**: 18.x or higher
- **npm**: 9.x or higher
- **Memory**: Minimum 2GB RAM (4GB+ recommended)
- **Storage**: 10GB+ for application and temporary video files

### Technical Skills

- Basic understanding of environment variables
- Familiarity with command line interface
- Basic knowledge of cloud services (AWS, Supabase)

## Required Services

Direct Studio Screen Recorder requires several third-party services. Here's what you'll need to set up:

### 1. Supabase (Authentication & Database)

**Cost**: Free tier available (50,000 monthly active users)

1. Create account at [supabase.com](https://supabase.com)
2. Create a new project
3. Note your:
   - Project URL (`NEXT_PUBLIC_SUPABASE_URL`)
   - Anon/Public key (`NEXT_PUBLIC_SUPABASE_ANON_KEY`)
   - Service role key (`SUPABASE_SECRET_KEY`)

### 2. AWS S3 (Video Storage)

**Cost**: Pay-as-you-go (~$0.023/GB/month)

1. Create AWS account
2. Create two S3 buckets:
   - Private bucket for user recordings
   - Public bucket for processed videos
3. Create IAM user with S3 access
4. Configure CORS on buckets (see below)
5. Note your credentials:
   - Region (`CREDAWS_REGION`)
   - Access Key (`CREDAWS_ACCESS_KEY_ID`)
   - Secret Key (`CREDAWS_SECRET_ACCESS_KEY`)
   - Bucket names

**S3 CORS Configuration**:
```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "PUT", "POST", "DELETE", "HEAD"],
    "AllowedOrigins": ["http://localhost:3000", "https://yourdomain.com"],
    "ExposeHeaders": ["ETag"]
  }
]
```

### 3. Upstash Redis (Caching)

**Cost**: Free tier available (10,000 commands/day)

1. Create account at [upstash.com](https://upstash.com)
2. Create Redis database
3. Note your credentials:
   - REST URL (`UPSTASH_REDIS_REST_URL`)
   - REST Token (`UPSTASH_REDIS_REST_TOKEN`)

### 4. Optional AI Services

#### Deepgram (Transcription)
**Cost**: Free tier $200 credit, then $0.0125/minute

1. Sign up at [deepgram.com](https://deepgram.com)
2. Get API key (`DEEPGRAM_API_KEY`)

#### OpenAI (AI Features)
**Cost**: Pay-as-you-go

1. Sign up at [openai.com](https://openai.com)
2. Get API key (`OPENAI_API_KEY`)

#### Google Cloud (Translation & Text-to-Speech)
**Cost**: Free tier available

1. Create project at [cloud.google.com](https://cloud.google.com)
2. Enable Translation API and Text-to-Speech API
3. Create service account and download JSON credentials
4. Copy the entire JSON content as a single-line string
5. Set as environment variable: `GOOGLE_CLOUD_CREDENTIALS_JSON='{"type":"service_account",...}'`

**Important**: Never commit the credentials file to git. Store it as an environment variable.

### 5. Optional Payment Integration

#### Razorpay (Indian Payments)
**Cost**: 2% transaction fee

1. Sign up at [razorpay.com](https://razorpay.com)
2. Get keys:
   - Key ID (`RAZORPAY_KEY_ID`)
   - Key Secret (`RAZORPAY_KEY_SECRET`)
   - Webhook Secret (`RAZORPAY_WEBHOOK_SECRET`)

#### PayPal (International Payments)
**Cost**: ~2.9% + $0.30 per transaction

1. Create business account at [paypal.com](https://paypal.com)
2. Get credentials:
   - Client ID (`PAYPAL_CLIENT_ID`)
   - Client Secret (`PAYPAL_CLIENT_SECRET`)

### 6. Optional Services

- **IPInfo** (Geolocation): Free tier 50k requests/month - [ipinfo.io](https://ipinfo.io)
- **PostHog** (Analytics): Free tier available - [posthog.com](https://posthog.com)

## Environment Setup

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd timora
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` and fill in your credentials (see [.env.example](.env.example) for all variables).

**Minimum required variables**:
```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SECRET_KEY=your_supabase_service_key

# AWS S3
CREDAWS_REGION=us-east-1
CREDAWS_ACCESS_KEY_ID=your_aws_access_key
CREDAWS_SECRET_ACCESS_KEY=your_aws_secret_key
CREDAWS_BUCKET_NAME=your-private-bucket
CREDAWS_PUBLIC_BUCKET_NAME=your-public-bucket

# Redis
UPSTASH_REDIS_REST_URL=your_redis_url
UPSTASH_REDIS_REST_TOKEN=your_redis_token

# Application
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NODE_ENV=production
```

### 4. Set Up Database

Run Supabase migrations:

```bash
# If you have Supabase CLI installed
supabase db push

# Or manually run the SQL files in /supabase/migrations
```

### 5. Build the Application

```bash
npm run build
```

### 6. Test Locally

```bash
npm run start
```

Visit `http://localhost:3000` to verify everything works.

## Deployment Options

### Option 1: AWS Amplify (Recommended)

**Pros**: Easy setup, auto-scaling, CI/CD included
**Cost**: Pay-as-you-go

1. Push code to GitHub
2. Connect repository in AWS Amplify Console
3. Configure build settings (use provided `amplify.yml`)
4. Add environment variables in Amplify Console
5. Deploy!

### Option 2: Vercel

**Pros**: Easiest deployment, excellent Next.js support
**Cost**: Free tier available

```bash
npm install -g vercel
vercel login
vercel
```

Add environment variables in Vercel dashboard.

**Note**: Vercel has function execution time limits (10s hobby, 60s pro) which may affect video processing.

### Option 3: Docker

**Pros**: Portable, runs anywhere
**Cost**: Depends on hosting provider

Create `Dockerfile`:
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

Build and run:
```bash
docker build -t timora-recorder .
docker run -p 3000:3000 --env-file .env timora-recorder
```

### Option 4: VPS (DigitalOcean, Linode, etc.)

**Pros**: Full control, predictable costs
**Cost**: $5-20/month

```bash
# On your server
git clone <your-repository-url>
cd timora
npm install
npm run build

# Use PM2 for process management
npm install -g pm2
pm2 start npm --name "timora" -- start
pm2 save
pm2 startup
```

Set up Nginx reverse proxy:
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## Post-Deployment Configuration

### 1. Configure CORS

Update S3 bucket CORS to include your domain.

### 2. Set Up SSL

Use Let's Encrypt for free SSL:
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

### 3. Configure Supabase Auth

In Supabase Dashboard → Authentication → URL Configuration:
- Site URL: `https://yourdomain.com`
- Redirect URLs: `https://yourdomain.com/auth/callback`

### 4. Set Up Webhooks (Optional)

For payment processing, configure webhooks:
- **Razorpay**: `https://yourdomain.com/api/payments/razor/webhook`
- **PayPal**: `https://yourdomain.com/api/payments/paypal/webhook`

### 5. Configure Analytics (Optional)

If using PostHog, update:
```env
NEXT_PUBLIC_POSTHOG_KEY=your_key
NEXT_PUBLIC_POSTHOG_HOST=https://app.posthog.com
```

## Monitoring and Maintenance

### Logs

Check application logs:
```bash
# PM2
pm2 logs timora

# Docker
docker logs <container_id>

# Amplify
View in AWS Amplify Console
```

### Database Backups

Set up automated Supabase backups in project settings.

### S3 Lifecycle Policies

Configure S3 lifecycle rules to automatically delete old temporary files:
1. Go to S3 bucket → Management → Lifecycle rules
2. Create rule to delete objects after 30 days with prefix `temp/`

### Updates

```bash
git pull origin main
npm install
npm run build
pm2 restart timora  # or your deployment method
```

## Troubleshooting

### Video Upload Fails

1. Check S3 CORS configuration
2. Verify AWS credentials have proper permissions
3. Check S3 bucket policy allows uploads

### Authentication Issues

1. Verify Supabase URL and keys
2. Check redirect URLs in Supabase dashboard
3. Ensure cookies are enabled in browser

### Transcription Not Working

1. Verify Deepgram API key is valid
2. Check API quota limits
3. Ensure audio format is supported

### Build Errors

```bash
# Clear cache and reinstall
rm -rf .next node_modules
npm install
npm run build
```

### Performance Issues

1. Increase server resources (RAM/CPU)
2. Enable Redis caching
3. Configure CDN for static assets
4. Use AWS MediaConvert for heavy processing instead of browser FFmpeg

## Cost Estimation

**Minimal setup** (personal use, ~100 recordings/month):
- Supabase: Free
- AWS S3: ~$1-5
- Upstash Redis: Free
- Hosting (VPS): $5-10
- **Total**: ~$6-15/month

**Production setup** (100 users, 1000 recordings/month):
- Supabase: Free - $25
- AWS S3: ~$20-50
- Upstash Redis: Free - $10
- Deepgram: ~$50-100
- Hosting: $20-50
- **Total**: ~$90-235/month

## Getting Help

- **Documentation**: GitHub Wiki (see repository)
- **Issues**: GitHub Issues (see repository)
- **Community**: GitHub Discussions (see repository)
- **Email**: support@directstudio.io
- **Website**: [directstudio.io](https://directstudio.io)

## Security Best Practices

1. Never commit `.env` file to git
2. Use strong, unique keys for all services
3. Rotate API keys regularly
4. Enable MFA on all service accounts
5. Use least-privilege IAM policies
6. Keep dependencies updated: `npm audit fix`
7. Set up HTTPS/SSL
8. Configure Content Security Policy headers

---

**Need commercial support or enterprise hosting?** Contact support@directstudio.io

**Panchbhai Technologies LLP** • [directstudio.io](https://directstudio.io)
