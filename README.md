# CertiVerify – Digital Certificate Verification Platform

CertiVerify is a secure digital certificate management and verification platform built with Next.js and Supabase. It allows administrators to issue, manage, and verify certificates through unique certificate IDs and QR codes.

## Features

- **Admin Authentication** – Secure admin login and protected dashboard.
- **Dashboard** – View certificate-related statistics.
- **Certificate Management** – Create, search, update, and manage certificates.
- **QR Code Generation** – Generate QR codes for individual certificates.
- **PDF Download** – Download certificates as PDF files.
- **Instant Verification** – Verify certificate authenticity using a unique certificate ID or QR code.
- **Certificate Status** – Check whether a certificate is valid or revoked.
- **Admin Settings** – Manage admin profile and change password.
- **Database Security** – Supabase authentication and Row Level Security (RLS).

## Tech Stack

- Next.js
- React
- TypeScript
- Tailwind CSS
- Supabase
- Lucide React
- QRCode
- jsPDF

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/ekanshjindal4/certiverify.git
```

### 2. Navigate to the project folder

```bash
cd certiverify
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

Add your own Supabase project values. Never commit `.env.local` to GitHub.

### 5. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Live Demo

[https://certiverifyy.vercel.app/](https://certiverifyy.vercel.app/)

## Author

**Ekansh Jindal**

GitHub: [ekanshjindal4](https://github.com/ekanshjindal4)

---

CertiVerify – Trust what you can verify.