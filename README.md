# Direct Studio Screen Recorder

[![License](https://img.shields.io/badge/license-FSL--1.1-blue.svg)](LICENSE)
[![GitHub Stars](https://img.shields.io/github/stars/panchbhai1969/directstudio?style=social)](https://github.com/panchbhai1969/directstudio/stargazers)
[![GitHub Forks](https://img.shields.io/github/forks/panchbhai1969/directstudio?style=social)](https://github.com/panchbhai1969/directstudio/network/members)
[![GitHub Issues](https://img.shields.io/github/issues/panchbhai1969/directstudio)](https://github.com/panchbhai1969/directstudio/issues)
[![Website](https://img.shields.io/badge/website-directstudio.io-blue)](https://directstudio.io)
[![Built with Next.js](https://img.shields.io/badge/built%20with-Next.js%2015-000000?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

> **Open Source & Self-Hostable** • Built with transparency and trust in mind

An **open source**, browser-based screen recording and video editing platform. Self-hostable for maximum control, or use our managed cloud service. Built with Next.js 15 for modern teams who value transparency and security.

**By Panchbhai Technologies LLP**

## 🎯 Features

- **Browser-Based Recording**: Record your screen directly in Chrome without installing desktop software
- **Video Editor**: Full-featured video editor with timeline, trimming, and effects
- **AI-Powered Tools**:
  - Automatic transcription (Deepgram)
  - Multi-language translation
  - AI-generated captions and audio
  - Smart image annotation
- **Professional Output**: Export to MP4, HLS, with subtitle burning
- **Cloud Storage**: Integrated AWS S3 storage with accelerated uploads
- **Authentication**: Secure Supabase-based authentication
- **Payment Integration**: Razorpay for subscription management

## 🔓 Why Open Source?

**Transparency • Security • No Vendor Lock-In**

Unlike proprietary screen recorders, Direct Studio is fully transparent:
- 🔍 **Auditable Code**: Security teams can review every line
- 🏠 **Self-Hostable**: Deploy on your infrastructure anytime
- 🔒 **No Lock-In**: Own your data, control your destiny
- 🤝 **Trustworthy**: See exactly what we build

**Perfect for enterprises that value transparency and control.**

[🚀 Try Hosted Version](https://directstudio.io) • [📖 Self-Host Guide](SELF_HOSTING.md) • [⭐ Star on GitHub](https://github.com/panchbhai1969/directstudio)

## 📋 Table of Contents

- [Getting Started](#getting-started)
- [Self-Hosting](#self-hosting)
- [License](#license)
- [Architecture](#architecture)
- [Contributing](#contributing)
- [Support](#support)

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Chrome browser (for recording features)

### Quick Start

```bash
# Clone the repository
git clone https://github.com/panchbhai1969/directstudio.git
cd directstudio

# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Configure your environment variables (see .env.example for details)
# Then start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

## 🏠 Self-Hosting

Direct Studio Screen Recorder can be **self-hosted for free** under the Functional Source License. This means:

✅ **You CAN**:
- Host it for your personal use
- Deploy it within your company/organization
- Modify and customize the code
- Use all features without restrictions

❌ **You CANNOT**:
- Offer it as a hosted SaaS to compete with our service
- Sell it as a commercial product
- Provide it as a managed service to third parties

For detailed self-hosting instructions, see [SELF_HOSTING.md](SELF_HOSTING.md).

### Hosted SaaS Option

Don't want to manage infrastructure? Use our hosted version at **[directstudio.io](https://directstudio.io)** with:
- Automatic updates and maintenance
- Managed infrastructure and scaling
- Priority support
- Additional enterprise features

## 📄 License

**Functional Source License 1.1 (FSL-1.1)**

Direct Studio is **source-available** software that balances openness with business sustainability:

✅ **You CAN:**
- Use for personal, internal, or commercial purposes
- Self-host on your own infrastructure
- Audit the source code for security
- Modify for your own use

❌ **You CANNOT:**
- Offer as a competing hosted service
- Sell as a commercial product to others

**TL;DR**: Free to use and self-host, but you cannot compete with our SaaS offering.

See [LICENSE](LICENSE) for full details • Commercial licensing: **support@directstudio.io**

## 🏗️ Architecture

### Tech Stack

- **Framework**: Next.js 15 (App Router)
- **UI**: React 19, Tailwind CSS, Radix UI, Framer Motion
- **Authentication**: Supabase Auth
- **Database**: Supabase (PostgreSQL)
- **Storage**: AWS S3
- **Video Processing**: FFmpeg.wasm, AWS MediaConvert
- **AI Services**: Deepgram, OpenAI, Google Cloud
- **Payments**: Razorpay
- **Caching**: Upstash Redis

### Project Structure

```
/app              # Next.js App Router
  /api            # API endpoints
  /(pages)        # Application pages
/components       # React components
  /ui             # Reusable UI components
/lib              # Utilities and configurations
  /supabase       # Supabase client
  /effects        # Video effects (WebGL)
/hooks            # Custom React hooks
/public           # Static assets
```

### Key Features

**Video Recording & Processing**
- Browser screen recording with MediaRecorder API
- Video concatenation and merging
- Subtitle burning and HLS conversion
- Real-time timeline editing

**AI Features**
- Speech-to-text transcription
- Multi-language translation
- Automated caption generation
- Audio synthesis

**Storage & Distribution**
- S3 accelerated uploads
- Pre-signed URLs for security
- CDN distribution
- Efficient blob storage

## 🤝 Contributing

We welcome contributions! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

### Development Setup

```bash
# Install dependencies
npm install

# Run development server with hot reload
npm run dev

# Run linting
npm run lint

# Build for production
npm run build

# Test production build
npm run start
```

### Code of Conduct

Please read our [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) before contributing.

## 📚 Documentation

- [Self-Hosting Guide](SELF_HOSTING.md) - Complete setup instructions
- [Environment Variables](.env.example) - Configuration reference
- [API Documentation](docs/API.md) - API endpoints (coming soon)
- [Contributing Guidelines](CONTRIBUTING.md) - How to contribute

## 🐛 Support

- **Issues**: GitHub Issues (see repository)
- **Discussions**: GitHub Discussions (see repository)
- **Email**: support@directstudio.io
- **Website**: [directstudio.io](https://directstudio.io)

## 🔒 Security

For security vulnerabilities, please email support@directstudio.io instead of using the issue tracker.

## ⚠️ Important Notes

- **Browser Compatibility**: Requires Chrome/Chromium for optimal recording features
- **Mobile Support**: Currently optimized for desktop/tablet screens
- **Resource Usage**: Video processing is CPU-intensive, ensure adequate resources

## 🙏 Acknowledgments

Built with amazing open source tools:
- [Next.js](https://nextjs.org/)
- [Supabase](https://supabase.com/)
- [FFmpeg.wasm](https://ffmpegwasm.netlify.app/)
- [Radix UI](https://www.radix-ui.com/)
- And many more!

---

**Made with ❤️ by Panchbhai Technologies LLP**

Self-host for free • [Use our hosted version](https://directstudio.io)
