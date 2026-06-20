"use client";

import React, { useState, useEffect } from "react";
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
  Heart
} from "lucide-react";

// --- Custom SVGs for Brands ---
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

// --- Syntax Highlighters (Line-by-line) ---
function highlightHtml(line: string): string {
  if (!line) return "";
  let escaped = line
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  
  if (escaped.includes("&lt;!--") && escaped.includes("--&gt;")) {
    return escaped.replace(/(&lt;!--.*?--&gt;)/g, '<span class="text-zinc-500 font-normal italic">$1</span>');
  }

  // Highlight attributes and their values: name="...", content="..."
  escaped = escaped.replace(/(\s)([a-zA-Z0-9:-]+)(=)("[^"]*")/g, (match, space, name, eq, val) => {
    return `${space}<span class="text-sky-400">${name}</span>${eq}<span class="text-emerald-400">${val}</span>`;
  });

  // Highlight tags like <meta, </title>, <link etc.
  escaped = escaped.replace(/(&lt;\/?[a-zA-Z0-9:-]+)/g, '<span class="text-pink-500 font-medium">$1</span>');
  escaped = escaped.replace(/(\/?&gt;)/g, '<span class="text-pink-500 font-medium">$1</span>');

  return escaped;
}

function highlightJson(line: string): string {
  if (!line) return "";
  let escaped = line
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  escaped = escaped.replace(/(".*?")(\s*:\s*)("[^"]*")/g, (match, key, colon, val) => {
    return `<span class="text-sky-400">${key}</span>${colon}<span class="text-emerald-400">${val}</span>`;
  });

  escaped = escaped.replace(/(".*?")(\s*:\s*)([\{\[\b])/g, (match, key, colon, bracket) => {
    return `<span class="text-sky-400">${key}</span>${colon}<span class="text-pink-500 font-medium">${bracket}</span>`;
  });

  escaped = escaped.replace(/([\{\}\[\]])/g, '<span class="text-pink-500 font-medium">$1</span>');
  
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
    return `<span class="text-pink-500 font-medium">${key}</span><span class="text-zinc-300">${value}</span>`;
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
    <div className="font-mono text-[11px] sm:text-xs overflow-x-auto w-full max-h-[380px] bg-zinc-950 text-zinc-300 p-4 rounded-lg border border-zinc-800 shadow-inner custom-scrollbar">
      <table className="w-full border-collapse">
        <tbody>
          {lines.map((line, idx) => (
            <tr key={idx} className="hover:bg-zinc-900/50 leading-relaxed">
              <td className="text-zinc-600 select-none text-right pr-4 w-8 font-mono border-r border-zinc-800/80">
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

  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [activeTab, setActiveTab] = useState<"seo" | "og" | "twitter" | "robots" | "sitemap" | "jsonld">("seo");
  const [activePreview, setActivePreview] = useState<"google" | "facebook" | "twitter">("google");
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [isForging, setIsForging] = useState(false);
  const [copiedStates, setCopiedStates] = useState<{ [key: string]: boolean }>({});
  
  // Date tracking for sitemaps
  const todayDate = new Date().toISOString().split("T")[0];

  // Load and apply theme from LocalStorage on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedTheme = localStorage.getItem("theme") as "light" | "dark" | null;
      const initialTheme = storedTheme || "dark";
      setTheme(initialTheme);
      if (initialTheme === "light") {
        document.documentElement.classList.remove("dark");
      } else {
        document.documentElement.classList.add("dark");
      }
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem("theme", nextTheme);
    if (nextTheme === "light") {
      document.documentElement.classList.remove("dark");
      addToast("Switched to light mode", "info");
    } else {
      document.documentElement.classList.add("dark");
      addToast("Switched to dark mode", "info");
    }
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

  // URL Validator Helper
  const isValidUrl = (url: string) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  // Calculate SEO Health Score
  const calculateScore = () => {
    let score = 0;
    
    // 1. Title exists & length check (optimal: 40-60 characters)
    if (formData.pageTitle) {
      const titleLen = formData.pageTitle.length;
      if (titleLen >= 40 && titleLen <= 60) {
        score += 20;
      } else if (titleLen > 0) {
        score += 10;
      }
    }

    // 2. Meta Description exists & length check (optimal: 110-160 characters)
    if (formData.metaDescription) {
      const descLen = formData.metaDescription.length;
      if (descLen >= 110 && descLen <= 160) {
        score += 20;
      } else if (descLen > 0) {
        score += 10;
      }
    }

    // 3. Website URL is valid
    if (formData.websiteUrl && isValidUrl(formData.websiteUrl)) {
      score += 15;
    }

    // 4. Canonical URL is valid
    if (formData.canonicalUrl && isValidUrl(formData.canonicalUrl)) {
      score += 15;
    }

    // 5. Keywords presence (at least 3 comma separated words)
    if (formData.keywords) {
      const kwList = formData.keywords.split(",").map((k) => k.trim()).filter((k) => k.length > 0);
      if (kwList.length >= 3) {
        score += 10;
      } else if (kwList.length > 0) {
        score += 5;
      }
    }

    // 6. OG Image URL is present and valid
    if (formData.ogImageUrl && isValidUrl(formData.ogImageUrl)) {
      score += 10;
    } else if (formData.ogImageUrl) {
      score += 5;
    }

    // 7. Organization Name exists
    if (formData.orgName) {
      score += 10;
    }

    return score;
  };

  // --- Output Tag Generator Code Blocks ---
  const generateBasicSEO = () => {
    const cleanTitle = formData.pageTitle || "Title Placeholder";
    const cleanDesc = formData.metaDescription || "Description Placeholder";
    const cleanKeywords = formData.keywords || "keywords, seo, tags";
    const cleanAuthor = formData.author || "Author";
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

    return `# robots.txt generated by MetaForge AI (https://metaforgeai.com)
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

  // Get active code output string based on the active tab
  const getActiveCode = () => {
    switch (activeTab) {
      case "seo":
        return generateBasicSEO();
      case "og":
        return generateOpenGraph();
      case "twitter":
        return generateTwitter();
      case "robots":
        return generateRobotsTxt();
      case "sitemap":
        return generateSitemapXml();
      case "jsonld":
        return generateJsonLd();
    }
  };

  const getActiveLanguage = () => {
    if (activeTab === "robots") return "text";
    if (activeTab === "jsonld") return "json";
    return "html";
  };

  // Trigger copy to clipboard
  const handleCopy = async () => {
    const code = getActiveCode();
    try {
      await navigator.clipboard.writeText(code);
      setCopiedStates((prev) => ({ ...prev, [activeTab]: true }));
      addToast(`Copied ${activeTab.toUpperCase()} tags to clipboard!`, "success");
      setTimeout(() => {
        setCopiedStates((prev) => ({ ...prev, [activeTab]: false }));
      }, 2000);
    } catch {
      addToast("Failed to copy code.", "error");
    }
  };

  // Trigger file download
  const handleDownload = () => {
    const code = getActiveCode();
    let filename = "meta-tags.html";
    let mimeType = "text/html";

    switch (activeTab) {
      case "seo":
        filename = "seo-meta-tags.html";
        break;
      case "og":
        filename = "open-graph.html";
        break;
      case "twitter":
        filename = "twitter-cards.html";
        break;
      case "robots":
        filename = "robots.txt";
        mimeType = "text/plain";
        break;
      case "sitemap":
        filename = "sitemap.xml";
        mimeType = "application/xml";
        break;
      case "jsonld":
        filename = "schema.json";
        mimeType = "application/json";
        break;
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
      addToast(`Downloaded ${filename} successfully!`, "success");
    } catch {
      addToast("Failed to download file.", "error");
    }
  };

  // Run validation, simulation forging, score increase & confetti
  const handleForgeClick = () => {
    setIsForging(true);
    addToast("Forging production-ready SEO code...", "info");

    setTimeout(() => {
      setIsForging(false);
      const score = calculateScore();
      
      if (score === 100) {
        addToast("Forge complete! Perfect 100/100 SEO Score achieved! 🚀", "success");
        // Trigger celebratory confetti
        confetti({
          particleCount: 120,
          spread: 70,
          origin: { y: 0.6 },
          colors: ["#ff6b4a", "#ff2a85", "#3b82f6", "#10b981", "#8b5cf6"]
        });
      } else if (score >= 70) {
        addToast(`Forge complete! Good SEO score: ${score}/100. Resolve warnings for 100!`, "success");
        confetti({
          particleCount: 50,
          spread: 50,
          origin: { y: 0.7 },
          colors: ["#ff6b4a", "#ff2a85"]
        });
      } else {
        addToast(`Forge complete! SEO score: ${score}/100. Please fix details to improve.`, "error");
      }
    }, 900);
  };

  const score = calculateScore();

  // Scroll to generator form
  const scrollToGenerator = () => {
    const element = document.getElementById("generator-tool");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
      addToast("Ready to forge your SEO tags!", "info");
    }
  };

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex flex-col gap-16">
      {/* Toast Manager */}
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
            {toast.type === "success" && <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />}
            {toast.type === "error" && <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />}
            {toast.type === "info" && <Info className="w-5 h-5 text-sky-500 shrink-0 mt-0.5" />}
            <span className="text-sm font-medium leading-relaxed">{toast.message}</span>
          </div>
        ))}
      </div>

      {/* Navigation Header */}
      <header className="flex justify-between items-center pb-4 border-b border-border">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[var(--brand-gradient-start)] to-[var(--brand-gradient-end)] flex items-center justify-center shadow-lg shadow-pink-500/10">
            <Sparkles className="w-5 h-5 text-white animate-pulse" />
          </div>
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
            MetaForge <span className="text-pink-500 font-semibold">AI</span>
          </span>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl border border-border bg-card hover:bg-accent hover:text-accent-foreground transition-all focus:outline-none focus:ring-2 focus:ring-primary/20"
            aria-label="Toggle dark mode"
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="text-center flex flex-col items-center justify-center gap-6 max-w-3xl mx-auto py-12 md:py-20 animate-fade-in">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-pink-500/10 text-pink-500 border border-pink-500/20">
          <Sparkles className="w-3.5 h-3.5" />
          Vercel-ready Production Meta tagger
        </div>
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight">
          <span className="bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
            MetaForge AI
          </span>
          <span className="block mt-2 text-2xl sm:text-4xl font-medium text-pink-500 font-sans">
            Professional SEO Meta Tag Generator
          </span>
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400 text-base sm:text-lg max-w-2xl leading-relaxed">
          Generate SEO meta tags, Open Graph tags, Twitter cards, robots.txt, sitemap.xml and JSON-LD schema in seconds. Achieve search-engine dominance with pixel-perfect visual previews.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 mt-4 w-full justify-center">
          <button
            onClick={scrollToGenerator}
            className="rounded-xl bg-gradient-to-r from-[var(--brand-gradient-start)] to-[var(--brand-gradient-end)] hover:opacity-90 active:scale-95 text-white font-semibold text-base py-3.5 px-8 shadow-lg shadow-pink-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            Generate Tags
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* SEO score dashboard indicator */}
      <div id="generator-tool" className="scroll-mt-12 bg-card border border-card-border rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
        <div className="flex flex-col gap-2 max-w-md text-center md:text-left">
          <span className="text-sm font-semibold uppercase tracking-wider text-pink-500">Live SEO Diagnostics</span>
          <h2 className="text-xl md:text-2xl font-bold tracking-tight">SEO Configuration Health</h2>
          <p className="text-zinc-500 text-sm">
            Complete the fields below. A perfect SEO configuration ensures that search spiders catalog your website index accurately.
          </p>
        </div>
        
        {/* Interactive Gauge */}
        <div className="flex items-center gap-5 shrink-0 bg-background/50 border border-border p-4 rounded-2xl w-full md:w-auto justify-center">
          <div className="relative w-18 h-18 flex items-center justify-center">
            {/* SVG circle meter */}
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="36"
                cy="36"
                r="30"
                className="stroke-zinc-200 dark:stroke-zinc-800"
                strokeWidth="6"
                fill="transparent"
              />
              <circle
                cx="36"
                cy="36"
                r="30"
                className={cn(
                  "transition-all duration-500 ease-out",
                  score === 100 && "stroke-emerald-500",
                  score >= 70 && score < 100 && "stroke-sky-500",
                  score < 70 && "stroke-amber-500"
                )}
                strokeWidth="6"
                fill="transparent"
                strokeDasharray={`${2 * Math.PI * 30}`}
                strokeDashoffset={`${2 * Math.PI * 30 * (1 - score / 100)}`}
              />
            </svg>
            <span className="absolute text-sm font-bold tracking-tighter">{score}%</span>
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-zinc-500">SEO SCORE STATUS</span>
            <span className={cn(
              "text-base font-bold",
              score === 100 && "text-emerald-500",
              score >= 70 && score < 100 && "text-sky-500",
              score < 70 && "text-amber-500"
            )}>
              {score === 100 && "Perfect Score ✨"}
              {score >= 70 && score < 100 && "Optimal Configuration"}
              {score < 70 && "Needs Optimization"}
            </span>
            <span className="text-[11px] text-zinc-400">
              {score === 100 ? "Ready for deployment!" : "Fill out remaining form tags."}
            </span>
          </div>
        </div>
      </div>

      {/* Main Generator Workspace */}
      <main className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Input Form */}
        <section className="lg:col-span-5 bg-card border border-card-border rounded-2xl p-6 md:p-8 flex flex-col gap-6 shadow-sm">
          <div className="border-b border-border pb-3">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <FileText className="w-5 h-5 text-pink-500" />
              SEO Information Form
            </h3>
            <p className="text-xs text-zinc-500 mt-1">Specify metadata content for website optimization.</p>
          </div>

          <div className="grid grid-cols-1 gap-5">
            {/* Website Name & URL */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400" htmlFor="websiteName">
                  Website Name <span className="text-pink-500">*</span>
                </label>
                <input
                  type="text"
                  id="websiteName"
                  name="websiteName"
                  value={formData.websiteName}
                  onChange={handleInputChange}
                  placeholder="e.g. Digital Heroes"
                  className="rounded-xl border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition-all placeholder:text-zinc-500"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400" htmlFor="websiteUrl">
                  Website URL <span className="text-pink-500">*</span>
                </label>
                <input
                  type="url"
                  id="websiteUrl"
                  name="websiteUrl"
                  value={formData.websiteUrl}
                  onChange={handleInputChange}
                  placeholder="e.g. https://digitalheroesco.com"
                  className={cn(
                    "rounded-xl border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition-all placeholder:text-zinc-500",
                    formData.websiteUrl && !isValidUrl(formData.websiteUrl) ? "border-rose-500/60 focus:ring-rose-500/10" : "border-border"
                  )}
                />
                {formData.websiteUrl && !isValidUrl(formData.websiteUrl) && (
                  <span className="text-[10px] text-rose-500 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> Please enter a valid URL
                  </span>
                )}
              </div>
            </div>

            {/* Page Title */}
            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400" htmlFor="pageTitle">
                  Page Title <span className="text-pink-500">*</span>
                </label>
                <span className={cn(
                  "text-[10px] font-semibold px-2 py-0.5 rounded-full",
                  formData.pageTitle.length >= 40 && formData.pageTitle.length <= 60
                    ? "bg-emerald-500/10 text-emerald-500"
                    : formData.pageTitle.length > 60
                    ? "bg-rose-500/10 text-rose-500"
                    : "bg-zinc-500/10 text-zinc-500"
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
                placeholder="e.g. Agency | Custom AI Apps"
                className="rounded-xl border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition-all placeholder:text-zinc-500"
              />
              <p className="text-[10px] text-zinc-400">
                Optimal length is 40–60 characters to fit search results layouts.
              </p>
            </div>

            {/* Meta Description */}
            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400" htmlFor="metaDescription">
                  Meta Description <span className="text-pink-500">*</span>
                </label>
                <span className={cn(
                  "text-[10px] font-semibold px-2 py-0.5 rounded-full",
                  formData.metaDescription.length >= 110 && formData.metaDescription.length <= 160
                    ? "bg-emerald-500/10 text-emerald-500"
                    : formData.metaDescription.length > 160
                    ? "bg-rose-500/10 text-rose-500"
                    : "bg-zinc-500/10 text-zinc-500"
                )}>
                  {formData.metaDescription.length} / 160 characters
                </span>
              </div>
              <textarea
                id="metaDescription"
                name="metaDescription"
                rows={3}
                value={formData.metaDescription}
                onChange={handleInputChange}
                placeholder="Brief summary of your web page content..."
                className="rounded-xl border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition-all placeholder:text-zinc-500 resize-none"
              />
              <p className="text-[10px] text-zinc-400">
                Optimal length is 110–160 characters for maximum CTR.
              </p>
            </div>

            {/* Keywords & Author */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400" htmlFor="keywords">
                  Keywords <span className="text-pink-500">*</span>
                </label>
                <input
                  type="text"
                  id="keywords"
                  name="keywords"
                  value={formData.keywords}
                  onChange={handleInputChange}
                  placeholder="comma, separated, tags"
                  className="rounded-xl border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition-all placeholder:text-zinc-500"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400" htmlFor="author">
                  Author
                </label>
                <input
                  type="text"
                  id="author"
                  name="author"
                  value={formData.author}
                  onChange={handleInputChange}
                  placeholder="e.g. Kiran Dekaliya"
                  className="rounded-xl border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition-all placeholder:text-zinc-500"
                />
              </div>
            </div>

            {/* Canonical URL & Org Name */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400" htmlFor="canonicalUrl">
                  Canonical URL
                </label>
                <input
                  type="url"
                  id="canonicalUrl"
                  name="canonicalUrl"
                  value={formData.canonicalUrl}
                  onChange={handleInputChange}
                  placeholder="e.g. https://digitalheroesco.com"
                  className={cn(
                    "rounded-xl border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition-all placeholder:text-zinc-500",
                    formData.canonicalUrl && !isValidUrl(formData.canonicalUrl) ? "border-rose-500/60 focus:ring-rose-500/10" : "border-border"
                  )}
                />
                {formData.canonicalUrl && !isValidUrl(formData.canonicalUrl) && (
                  <span className="text-[10px] text-rose-500 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> Invalid Canonical URL
                  </span>
                )}
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400" htmlFor="orgName">
                  Organization Name
                </label>
                <input
                  type="text"
                  id="orgName"
                  name="orgName"
                  value={formData.orgName}
                  onChange={handleInputChange}
                  placeholder="e.g. Digital Heroes"
                  className="rounded-xl border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition-all placeholder:text-zinc-500"
                />
              </div>
            </div>

            {/* Robots Directives */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400" htmlFor="robotsIndex">
                  Robots Index
                </label>
                <select
                  id="robotsIndex"
                  name="robotsIndex"
                  value={formData.robotsIndex}
                  onChange={handleInputChange}
                  className="rounded-xl border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition-all"
                >
                  <option value="index">index (Recommend)</option>
                  <option value="noindex">noindex</option>
                </select>
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400" htmlFor="robotsFollow">
                  Robots Follow
                </label>
                <select
                  id="robotsFollow"
                  name="robotsFollow"
                  value={formData.robotsFollow}
                  onChange={handleInputChange}
                  className="rounded-xl border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition-all"
                >
                  <option value="follow">follow (Recommend)</option>
                  <option value="nofollow">nofollow</option>
                </select>
              </div>
            </div>

            {/* OG Image URL & Twitter Card Type */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400" htmlFor="ogImageUrl">
                  Open Graph Image URL
                </label>
                <input
                  type="url"
                  id="ogImageUrl"
                  name="ogImageUrl"
                  value={formData.ogImageUrl}
                  onChange={handleInputChange}
                  placeholder="https://example.com/og-image.jpg"
                  className={cn(
                    "rounded-xl border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition-all placeholder:text-zinc-500",
                    formData.ogImageUrl && !isValidUrl(formData.ogImageUrl) ? "border-rose-500/60 focus:ring-rose-500/10" : "border-border"
                  )}
                />
                {formData.ogImageUrl && !isValidUrl(formData.ogImageUrl) && (
                  <span className="text-[10px] text-rose-500 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> Invalid Image URL
                  </span>
                )}
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400" htmlFor="twitterCard">
                  Twitter Card Type
                </label>
                <select
                  id="twitterCard"
                  name="twitterCard"
                  value={formData.twitterCard}
                  onChange={handleInputChange}
                  className="rounded-xl border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition-all"
                >
                  <option value="summary_large_image">summary_large_image (Large Card)</option>
                  <option value="summary">summary (Standard Card)</option>
                </select>
              </div>
            </div>

            {/* Validate/Submit Button */}
            <button
              type="button"
              onClick={handleForgeClick}
              disabled={isForging}
              className={cn(
                "w-full rounded-xl bg-primary text-primary-foreground font-semibold py-3 px-4 transition-all flex items-center justify-center gap-2.5 cursor-pointer mt-2 hover:opacity-90 active:scale-[0.98]",
                isForging && "opacity-85 pointer-events-none"
              )}
            >
              {isForging ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-inherit" />
                  Forging codes...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-inherit" />
                  Forge & Optimize Tags
                </>
              )}
            </button>
          </div>
        </section>

        {/* Right Column: Previews and Output Panel */}
        <section className="lg:col-span-7 flex flex-col gap-8">
          
          {/* visual SEO Previewer */}
          <div className="bg-card border border-card-border rounded-2xl p-6 shadow-sm flex flex-col gap-5">
            <div className="flex justify-between items-center border-b border-border pb-3 flex-wrap gap-3">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <Globe className="w-4.5 h-4.5 text-pink-500" />
                Live Search & Social Preview
              </h3>
              <div className="flex bg-muted p-1 rounded-xl gap-1">
                {(["google", "facebook", "twitter"] as const).map((prev) => (
                  <button
                    key={prev}
                    onClick={() => setActivePreview(prev)}
                    className={cn(
                      "text-xs px-3 py-1.5 rounded-lg font-semibold transition-all capitalize",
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
                <h4 className="text-[19px] leading-snug text-blue-800 dark:text-blue-800 hover:underline cursor-pointer font-medium truncate">
                  {formData.pageTitle || "Please specify Page Title"}
                </h4>
                <p className="text-[14px] text-zinc-700 leading-normal mt-1 max-w-[600px] break-words">
                  {formData.metaDescription || "Please specify a Meta Description. A solid description will summarize the page's contents and boost organic click-through rates."}
                </p>
              </div>
            )}

            {/* Facebook Preview Card */}
            {activePreview === "facebook" && (
              <div className="bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-md max-w-xl font-sans text-left">
                {/* Facebook post header */}
                <div className="p-3.5 flex items-center gap-2">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-pink-500 to-indigo-600 flex items-center justify-center text-white select-none">
                    <FacebookIcon className="w-4.5 h-4.5 text-white" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[13px] font-bold hover:underline cursor-pointer">
                      {formData.websiteName || "MetaForge AI"}
                    </span>
                    <span className="text-[11px] text-zinc-500 flex items-center gap-1 select-none">
                      1 hr ago · <Globe className="w-3 h-3" />
                    </span>
                  </div>
                </div>

                {/* Facebook text */}
                <p className="px-3.5 pb-3 text-[13px] leading-relaxed break-words">
                  {formData.metaDescription || "Please fill in the meta description."}
                </p>

                {/* Facebook card media */}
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

            {/* Twitter Preview Card */}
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

          {/* Output Panel with tabs */}
          <div className="bg-card border border-card-border rounded-2xl p-6 shadow-sm flex flex-col gap-5">
            <div className="flex justify-between items-center border-b border-border pb-3 flex-wrap gap-4">
              <div className="flex items-center gap-2">
                <Code className="w-5 h-5 text-pink-500" />
                <h3 className="text-sm font-bold">Output Code panel</h3>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleCopy}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-border bg-card hover:bg-accent flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  {copiedStates[activeTab] ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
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
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-border bg-card hover:bg-accent flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download
                </button>
              </div>
            </div>

            {/* Output code tabs */}
            <div className="overflow-x-auto w-full border-b border-border/80">
              <div className="flex gap-1 min-w-max pb-2.5">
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
                      "text-xs px-3.5 py-2 rounded-xl font-semibold transition-all border shrink-0 cursor-pointer",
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

            {/* Code Output Viewer */}
            <div className="relative">
              {isForging && (
                <div className="absolute inset-0 bg-zinc-950/80 backdrop-blur-sm rounded-lg flex items-center justify-center z-10 animate-fade-in">
                  <div className="flex flex-col items-center gap-2">
                    <RefreshCw className="w-8 h-8 text-pink-500 animate-spin" />
                    <span className="text-xs font-mono text-zinc-300">Forging SEO tags...</span>
                  </div>
                </div>
              )}
              <CodeViewer code={getActiveCode()} language={getActiveLanguage()} />
            </div>

            <div className="text-[11px] text-zinc-400 flex items-center gap-1.5 select-none bg-muted/40 p-2.5 rounded-xl border border-border/60">
              <Info className="w-3.5 h-3.5 text-pink-500 shrink-0" />
              <span>
                {activeTab === "seo" && "Place these tags in the <head> block of your website pages."}
                {activeTab === "og" && "Open Graph protocol allows pages to display as rich objects in social feeds."}
                {activeTab === "twitter" && "Twitter Cards attach rich photos and media details to tweets."}
                {activeTab === "robots" && "Save this output as robots.txt and upload it to your website root."}
                {activeTab === "sitemap" && "Save this as sitemap.xml to define the XML map search engines crawl."}
                {activeTab === "jsonld" && "JSON-LD schema structured data aids Google search query presentation."}
              </span>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-16 pt-8 pb-12 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex flex-col gap-1 text-center md:text-left">
          <p className="text-sm font-semibold">
            Built by <span className="text-pink-500">Kiran Dekaliya</span>
          </p>
          <p className="text-xs text-zinc-500 flex items-center justify-center md:justify-start gap-1">
            Email: <a href="mailto:kiran@digitalheroesco.com" className="hover:text-pink-500 transition-colors">kiran@digitalheroesco.com</a>
          </p>
        </div>
        
        {/* Built for Digital Heroes button */}
        <div className="flex flex-col items-center md:items-end gap-3">
          <a
            href="https://digitalheroesco.com"
            target="_blank"
            rel="noopener noreferrer"
            className="group px-6 py-2.5 text-sm font-bold rounded-full bg-foreground text-background hover:bg-neutral-800 dark:hover:bg-zinc-200 transition-all flex items-center gap-2 shadow-md cursor-pointer"
          >
            Built for Digital Heroes
            <ExternalLink className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 text-inherit" />
          </a>
          <span className="text-[10px] text-zinc-400 flex items-center gap-1">
            Made with <Heart className="w-3 h-3 text-rose-500 fill-rose-500 animate-pulse" /> for digital builders
          </span>
        </div>
      </footer>
    </div>
  );
}
