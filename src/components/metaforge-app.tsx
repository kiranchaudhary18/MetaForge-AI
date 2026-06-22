"use client";

import React, { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import confetti from "canvas-confetti";
import {
  Sun,
  Moon,
  Copy,
  Check,
  Download,
  Search,
  Globe,
  RefreshCw,
  AlertCircle,
  ExternalLink,
  FileText,
  Code,
  Sparkles,
  Share2,
  CheckCircle2,
  Info,
  ChevronRight,
  Heart,
  HelpCircle,
  Wrench,
  Grid,
  Menu,
  X
} from "lucide-react";
import { cn } from "@/lib/utils";

// --- Types ---
interface SEOData {
  websiteName: string;
  websiteUrl: string;
  pageTitle: string;
  metaDescription: string;
  keywords: string;
  author: string;
  canonicalUrl: string;
  robotsIndex: "index" | "noindex";
  robotsFollow: "follow" | "nofollow";
  ogImageUrl: string;
  twitterCard: "summary_large_image" | "summary";
  orgName: string;
}

interface Toast {
  id: string;
  message: string;
  type: "success" | "error" | "info";
}

// --- Custom Inline SVGs for Brands ---
const TwitterIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const FacebookIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor">
    <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c4.56-.93 8-4.96 8-9.75z" />
  </svg>
);

const GithubIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
  </svg>
);

const LinkedinIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect x="2" y="9" width="4" height="12" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

// --- Syntax Highlighters (Line-by-line) ---
function highlightHtml(line: string): string {
  if (!line) return "";
  let escaped = line
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  
  if (escaped.includes("&lt;!--") && escaped.includes("--&gt;")) {
    return escaped.replace(/(&lt;!--.*?--&gt;)/g, '<span class="text-zinc-500/90 dark:text-zinc-500 font-normal italic">$1</span>');
  }

  escaped = escaped.replace(/(\s)([a-zA-Z0-9:-]+)(=)("[^"]*")/g, (match, space, name, eq, val) => {
    return `${space}<span class="text-emerald-600 dark:text-emerald-400 font-medium">${name}</span>${eq}<span class="text-orange-600 dark:text-orange-300">${val}</span>`;
  });

  escaped = escaped.replace(/(&lt;\/?[a-zA-Z0-9:-]+)/g, '<span class="text-sky-600 dark:text-sky-400 font-semibold">$1</span>');
  escaped = escaped.replace(/(\/?&gt;)/g, '<span class="text-sky-600 dark:text-sky-400 font-semibold">$1</span>');

  return escaped;
}

function highlightJson(line: string): string {
  if (!line) return "";
  let escaped = line
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  escaped = escaped.replace(/(".*?")(\s*:\s*)("[^"]*")/g, (match, key, colon, val) => {
    return `<span class="text-sky-600 dark:text-sky-400">${key}</span>${colon}<span class="text-orange-600 dark:text-orange-300">${val}</span>`;
  });

  escaped = escaped.replace(/(".*?")(\s*:\s*)([\{\[\b])/g, (match, key, colon, bracket) => {
    return `<span class="text-sky-600 dark:text-sky-400">${key}</span>${colon}<span class="text-emerald-600 dark:text-emerald-500 font-medium">${bracket}</span>`;
  });

  escaped = escaped.replace(/([\{\}\[\]])/g, '<span class="text-emerald-600 dark:text-emerald-500 font-medium">$1</span>');
  
  return escaped;
}

function highlightRobots(line: string): string {
  if (!line) return "";
  const escaped = line
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  if (escaped.trim().startsWith("#")) {
    return `<span class="text-zinc-500 italic">${escaped}</span>`;
  }

  const colonIndex = escaped.indexOf(":");
  if (colonIndex > -1) {
    const key = escaped.substring(0, colonIndex);
    const value = escaped.substring(colonIndex);
    return `<span class="text-emerald-600 dark:text-emerald-400 font-semibold">${key}</span><span class="text-zinc-700 dark:text-zinc-300">${value}</span>`;
  }

  return escaped;
}

function CodeViewer({ code, language }: { code: string; language: "html" | "json" | "text" }) {
  const lines = code.trim().split("\n");
  
  const getHighlightedLine = (line: string) => {
    if (language === "html") return highlightHtml(line);
    if (language === "json") return highlightJson(line);
    return highlightRobots(line);
  };

  return (
    <div className="font-mono text-[11px] sm:text-xs overflow-x-auto w-full max-h-[380px] bg-stone-50 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-300 p-4 rounded-xl border border-border shadow-inner custom-scrollbar">
      <table className="w-full border-collapse">
        <tbody>
          {lines.map((line, idx) => (
            <tr key={idx} className="hover:bg-zinc-900/5 dark:hover:bg-zinc-900/50 leading-relaxed">
              <td className="text-zinc-400 dark:text-zinc-600 select-none text-right pr-4 w-8 font-mono border-r border-border dark:border-zinc-800/80">
                {idx + 1}
              </td>
              <td className="pl-4 whitespace-pre font-mono">
                <span dangerouslySetInnerHTML={{ __html: getHighlightedLine(line) || "&nbsp;" }} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// --- Main App Component ---
export default function MetaForgeApp() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  const [formData, setFormData] = useState<SEOData>({
    websiteName: "Digital Heroes",
    websiteUrl: "https://digitalheroesco.com",
    pageTitle: "Digital Heroes – Enterprise AI Solutions & Product Engineering",
    metaDescription: "We craft production-grade web applications, custom AI integrations, and high-performance digital solutions for companies worldwide.",
    keywords: "web development, AI integration, SaaS, Next.js, product engineering, software development",
    author: "Kiran Dekaliya",
    canonicalUrl: "https://digitalheroesco.com",
    robotsIndex: "index",
    robotsFollow: "follow",
    ogImageUrl: "https://digitalheroesco.com/og-image.jpg",
    twitterCard: "summary_large_image",
    orgName: "Digital Heroes",
  });

  const [activeTab, setActiveTab] = useState<"seo" | "og" | "twitter" | "robots" | "sitemap" | "jsonld">("seo");
  const [activePreview, setActivePreview] = useState<"google" | "facebook" | "twitter">("google");
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [isForging, setIsForging] = useState(false);
  const [copiedStates, setCopiedStates] = useState<{ [key: string]: boolean }>({});
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const todayDate = new Date().toISOString().split("T")[0];

  // Avoid Next.js hydration flash
  useEffect(() => {
    setMounted(true);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    addToast(`Theme toggled to ${nextTheme} mode`, "info");
  };

  const addToast = (message: string, type: Toast["type"] = "success") => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const isValidUrl = (url: string) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  // SEO Diagnostic Score Calculation
  const calculateScore = () => {
    let score = 0;
    if (formData.pageTitle) {
      const len = formData.pageTitle.length;
      if (len >= 40 && len <= 60) score += 20;
      else if (len > 0) score += 10;
    }
    if (formData.metaDescription) {
      const len = formData.metaDescription.length;
      if (len >= 110 && len <= 160) score += 20;
      else if (len > 0) score += 10;
    }
    if (formData.websiteUrl && isValidUrl(formData.websiteUrl)) score += 15;
    if (formData.canonicalUrl && isValidUrl(formData.canonicalUrl)) score += 15;
    if (formData.keywords) {
      const list = formData.keywords.split(",").map(k => k.trim()).filter(k => k.length > 0);
      if (list.length >= 3) score += 10;
      else if (list.length > 0) score += 5;
    }
    if (formData.ogImageUrl && isValidUrl(formData.ogImageUrl)) score += 10;
    if (formData.orgName) score += 10;
    return score;
  };

  // --- Real Code Output Generators ---
  const generateBasicSEO = () => {
    const cleanTitle = formData.pageTitle || "Title Placeholder";
    const cleanDesc = formData.metaDescription || "Description Placeholder";
    const cleanKeywords = formData.keywords || "keywords, seo, tags";
    const cleanAuthor = formData.author || "Author Name";
    const cleanCanonical = formData.canonicalUrl || formData.websiteUrl || "https://example.com";
    
    return `<!-- Basic SEO Meta Tags -->
<title>${cleanTitle}</title>
<meta name="title" content="${cleanTitle}" />
<meta name="description" content="${cleanDesc}" />
<meta name="keywords" content="${cleanKeywords}" />
<meta name="author" content="${cleanAuthor}" />
<link rel="canonical" href="${cleanCanonical}" />

<!-- Robots Meta Tags -->
<meta name="robots" content="${formData.robotsIndex}, ${formData.robotsFollow}" />`;
  };

  const generateOpenGraph = () => {
    const cleanUrl = formData.websiteUrl || "https://example.com";
    const cleanTitle = formData.pageTitle || "Title Placeholder";
    const cleanDesc = formData.metaDescription || "Description Placeholder";
    const cleanImg = formData.ogImageUrl || "https://example.com/og-image.jpg";
    const cleanSite = formData.websiteName || "Site Name";

    return `<!-- Open Graph / Facebook Meta Tags -->
<meta property="og:type" content="website" />
<meta property="og:url" content="${cleanUrl}" />
<meta property="og:title" content="${cleanTitle}" />
<meta property="og:description" content="${cleanDesc}" />
<meta property="og:image" content="${cleanImg}" />
<meta property="og:site_name" content="${cleanSite}" />`;
  };

  const generateTwitter = () => {
    const cleanUrl = formData.websiteUrl || "https://example.com";
    const cleanTitle = formData.pageTitle || "Title Placeholder";
    const cleanDesc = formData.metaDescription || "Description Placeholder";
    const cleanImg = formData.ogImageUrl || "https://example.com/og-image.jpg";
    const cleanCard = formData.twitterCard || "summary_large_image";

    return `<!-- Twitter Card Meta Tags -->
<meta name="twitter:card" content="${cleanCard}" />
<meta name="twitter:url" content="${cleanUrl}" />
<meta name="twitter:title" content="${cleanTitle}" />
<meta name="twitter:description" content="${cleanDesc}" />
<meta name="twitter:image" content="${cleanImg}" />`;
  };

  const generateRobotsTxt = () => {
    const cleanUrl = formData.websiteUrl || "https://example.com";
    const cleanBase = cleanUrl.endsWith("/") ? cleanUrl : cleanUrl + "/";
    const disallowRule = formData.robotsIndex === "noindex" ? "Disallow: /" : "Allow: /";

    return `# robots.txt generated by MetaForge AI
User-agent: *
${disallowRule}

# Host configuration
Host: ${cleanUrl}

# Sitemap reference
Sitemap: ${cleanBase}sitemap.xml`;
  };

  const generateSitemapXml = () => {
    const cleanCanonical = formData.canonicalUrl || formData.websiteUrl || "https://example.com";

    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <!-- Generated by MetaForge AI -->
  <url>
    <loc>${cleanCanonical}</loc>
    <lastmod>${todayDate}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>`;
  };

  const generateJsonLd = () => {
    const cleanUrl = formData.websiteUrl || "https://example.com";
    const cleanName = formData.websiteName || "Site Name";
    const cleanOrg = formData.orgName || formData.websiteName || "Organization Name";
    const cleanImg = formData.ogImageUrl || "https://example.com/logo.png";

    const schemaObj = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebSite",
          "@id": `${cleanUrl}/#website`,
          "url": cleanUrl,
          "name": cleanName,
          "publisher": {
            "@id": `${cleanUrl}/#organization`
          }
        },
        {
          "@type": "Organization",
          "@id": `${cleanUrl}/#organization`,
          "name": cleanOrg,
          "url": cleanUrl,
          "logo": {
            "@type": "ImageObject",
            "url": cleanImg
          }
        }
      ]
    };

    return `<script type="application/ld+json">
${JSON.stringify(schemaObj, null, 2)}
</script>`;
  };

  const getActiveCode = () => {
    switch (activeTab) {
      case "seo": return generateBasicSEO();
      case "og": return generateOpenGraph();
      case "twitter": return generateTwitter();
      case "robots": return generateRobotsTxt();
      case "sitemap": return generateSitemapXml();
      case "jsonld": return generateJsonLd();
    }
  };

  const getActiveLanguage = () => {
    if (activeTab === "robots") return "text";
    if (activeTab === "jsonld") return "json";
    return "html";
  };

  const handleCopy = async () => {
    const code = getActiveCode();
    try {
      await navigator.clipboard.writeText(code);
      setCopiedStates((prev) => ({ ...prev, [activeTab]: true }));
      addToast(`Copied ${activeTab.toUpperCase()} code!`, "success");
      setTimeout(() => {
        setCopiedStates((prev) => ({ ...prev, [activeTab]: false }));
      }, 2000);
    } catch {
      addToast("Failed to copy code.", "error");
    }
  };

  const handleDownload = () => {
    const code = getActiveCode();
    let filename = "meta-tags.html";
    let mimeType = "text/html";

    switch (activeTab) {
      case "seo": filename = "seo-tags.html"; break;
      case "og": filename = "og-tags.html"; break;
      case "twitter": filename = "twitter-cards.html"; break;
      case "robots": filename = "robots.txt"; mimeType = "text/plain"; break;
      case "sitemap": filename = "sitemap.xml"; mimeType = "application/xml"; break;
      case "jsonld": filename = "schema.json"; mimeType = "application/json"; break;
    }

    try {
      const blob = new Blob([code], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      addToast(`Downloaded ${filename}!`, "success");
    } catch {
      addToast("Failed to download file.", "error");
    }
  };

  const handleForgeClick = async () => {
    setIsForging(true);
    addToast("MetaForge AI is optimizing your tags...", "info");

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          websiteName: formData.websiteName,
          websiteUrl: formData.websiteUrl,
          pageTitle: formData.pageTitle,
          metaDescription: formData.metaDescription,
          keywords: formData.keywords,
        }),
      });

      if (!response.ok) {
        throw new Error("AI Optimization failed");
      }

      const optimized = await response.json();
      
      setFormData((prev) => ({
        ...prev,
        pageTitle: optimized.pageTitle || prev.pageTitle,
        metaDescription: optimized.metaDescription || prev.metaDescription,
        keywords: optimized.keywords || prev.keywords,
      }));

      addToast("SEO optimized successfully using Gemini AI! ✨", "success");

      setTimeout(() => {
        setIsForging(false);
        const newTitle = optimized.pageTitle || formData.pageTitle;
        const newDesc = optimized.metaDescription || formData.metaDescription;
        const newKeywords = optimized.keywords || formData.keywords;
        
        let localScore = 0;
        if (newTitle) {
          const len = newTitle.length;
          if (len >= 40 && len <= 60) localScore += 20;
          else if (len > 0) localScore += 10;
        }
        if (newDesc) {
          const len = newDesc.length;
          if (len >= 110 && len <= 160) localScore += 20;
          else if (len > 0) localScore += 10;
        }
        if (formData.websiteUrl && isValidUrl(formData.websiteUrl)) localScore += 15;
        if (formData.canonicalUrl && isValidUrl(formData.canonicalUrl)) localScore += 15;
        if (newKeywords) {
          const list = newKeywords.split(",").map((k: string) => k.trim()).filter((k: string) => k.length > 0);
          if (list.length >= 3) localScore += 10;
          else if (list.length > 0) localScore += 5;
        }
        if (formData.ogImageUrl && isValidUrl(formData.ogImageUrl)) localScore += 10;
        if (formData.orgName) localScore += 10;

        if (localScore === 100) {
          addToast("Perfect 100/100 SEO Score achieved! 🚀", "success");
          confetti({
            particleCount: 150,
            spread: 80,
            origin: { y: 0.6 },
            colors: ["#6D8B74", "#A3B899", "#E5E1D7"]
          });
        }
      }, 50);

    } catch (err) {
      console.error(err);
      addToast("Failed to connect to Gemini AI. Generating static tags instead.", "error");
      
      setTimeout(() => {
        setIsForging(false);
        const staticScore = calculateScore();
        if (staticScore === 100) {
          addToast("Perfect 100/100 SEO Score! Tags generated. ✨", "success");
          confetti({
            particleCount: 120,
            spread: 70,
            origin: { y: 0.6 },
            colors: ["#6D8B74", "#A3B899", "#E5E1D7"]
          });
        }
      }, 500);
    }
  };

  const score = calculateScore();

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
      setIsMobileMenuOpen(false);
    }
  };

  // Pre-fill tools configurations
  const prefillTool = (type: typeof activeTab) => {
    setActiveTab(type);
    scrollToSection("workspace-generator");
    addToast(`Switched output panel to ${type.toUpperCase()} view.`, "info");
  };

  const faqs = [
    {
      q: "What are SEO meta tags?",
      a: "SEO meta tags are snippets of HTML code placed in the head block of your website page. They explain to search engine indexing bots what the web page is about, enabling correct categorization in search indexes."
    },
    {
      q: "What are Open Graph tags?",
      a: "Open Graph tags are protocol codes developed by Facebook to enable rich card presentation when sharing URLs on social networks. They define the image, title, and descriptive text rendered in user feeds."
    },
    {
      q: "Why use JSON-LD schema?",
      a: "JSON-LD schema structured data injects machine-readable metadata in the page using JSON scripts. Search engines read schema to generate rich result listings, breadcrumbs, site link searches, and knowledge cards."
    },
    {
      q: "What is robots.txt?",
      a: "A robots.txt file sits in the root directory of your domain. It gives instructions to search engine web crawlers about which sections of the site they are permitted or restricted from index scanning."
    },
    {
      q: "What is sitemap.xml?",
      a: "A sitemap.xml is a search-index directory containing URLs of your website. It allows spiders like Googlebot to discover, scan, and update page content changes more quickly and efficiently."
    }
  ];

  return (
    <div className="flex-1 w-full bg-background text-foreground flex flex-col font-sans transition-colors duration-300">
      {/* Toast notifications float container */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={cn(
              "p-4 rounded-xl border shadow-xl flex items-start gap-3 transform translate-y-0 transition-all duration-300 pointer-events-auto backdrop-blur-md animate-in slide-in-from-bottom-5",
              toast.type === "success" && "bg-emerald-500/10 border-emerald-500/20 text-emerald-800 dark:text-emerald-300",
              toast.type === "error" && "bg-rose-500/10 border-rose-500/20 text-rose-800 dark:text-rose-300",
              toast.type === "info" && "bg-zinc-500/10 border-zinc-500/20 text-zinc-800 dark:text-zinc-300"
            )}
          >
            {toast.type === "success" && <CheckCircle2 className="w-5 h-5 text-emerald-500 dark:text-emerald-400 shrink-0 mt-0.5" />}
            {toast.type === "error" && <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />}
            {toast.type === "info" && <Info className="w-5 h-5 text-sky-500 shrink-0 mt-0.5" />}
            <span className="text-sm font-medium leading-relaxed">{toast.message}</span>
          </div>
        ))}
      </div>

      {/* Sticky Glassmorphic Navbar */}
      <nav className="sticky top-0 z-40 w-full border-b border-border bg-background/85 backdrop-blur-md transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-18">
            {/* Logo */}
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => scrollToSection("hero")}>
              <div className="w-8.5 h-8.5 rounded-lg bg-primary flex items-center justify-center shadow-sm">
                <Sparkles className="w-4.5 h-4.5 text-primary-foreground animate-pulse" />
              </div>
              <span className="text-lg font-extrabold tracking-tight">
                MetaForge <span className="text-primary font-semibold">AI</span>
              </span>
            </div>

            {/* Links - Desktop */}
            <div className="hidden md:flex items-center gap-6">
              <button onClick={() => scrollToSection("features")} className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer">Features</button>
              <button onClick={() => scrollToSection("workspace-generator")} className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer">Generators</button>
              <button onClick={() => scrollToSection("tools-grid")} className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer">Tools</button>
              <button onClick={() => scrollToSection("faq")} className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer">FAQ</button>
            </div>

            {/* Right Profile / Toggles */}
            <div className="flex items-center gap-3">

              {/* Theme Toggle */}
              {mounted && (
                <button
                  onClick={toggleTheme}
                  className="p-2 rounded-lg border border-border bg-card hover:bg-accent text-foreground hover:text-accent-foreground transition-colors cursor-pointer"
                  aria-label="Toggle Theme"
                >
                  {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>
              )}

              {/* CTA */}
              <button
                onClick={() => scrollToSection("workspace-generator")}
                className="hidden sm:inline-flex rounded-lg bg-primary hover:opacity-90 active:scale-95 text-primary-foreground text-xs font-bold py-2 px-3.5 shadow-sm transition-all cursor-pointer"
              >
                Generate Tags
              </button>

              {/* Mobile menu trigger */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 rounded-lg hover:bg-accent text-foreground transition-colors cursor-pointer"
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-border bg-card px-4 py-4 flex flex-col gap-4 animate-in slide-in-from-top-4 duration-200">
            <button onClick={() => scrollToSection("features")} className="text-sm font-semibold text-muted-foreground hover:text-foreground text-left cursor-pointer">Features</button>
            <button onClick={() => scrollToSection("workspace-generator")} className="text-sm font-semibold text-muted-foreground hover:text-foreground text-left cursor-pointer">Generators</button>
            <button onClick={() => scrollToSection("tools-grid")} className="text-sm font-semibold text-muted-foreground hover:text-foreground text-left cursor-pointer">Tools</button>
            <button onClick={() => scrollToSection("faq")} className="text-sm font-semibold text-muted-foreground hover:text-foreground text-left cursor-pointer">FAQ</button>
            <button
              onClick={() => scrollToSection("workspace-generator")}
              className="w-full text-center rounded-lg bg-primary text-primary-foreground font-semibold text-sm py-2.5 shadow-sm cursor-pointer"
            >
              Generate Tags
            </button>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section id="hero" className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 flex flex-col items-center justify-center text-center overflow-hidden">
        {/* Background Subtle Gradients & Blurs */}
        <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full bg-primary/10 blur-[100px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-72 h-72 rounded-full bg-emerald-500/10 blur-[100px] pointer-events-none animate-float" />

        <div className="relative flex flex-col items-center gap-6 max-w-3xl">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20 dark:border-primary/30">
            <Sparkles className="w-3.5 h-3.5" />
            Professional SEO Toolkit
          </div>
          <h1 className="text-4xl sm:text-7xl font-extrabold tracking-tight leading-none text-foreground">
            MetaForge AI
          </h1>
          <p className="text-lg sm:text-2xl font-medium text-primary mt-1">
            Professional SEO Meta Tag Generator
          </p>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-xl">
            Generate SEO meta tags, Open Graph tags, Twitter cards, robots.txt, sitemap.xml and JSON-LD schema in seconds. Formulate production-quality metadata optimized for fast indexing.
          </p>

          <div className="flex flex-col sm:flex-row gap-3.5 mt-6 w-full justify-center">
            <button
              onClick={() => scrollToSection("workspace-generator")}
              className="rounded-xl bg-primary hover:opacity-95 active:scale-95 text-primary-foreground font-bold py-3.5 px-7 shadow-md transition-all flex items-center justify-center gap-2.5 cursor-pointer"
            >
              Generate Tags
              <ChevronRight className="w-4 h-4 text-inherit" />
            </button>
            <a
              href="https://github.com/kiranchaudhary18/MetaForge-AI"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-border bg-card hover:bg-accent text-foreground font-bold py-3.5 px-7 shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <GithubIcon className="w-4.5 h-4.5 text-inherit" />
              GitHub
            </a>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20 border-t border-border/80">
        <div className="text-center max-w-xl mx-auto flex flex-col gap-3.5">
          <span className="text-xs font-bold text-primary uppercase tracking-widest">Capabilities</span>
          <h2 className="text-3xl font-extrabold tracking-tight">Premium Architecture Features</h2>
          <p className="text-sm text-muted-foreground leading-normal">
            MetaForge AI integrates essential crawlers utilities and metadata structures in a singular responsive dashboard.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
          {/* SEO Meta Tags */}
          <div className="bg-card border border-card-border p-6 rounded-2xl shadow-sm flex flex-col gap-3 hover:shadow-md transition-all group">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
              <FileText className="w-5 h-5 text-inherit" />
            </div>
            <h3 className="text-base font-bold">SEO Meta Tags</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Generate titles, description counters, keyword lists, authors, and canonical linking assets.
            </p>
          </div>

          {/* Open Graph */}
          <div className="bg-card border border-card-border p-6 rounded-2xl shadow-sm flex flex-col gap-3 hover:shadow-md transition-all group">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
              <Share2 className="w-5 h-5 text-inherit" />
            </div>
            <h3 className="text-base font-bold">Open Graph Tags</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Dictate content previews on Facebook, Slack, and LinkedIn using structured site cards.
            </p>
          </div>

          {/* Twitter Cards */}
          <div className="bg-card border border-card-border p-6 rounded-2xl shadow-sm flex flex-col gap-3 hover:shadow-md transition-all group">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
              <TwitterIcon className="w-4.5 h-4.5 text-inherit" />
            </div>
            <h3 className="text-base font-bold">Twitter Cards</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Integrate summary large image formatting and card URLs to maximize Twitter engagement.
            </p>
          </div>

          {/* Robots.txt */}
          <div className="bg-card border border-card-border p-6 rounded-2xl shadow-sm flex flex-col gap-3 hover:shadow-md transition-all group">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
              <Code className="w-5 h-5 text-inherit" />
            </div>
            <h3 className="text-base font-bold">Robots.txt</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Guide search indexing bots using allow/disallow index directives for specific routes.
            </p>
          </div>

          {/* Sitemap.xml */}
          <div className="bg-card border border-card-border p-6 rounded-2xl shadow-sm flex flex-col gap-3 hover:shadow-md transition-all group">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
              <Globe className="w-5 h-5 text-inherit" />
            </div>
            <h3 className="text-base font-bold">Sitemap.xml</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Generate structured page indexing coordinates containing priorities and update frequencies.
            </p>
          </div>

          {/* JSON-LD Schema */}
          <div className="bg-card border border-card-border p-6 rounded-2xl shadow-sm flex flex-col gap-3 hover:shadow-md transition-all group">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
              <Sparkles className="w-5 h-5 text-inherit" />
            </div>
            <h3 className="text-base font-bold">JSON-LD Schema</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Provide schema markups defining WebSite and Organization logo parameters.
            </p>
          </div>

          {/* Copy & Download */}
          <div className="bg-card border border-card-border p-6 rounded-2xl shadow-sm flex flex-col gap-3 hover:shadow-md transition-all group">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
              <Download className="w-5 h-5 text-inherit" />
            </div>
            <h3 className="text-base font-bold">Copy & Download</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Instantly download code blocks directly as `.html`, `.xml`, `.txt`, or `.json` documents.
            </p>
          </div>

          {/* Dark Mode */}
          <div className="bg-card border border-card-border p-6 rounded-2xl shadow-sm flex flex-col gap-3 hover:shadow-md transition-all group">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
              <Moon className="w-5 h-5 text-inherit" />
            </div>
            <h3 className="text-base font-bold">Dark Mode</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Toggle theme configurations with elegant color transitions across all layouts.
            </p>
          </div>
        </div>
      </section>

      {/* Main Generator Workspace */}
      <section id="workspace-generator" className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20 border-t border-border/80">
        <div className="mb-12 flex flex-col md:flex-row items-center justify-between gap-6 bg-card border border-card-border p-6 md:p-8 rounded-3xl shadow-sm">
          <div className="flex flex-col gap-1 max-w-lg text-center md:text-left">
            <span className="text-xs font-bold text-primary uppercase tracking-widest">Dashboard Panel</span>
            <h2 className="text-2xl font-bold tracking-tight mt-1">SEO Tag Constructor</h2>
            <p className="text-xs text-muted-foreground mt-1">
              Modify the form inputs in the left-hand column. Code generation and visual mockup blocks update in real time.
            </p>
          </div>

          {/* Health index circular badge */}
          <div className="flex items-center gap-4 bg-background/50 border border-border px-5 py-4.5 rounded-2xl shrink-0 w-full md:w-auto justify-center select-none">
            <div className="relative w-16 h-16 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="32" cy="32" r="27" className="stroke-zinc-200 dark:stroke-zinc-800" strokeWidth="5.5" fill="transparent" />
                <circle
                  cx="32"
                  cy="32"
                  r="27"
                  className={cn(
                    "transition-all duration-500 ease-out",
                    score === 100 ? "stroke-primary" : score >= 70 ? "stroke-sky-500" : "stroke-amber-500"
                  )}
                  strokeWidth="5.5"
                  fill="transparent"
                  strokeDasharray={`${2 * Math.PI * 27}`}
                  strokeDashoffset={`${2 * Math.PI * 27 * (1 - score / 100)}`}
                />
              </svg>
              <span className="absolute text-xs font-bold">{score}%</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Diagnostic Rating</span>
              <span className="text-sm font-extrabold text-foreground">
                {score === 100 ? "Excellent SEO Setup ✨" : score >= 70 ? "Good configuration" : "Needs parameters"}
              </span>
              <span className="text-[10px] text-muted-foreground">
                {score === 100 ? "All directives verified" : "Fill key fields for 100% score"}
              </span>
            </div>
          </div>
        </div>

        {/* Generator grid layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Form inputs column */}
          <div className="lg:col-span-5 bg-card border border-card-border p-6 md:p-8 rounded-3xl shadow-sm flex flex-col gap-6">
            <div className="border-b border-border pb-3">
              <h3 className="text-base font-bold flex items-center gap-2">
                <Wrench className="w-4.5 h-4.5 text-primary" />
                Parameters Configurator
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">Validate metadata parameters for organic indexing.</p>
            </div>

            <div className="flex flex-col gap-4">
              {/* Website Name & URL */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="websiteName" className="text-xs font-semibold text-foreground">Website Name</label>
                  <input
                    type="text"
                    id="websiteName"
                    name="websiteName"
                    value={formData.websiteName}
                    onChange={handleInputChange}
                    placeholder="e.g. Digital Heroes"
                    className="rounded-lg border border-border bg-background px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all placeholder:text-zinc-400"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="websiteUrl" className="text-xs font-semibold text-foreground">Website URL</label>
                  <input
                    type="url"
                    id="websiteUrl"
                    name="websiteUrl"
                    value={formData.websiteUrl}
                    onChange={handleInputChange}
                    placeholder="e.g. https://digitalheroesco.com"
                    className={cn(
                      "rounded-lg border bg-background px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all placeholder:text-zinc-400",
                      formData.websiteUrl && !isValidUrl(formData.websiteUrl) ? "border-rose-500/60 focus:ring-rose-500/10" : "border-border"
                    )}
                  />
                  {formData.websiteUrl && !isValidUrl(formData.websiteUrl) && (
                    <span className="text-[9px] text-rose-500 flex items-center gap-1 font-semibold">
                      <AlertCircle className="w-3 h-3" /> Enter a valid URL
                    </span>
                  )}
                </div>
              </div>

              {/* Page Title */}
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between items-center">
                  <label htmlFor="pageTitle" className="text-xs font-semibold text-foreground">Page Title</label>
                  <span className={cn(
                    "text-[9px] font-bold px-1.5 py-0.5 rounded-full",
                    formData.pageTitle.length >= 40 && formData.pageTitle.length <= 60
                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                      : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                  )}>
                    {formData.pageTitle.length} / 60 characters
                  </span>
                </div>
                <input
                  type="text"
                  id="pageTitle"
                  name="pageTitle"
                  value={formData.pageTitle}
                  onChange={handleInputChange}
                  placeholder="Optimal title tag content..."
                  className="rounded-lg border border-border bg-background px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all placeholder:text-zinc-400"
                />
              </div>

              {/* Meta Description */}
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between items-center">
                  <label htmlFor="metaDescription" className="text-xs font-semibold text-foreground">Meta Description</label>
                  <span className={cn(
                    "text-[9px] font-bold px-1.5 py-0.5 rounded-full",
                    formData.metaDescription.length >= 110 && formData.metaDescription.length <= 160
                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                      : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                  )}>
                    {formData.metaDescription.length} / 160 chars
                  </span>
                </div>
                <textarea
                  id="metaDescription"
                  name="metaDescription"
                  rows={3}
                  value={formData.metaDescription}
                  onChange={handleInputChange}
                  placeholder="Summary describing the page contents..."
                  className="rounded-lg border border-border bg-background px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all placeholder:text-zinc-400 resize-none"
                />
              </div>

              {/* Keywords & Author */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="keywords" className="text-xs font-semibold text-foreground">Keywords</label>
                  <input
                    type="text"
                    id="keywords"
                    name="keywords"
                    value={formData.keywords}
                    onChange={handleInputChange}
                    placeholder="comma, separated, list"
                    className="rounded-lg border border-border bg-background px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all placeholder:text-zinc-400"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="author" className="text-xs font-semibold text-foreground">Author</label>
                  <input
                    type="text"
                    id="author"
                    name="author"
                    value={formData.author}
                    onChange={handleInputChange}
                    placeholder="Author name"
                    className="rounded-lg border border-border bg-background px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all placeholder:text-zinc-400"
                  />
                </div>
              </div>

              {/* Canonical URL & Org Name */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="canonicalUrl" className="text-xs font-semibold text-foreground">Canonical URL</label>
                  <input
                    type="url"
                    id="canonicalUrl"
                    name="canonicalUrl"
                    value={formData.canonicalUrl}
                    onChange={handleInputChange}
                    placeholder="Canonical tag target..."
                    className={cn(
                      "rounded-lg border bg-background px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all placeholder:text-zinc-400",
                      formData.canonicalUrl && !isValidUrl(formData.canonicalUrl) ? "border-rose-500/60 focus:ring-rose-500/10" : "border-border"
                    )}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="orgName" className="text-xs font-semibold text-foreground">Organization Name</label>
                  <input
                    type="text"
                    id="orgName"
                    name="orgName"
                    value={formData.orgName}
                    onChange={handleInputChange}
                    placeholder="Publisher Org Name"
                    className="rounded-lg border border-border bg-background px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all placeholder:text-zinc-400"
                  />
                </div>
              </div>

              {/* OG Image URL & Twitter Card Type */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="ogImageUrl" className="text-xs font-semibold text-foreground">OG Image URL</label>
                  <input
                    type="url"
                    id="ogImageUrl"
                    name="ogImageUrl"
                    value={formData.ogImageUrl}
                    onChange={handleInputChange}
                    placeholder="OG metadata banner URL..."
                    className={cn(
                      "rounded-lg border bg-background px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all placeholder:text-zinc-400",
                      formData.ogImageUrl && !isValidUrl(formData.ogImageUrl) ? "border-rose-500/60 focus:ring-rose-500/10" : "border-border"
                    )}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="twitterCard" className="text-xs font-semibold text-foreground">Twitter Card Type</label>
                  <select
                    id="twitterCard"
                    name="twitterCard"
                    value={formData.twitterCard}
                    onChange={handleInputChange}
                    className="rounded-lg border border-border bg-background px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  >
                    <option value="summary_large_image">summary_large_image (Large Card)</option>
                    <option value="summary">summary (Standard Card)</option>
                  </select>
                </div>
              </div>

              {/* Robots Directives */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="robotsIndex" className="text-xs font-semibold text-foreground">Robots Index</label>
                  <select
                    id="robotsIndex"
                    name="robotsIndex"
                    value={formData.robotsIndex}
                    onChange={handleInputChange}
                    className="rounded-lg border border-border bg-background px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  >
                    <option value="index">index</option>
                    <option value="noindex">noindex</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="robotsFollow" className="text-xs font-semibold text-foreground">Robots Follow</label>
                  <select
                    id="robotsFollow"
                    name="robotsFollow"
                    value={formData.robotsFollow}
                    onChange={handleInputChange}
                    className="rounded-lg border border-border bg-background px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  >
                    <option value="follow">follow</option>
                    <option value="nofollow">nofollow</option>
                  </select>
                </div>
              </div>

              {/* Submit trigger */}
              <button
                type="button"
                onClick={handleForgeClick}
                disabled={isForging}
                className={cn(
                  "w-full rounded-xl bg-primary text-primary-foreground font-bold py-3 px-4 transition-all flex items-center justify-center gap-2.5 cursor-pointer mt-3 hover:opacity-95 active:scale-[0.98]",
                  isForging && "opacity-80 pointer-events-none"
                )}
              >
                {isForging ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-inherit" />
                    Forging meta assets...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-inherit" />
                    Forge & Validate SEO
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right column: Previews & Code output */}
          <div className="lg:col-span-7 flex flex-col gap-8">
            {/* Visual Social Previews */}
            <div className="bg-card border border-card-border p-6 rounded-3xl shadow-sm flex flex-col gap-5">
              <div className="flex justify-between items-center border-b border-border pb-3 flex-wrap gap-3">
                <h4 className="text-xs font-bold flex items-center gap-1.5 text-muted-foreground uppercase tracking-widest">
                  <Globe className="w-4 h-4 text-primary shrink-0" />
                  Realtime Social Mockups
                </h4>
                <div className="flex bg-muted p-1 rounded-xl gap-1">
                  {(["google", "facebook", "twitter"] as const).map((prev) => (
                    <button
                      key={prev}
                      onClick={() => setActivePreview(prev)}
                      className={cn(
                        "text-xs px-3 py-1.5 rounded-lg font-semibold transition-all capitalize cursor-pointer",
                        activePreview === prev
                          ? "bg-card text-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {prev}
                    </button>
                  ))}
                </div>
              </div>

              {/* Google SERP Preview Card */}
              {activePreview === "google" && (
                <div className="bg-white text-zinc-900 border border-zinc-200 p-5 rounded-xl shadow-inner font-sans text-left max-w-2xl">
                  <div className="flex items-center gap-1.5 text-xs text-zinc-600 mb-1 truncate select-none">
                    <Search className="w-3.5 h-3.5 shrink-0 text-zinc-400" />
                    <span>
                      {formData.websiteUrl ? formData.websiteUrl.replace(/https?:\/\/(www\.)?/, "") : "example.com"}
                    </span>
                    <span className="text-zinc-400">›</span>
                    <span className="text-zinc-400">home</span>
                  </div>
                  <h4 className="text-[19px] leading-snug text-blue-800 hover:underline cursor-pointer font-medium truncate">
                    {formData.pageTitle || "Please specify Page Title"}
                  </h4>
                  <p className="text-[14px] text-zinc-700 leading-normal mt-1 max-w-[600px] break-words">
                    {formData.metaDescription || "Please specify a Meta Description. A solid description will summarize the page's contents and boost organic click-through rates."}
                  </p>
                </div>
              )}

              {/* Facebook Card Mockup */}
              {activePreview === "facebook" && (
                <div className="bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-md max-w-xl font-sans text-left">
                  {/* Facebook header */}
                  <div className="p-3.5 flex items-center gap-2">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-emerald-700 flex items-center justify-center text-white select-none">
                      <FacebookIcon className="w-4.5 h-4.5 text-white" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[13px] font-bold hover:underline cursor-pointer">
                        {formData.websiteName || "MetaForge AI"}
                      </span>
                      <span className="text-[11px] text-zinc-500 flex items-center gap-1 select-none">
                        Just now · <Globe className="w-3 h-3" />
                      </span>
                    </div>
                  </div>

                  {/* Facebook body content */}
                  <p className="px-3.5 pb-3 text-[13px] leading-relaxed break-words">
                    {formData.metaDescription || "Please fill in the meta description."}
                  </p>

                  {/* Media card */}
                  <div className="border-t border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-800/40">
                    <div className="relative aspect-[1.91/1] w-full bg-zinc-300 dark:bg-zinc-800 flex items-center justify-center overflow-hidden border-b border-zinc-200 dark:border-zinc-800">
                      {formData.ogImageUrl && isValidUrl(formData.ogImageUrl) ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={formData.ogImageUrl}
                          alt="Facebook OG Card"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center gap-2 text-zinc-400 dark:text-zinc-600 p-4 text-center">
                          <Share2 className="w-8 h-8 opacity-60" />
                          <span className="text-xs font-medium">OG Image Preview</span>
                        </div>
                      )}
                    </div>
                    <div className="p-3">
                      <span className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold truncate block">
                        {formData.websiteUrl ? formData.websiteUrl.replace(/https?:\/\/(www\.)?/, "").toUpperCase() : "EXAMPLE.COM"}
                      </span>
                      <h5 className="text-[14px] font-bold text-zinc-900 dark:text-zinc-100 leading-snug mt-1 truncate">
                        {formData.pageTitle || "Title Placeholder"}
                      </h5>
                      <p className="text-[12px] text-zinc-500 dark:text-zinc-400 leading-snug mt-1 line-clamp-2 break-words">
                        {formData.metaDescription || "Description Placeholder"}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Twitter Card Mockup */}
              {activePreview === "twitter" && (
                <div className="bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-sm max-w-xl font-sans text-left">
                  <div className="relative aspect-[1.91/1] w-full bg-zinc-200 dark:bg-zinc-900 flex items-center justify-center overflow-hidden border-b border-zinc-200 dark:border-zinc-800">
                    {formData.ogImageUrl && isValidUrl(formData.ogImageUrl) ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={formData.ogImageUrl}
                        alt="Twitter Card"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center gap-2 text-zinc-400 dark:text-zinc-600 p-4 text-center">
                        <TwitterIcon className="w-8 h-8 opacity-60" />
                        <span className="text-xs font-medium">Twitter Card Preview</span>
                      </div>
                    )}
                  </div>
                  <div className="p-3.5">
                    <span className="text-[12px] text-zinc-500 block">
                      {formData.websiteUrl ? formData.websiteUrl.replace(/https?:\/\/(www\.)?/, "") : "example.com"}
                    </span>
                    <h5 className="text-[13.5px] font-bold text-zinc-900 dark:text-zinc-100 leading-snug mt-1 truncate">
                      {formData.pageTitle || "Title Placeholder"}
                    </h5>
                    <p className="text-[12px] text-zinc-500 dark:text-zinc-400 leading-normal mt-0.5 line-clamp-2 break-words">
                      {formData.metaDescription || "Description Placeholder"}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Output tags codes */}
            <div className="bg-card border border-card-border p-6 rounded-3xl shadow-sm flex flex-col gap-5">
              <div className="flex justify-between items-center border-b border-border pb-3 flex-wrap gap-4">
                <div className="flex items-center gap-2">
                  <Code className="w-4.5 h-4.5 text-primary shrink-0" />
                  <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                    Outputs Codeblock
                  </h4>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleCopy}
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-border bg-card hover:bg-accent flex items-center gap-1.5 transition-all cursor-pointer text-foreground"
                  >
                    {copiedStates[activeTab] ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy Code
                      </>
                    )}
                  </button>
                  <button
                    onClick={handleDownload}
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-border bg-card hover:bg-accent flex items-center gap-1.5 transition-all cursor-pointer text-foreground"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download
                  </button>
                </div>
              </div>

              {/* Tabs list */}
              <div className="overflow-x-auto w-full border-b border-border/80">
                <div className="flex gap-1.5 min-w-max pb-2">
                  {[
                    { id: "seo", label: "SEO Tags" },
                    { id: "og", label: "Open Graph" },
                    { id: "twitter", label: "Twitter Cards" },
                    { id: "robots", label: "Robots.txt" },
                    { id: "sitemap", label: "Sitemap.xml" },
                    { id: "jsonld", label: "JSON-LD" }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as typeof activeTab)}
                      className={cn(
                        "text-xs px-3.5 py-1.5 rounded-lg font-semibold transition-all border shrink-0 cursor-pointer",
                        activeTab === tab.id
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-background text-muted-foreground border-border hover:text-foreground"
                      )}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Output Viewer panel */}
              <div className="relative">
                {isForging && (
                  <div className="absolute inset-0 bg-stone-100/80 dark:bg-zinc-950/85 backdrop-blur-sm rounded-xl flex items-center justify-center z-10 animate-fade-in">
                    <div className="flex flex-col items-center gap-2">
                      <RefreshCw className="w-7 h-7 text-primary animate-spin" />
                      <span className="text-[11px] font-mono">Forging code output...</span>
                    </div>
                  </div>
                )}
                <CodeViewer code={getActiveCode()} language={getActiveLanguage()} />
              </div>

              {/* Helper badge */}
              <div className="text-[11px] text-muted-foreground flex items-center gap-2 bg-accent/40 p-3 rounded-xl border border-border/50">
                <Info className="w-4 h-4 text-primary shrink-0" />
                <span>
                  {activeTab === "seo" && "Inject basic tags inside the HTML <head> element of your routes."}
                  {activeTab === "og" && "Ensures structured layout render on Facebook, Slack, and Discord shares."}
                  {activeTab === "twitter" && "Inject summary cards metadata to control Twitter user shares layout."}
                  {activeTab === "robots" && "Save this file as robots.txt and host it directly at your domain root."}
                  {activeTab === "sitemap" && "Save this index as sitemap.xml to notify crawlers about URL updates."}
                  {activeTab === "jsonld" && "JSON-LD schema injects structured publisher definitions into the page."}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tools Grid Section */}
      <section id="tools-grid" className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20 border-t border-border/80">
        <div className="text-center max-w-xl mx-auto flex flex-col gap-3.5 mb-12">
          <span className="text-xs font-bold text-primary uppercase tracking-widest">Workspace tools</span>
          <h2 className="text-3xl font-extrabold tracking-tight">Structured Generators Toolkit</h2>
          <p className="text-sm text-muted-foreground leading-normal">
            Quickly jump between generators parameters. Each module is optimized for direct download.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { id: "seo", title: "Basic Meta Tags", desc: "Construct standard SEO headers: keywords, author, and canonical routes." },
            { id: "og", title: "Open Graph Tags", desc: "Format social banners, URLs, site names, and description objects." },
            { id: "twitter", title: "Twitter Card Tags", desc: "Design engaging tweets templates with summary large images." },
            { id: "jsonld", title: "JSON-LD Schema", desc: "Publisher and website structure data schema generators." },
            { id: "robots", title: "Robots.txt Generator", desc: "Compile index indexing permissions user-agent directives." },
            { id: "sitemap", title: "Sitemap.xml Generator", desc: "Produce crawl indexes tracking last modified date headers." }
          ].map((tool) => (
            <div
              key={tool.id}
              onClick={() => prefillTool(tool.id as typeof activeTab)}
              className="bg-card border border-card-border p-6 rounded-2xl shadow-sm hover:shadow-md cursor-pointer hover:border-primary transition-all flex flex-col justify-between group"
            >
              <div className="flex flex-col gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                  <Grid className="w-5 h-5 text-inherit" />
                </div>
                <h3 className="text-base font-bold text-foreground">{tool.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{tool.desc}</p>
              </div>
              <div className="flex items-center gap-1 text-xs font-bold text-primary mt-4 select-none">
                Open Generator
                <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20 border-t border-border/80">
        <div className="text-center max-w-xl mx-auto flex flex-col gap-3.5 mb-12">
          <span className="text-xs font-bold text-primary uppercase tracking-widest">Learn More</span>
          <h2 className="text-3xl font-extrabold tracking-tight">Frequently Asked Questions</h2>
          <p className="text-sm text-muted-foreground">
            Understand how search spiders index tags to optimize organic presence.
          </p>
        </div>

        {/* Vanilla React Accordion */}
        <div className="flex flex-col gap-4">
          {faqs.map((faq, idx) => (
            <div key={idx} className="bg-card border border-card-border rounded-xl overflow-hidden shadow-sm transition-all">
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full text-left p-5 flex items-center justify-between font-bold text-sm sm:text-base text-foreground cursor-pointer hover:bg-accent/30 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <HelpCircle className="w-4.5 h-4.5 text-primary shrink-0" />
                  {faq.q}
                </span>
                <span className="text-xl leading-none text-muted-foreground">
                  {openFaq === idx ? "−" : "+"}
                </span>
              </button>
              <div
                className={cn(
                  "overflow-hidden transition-all duration-300",
                  openFaq === idx ? "max-h-40 border-t border-border" : "max-h-0"
                )}
              >
                <p className="p-5 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {faq.a}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer Section */}
      <footer className="w-full border-t border-border/80 bg-card py-12 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex flex-col gap-1.5 text-center md:text-left">
            <h4 className="text-sm font-extrabold">
              Built by <span className="text-primary font-bold">Kiran Dekaliya</span>
            </h4>
            <p className="text-xs text-muted-foreground">
              Email: <a href="mailto:kiran.chaudhary.cg@gmail.com" className="hover:text-primary transition-colors">kiran.chaudhary.cg@gmail.com</a>
            </p>
            {/* Social handles */}
            <div className="flex gap-4 items-center justify-center md:justify-start mt-2">
              <a href="https://github.com/kiranchaudhary18" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground transition-colors" aria-label="GitHub">
                <GithubIcon className="w-4 h-4" />
              </a>
              <a href="https://www.linkedin.com/in/kirandekaliya/" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground transition-colors" aria-label="LinkedIn">
                <LinkedinIcon className="w-4 h-4" />
              </a>
              <a href="https://www.kirandekaliya.in/" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground transition-colors text-xs font-bold" aria-label="Portfolio">
                Portfolio
              </a>
            </div>
          </div>

          {/* Built for Digital Heroes button (MANDATORY EXACT text) */}
          <div className="flex flex-col items-center md:items-end gap-3 shrink-0">
            <a
              href="https://digitalheroesco.com"
              target="_blank"
              rel="noopener noreferrer"
              className="group px-6 py-2.5 text-sm font-bold rounded-full bg-foreground text-background hover:bg-neutral-800 dark:hover:bg-zinc-200 transition-all flex items-center gap-2.5 shadow-md cursor-pointer select-none"
            >
              Built for Digital Heroes
              <ExternalLink className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 text-inherit" />
            </a>
            <span className="text-[10px] text-muted-foreground flex items-center gap-1 select-none">
              Crafted with <Heart className="w-3 h-3 text-rose-500 fill-rose-500 animate-pulse" /> for Digital Heroes
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
