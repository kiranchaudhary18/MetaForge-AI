# MetaForge AI – Professional SEO Meta Tag Generator

MetaForge AI is a premium, production-ready SaaS web application built with a modern design language inspired by Digital Heroes, Vercel, Linear, and Stripe. The project uses Next.js 15, React 19, TypeScript, next-themes, and Tailwind CSS v4 to provide a visually stunning, highly interactive SEO tag workspace with class-based light/dark theme toggles.

---

## 🎨 Design Language & Color Palette

The interface features large typography, expansive whitespace, smooth rounded cards, and elegant drop shadows:
*   **Background (Light Mode)**: `#F6F3ED` (Warm beige)
*   **Background (Dark Mode)**: `#141311` (Warm charcoal black)
*   **Primary Accent**: `#6D8B74` (Sage green) / `#8CA793` (Sage for dark mode contrast)
*   **Text Color**: `#111827` (Charcoal dark) / `#F5F2EC` (Warm cream)
*   **Card Color**: `#FFFFFF` (White) / `#1D1B18` (Dark card)
*   **Typography**: Geist Sans & Geist Mono

---

## 🚀 Key Features

*   **Sticky Glassmorphic Navbar**: Scroll links to Features, Generators, Tools, and FAQ anchors.
*   **SEO Diagnostic Health Score**: Real-time analyzer (0-100%) tracking page title constraints (40-60 characters), meta description constraints (110-160 characters), URLs correctness, keywords, and Open Graph attributes. High scores trigger confetti particle bursts!
*   **Live Preview Mockups**: Interactive rendering views representing how your data displays inside:
    *   *Google Search Engine Results Pages (SERP)*
    *   *Facebook Feed Post* (including custom OG images)
    *   *Twitter Feed Card* (Summary and Large Image cards)
*   **Custom Syntax Highlight Code Panel**: Line-numbered syntax highlight views formatting HTML tags, attributes, string values, JSON structures, and robots.txt directives.
*   **Copy & Download Actions**: Download output files directly (`.html` for tags, `.txt` for robots, `.xml` for sitemap, `.json` for schema) or copy to the clipboard in one click.
*   **Structured Tools Grid**: A cards grid enabling pre-fill commands and jumping between generators.
*   **Interactive Accordion FAQ**: Accordion component resolving essential questions about SEO crawlers and XML sitemaps.

---

## 🛠️ Technology Stack & Dependencies

```json
"dependencies": {
  "canvas-confetti": "^1.9.4",
  "clsx": "^2.1.1",
  "lucide-react": "^1.21.0",
  "next": "15.5.19",
  "next-themes": "^0.4.6",
  "react": "19.1.0",
  "react-dom": "19.1.0",
  "tailwind-merge": "^3.6.0"
}
```

---

## 📂 Project Directory Structure

```text
MetaForge AI/
├── public/                 # Static asset public files
├── src/
│   ├── app/
│   │   ├── favicon.ico     # Web browser tab icon
│   │   ├── globals.css     # Tailwind v4 imports, scrollbar settings, theme variables
│   │   ├── layout.tsx      # RootLayout configuring theme provider & fonts
│   │   └── page.tsx        # Entry Home page importing core component
│   ├── components/
│   │   ├── metaforge-app.tsx # Core Client component (Form, Previews, Code rendering, FAQ)
│   │   └── theme-provider.tsx # Client Theme Provider (next-themes wrapper)
│   └── lib/
│       └── utils.ts        # Styling utility helper (clsx/tailwind-merge wrapper)
├── package.json            # Scripts and packages manifest
├── tsconfig.json           # TypeScript configuration
└── README.md               # User guide documentation
```

---

## 💻 Installation & Local Development

### 1. Prerequisites
Ensure you have [Node.js](https://nodejs.org/) installed (Node 18.x or 20.x+ recommended) and `npm`.

### 2. Install Project Dependencies
In the root directory, run:
```bash
npm install
```

### 3. Launch Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your web browser.

### 4. Build Production Bundle
To compile and test static builds, run:
```bash
npm run build
```

---

## 🌐 Deployment to Vercel

This project compiles static components out of the box and is ready for Vercel deployment:

1. Push files to a repository on GitHub, GitLab, or Bitbucket.
2. Sign in to your [Vercel Dashboard](https://vercel.com).
3. Import the project using `metaforge-ai` repo settings.
4. Keep the framework preset as **Next.js**.
5. Click **Deploy**. Vercel will automatically build the site and deploy it onto the edge network.

---

## 👤 Credits

*   **Author**: Kiran Dekaliya
*   **Email**: [kiran.chaudhary.cg@gmail.com](mailto:kiran.chaudhary.cg@gmail.com)
*   **Project Sponsor**: Built for Digital Heroes ([https://digitalheroesco.com](https://digitalheroesco.com))
