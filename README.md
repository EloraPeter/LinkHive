# README.md

# LinkHive - Short Links & Bio Pages Platform

LinkHive is a modern, scalable platform for creating short links and beautiful bio pages. Built for students, creators, and businesses in Africa with a focus on speed, simplicity, and low data usage.

## 🚀 Features

### Phase 1 (Current)

- ✅ Short link generator with custom slugs
- ✅ Bio page builder with multiple links
- ✅ Click tracking and basic analytics
- ✅ QR code generation for links and bio pages
- ✅ Mobile-first, responsive design
- ✅ Dark mode support
- ✅ No authentication required

### Coming Soon (Phase 2)

- User authentication and dashboards
- Advanced analytics (location, device type)
- Link expiration
- Custom themes for bio pages
- Social media icons

## 🛠️ Tech Stack

- **Frontend**: Next.js 14 (App Router), Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL with Prisma ORM
- **QR Code**: qrcode package
- **Analytics**: Custom tracking with Prisma

## 📦 Installation

### Prerequisites

- Node.js 18+
- PostgreSQL database (local or cloud)

### Setup

1. Clone the repository:

```bash
git clone https://github.com/yourusername/linkhive.git
cd linkhive

2. Install dependencies:

bash
npm install
Set up environment variables:

bash
cp .env.example .env
# Edit .env with your database URL
Set up the database:

bash
npx prisma migrate dev --name init
npx prisma generate
Run the development server:

bash
npm run dev
Open http://localhost:3000

🚢 Deployment to Vercel
Push your code to GitHub

Connect your repository to Vercel

Add environment variables in Vercel dashboard:

DATABASE_URL (use a production PostgreSQL database like Neon, Supabase, or AWS RDS)

Deploy! Vercel will automatically detect Next.js and deploy your app

Database for Production
For production, use a cloud PostgreSQL provider:

Neon (recommended for free tier)

Supabase

Railway

AWS RDS

📁 Project Structure
text
linkhive/
├── app/
│   ├── api/
│   │   ├── bio/
│   │   │   ├── click/
│   │   │   └── create/
│   │   └── shorten/
│   ├── bio/
│   │   └── create/
│   ├── l/
│   │   └── [slug]/
│   ├── u/
│   │   └── [username]/
│   ├── analytics/
│   │   └── [slug]/
│   ├── create/
│   ├── layout.tsx
│   └── page.tsx
├── components/
├── lib/
├── prisma/
└── public/
🎨 API Routes
POST /api/shorten - Create short link

POST /api/bio/create - Create bio page

POST /api/bio/click - Track bio link clicks

GET /l/[slug] - Redirect to original URL

GET /u/[username] - View bio page

GET /analytics/[slug] - View link analytics

🔒 Environment Variables
Variable	Description
DATABASE_URL	PostgreSQL connection string
📊 Database Schema
links - Store short links

bio_pages - Store bio page information

bio_links - Store links within bio pages

analytics - Track link clicks and device info

🚀 Performance Optimizations
Server-side rendering for bio pages and redirects

Efficient database queries with Prisma

Optimized bundle size with dynamic imports

Mobile-first CSS with Tailwind

Minimal JavaScript for core functionality

🤝 Contributing
Contributions are welcome! Please feel free to submit a Pull Request.

📄 License
MIT License - feel free to use this for personal or commercial projects.

🌍 Support
For support, email support@linkhive.com or open an issue on GitHub.

Built with ❤️ for the African creator economy

text

## Next Steps

To get your app running:

1. Create a new PostgreSQL database (local or cloud)
2. Copy `.env.example` to `.env` and add your `DATABASE_URL`
3. Run `npx prisma migrate dev --name init` to set up the database
4. Run `npm run dev` to start the development server

The app is now fully functional with:
- Short link creation with custom slugs
- Bio page builder with multiple links
- QR code generation for both
- Click tracking and analytics
- Beautiful, responsive UI with dark mode
- Mobile-first design optimized for African markets

The code is production-ready and can be deployed to Vercel by connecting your GitHub repository and adding the `DATABASE_URL` environment variable.
```
