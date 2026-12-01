/**
 * Light list of the free tools for site navigation (footer). Kept small so
 * every page doesn't ship the full tool copy. lib/free-tools.test.mjs checks
 * it matches lib/free-tools/tools.ts.
 */
export const freeToolNav: { slug: string; name: string; tools: { slug: string; name: string }[] }[] = [
  {
    slug: "image",
    name: "Image tools",
    tools: [
      { slug: "social-image-resizer", name: "Social Image Resizer" },
      { slug: "background-remover", name: "Background Remover" },
      { slug: "image-compressor", name: "Image Compressor" },
      { slug: "image-converter", name: "Image Converter" },
      { slug: "image-cropper", name: "Image Cropper" },
      { slug: "watermark-image", name: "Image Watermark" },
      { slug: "quote-card-maker", name: "Quote Card Maker" },
      { slug: "carousel-splitter", name: "Carousel Splitter" },
      { slug: "instagram-grid-maker", name: "Instagram Grid Maker" },
      { slug: "meme-generator", name: "Meme Generator" },
      { slug: "mockup-generator", name: "Mockup Generator" },
    ],
  },
  {
    slug: "design",
    name: "Design and brand",
    tools: [
      { slug: "youtube-thumbnail-maker", name: "YouTube Thumbnail Maker" },
      { slug: "color-palette-from-image", name: "Color Palette Extractor" },
      { slug: "qr-code-generator", name: "QR Code Generator" },
      { slug: "youtube-thumbnail-downloader", name: "YouTube Thumbnail Downloader" },
    ],
  },
  {
    slug: "video",
    name: "Video and audio",
    tools: [
      { slug: "video-compressor", name: "Video Compressor" },
      { slug: "video-resizer", name: "Video Resizer" },
      { slug: "video-trimmer", name: "Video Trimmer" },
      { slug: "video-to-gif", name: "Video to GIF" },
      { slug: "video-to-mp3", name: "Video to MP3" },
      { slug: "add-text-to-video", name: "Add Text to Video" },
      { slug: "text-to-speech", name: "Text to Speech" },
    ],
  },
  {
    slug: "pdf",
    name: "PDF tools",
    tools: [
      { slug: "merge-pdf", name: "Merge PDF" },
      { slug: "split-pdf", name: "Split PDF" },
      { slug: "organize-pdf", name: "Rotate and Organize PDF" },
      { slug: "jpg-to-pdf", name: "JPG to PDF" },
      { slug: "pdf-to-jpg", name: "PDF to JPG" },
      { slug: "sign-pdf", name: "Sign PDF" },
      { slug: "watermark-pdf", name: "PDF Watermark and Page Numbers" },
      { slug: "compress-pdf", name: "Compress PDF" },
      { slug: "pdf-to-word", name: "PDF to Word" },
    ],
  },
  {
    slug: "text",
    name: "Text and captions",
    tools: [
      { slug: "fancy-font-generator", name: "Fancy Font Generator" },
      { slug: "linkedin-text-formatter", name: "LinkedIn Text Formatter" },
      { slug: "instagram-line-break", name: "Instagram Line Break Generator" },
      { slug: "character-counter", name: "Social Media Character Counter" },
      { slug: "headline-analyzer", name: "Headline Analyzer" },
      { slug: "email-subject-line-tester", name: "Email Subject Line Tester" },
    ],
  },
  {
    slug: "links",
    name: "Links and profiles",
    tools: [
      { slug: "utm-builder", name: "UTM Builder" },
      { slug: "link-in-bio", name: "Link in Bio" },
      { slug: "whatsapp-link-generator", name: "WhatsApp Link Generator" },
      { slug: "email-signature-generator", name: "Email Signature Generator" },
      { slug: "open-graph-checker", name: "Open Graph Checker" },
      { slug: "seo-checker", name: "Website SEO Checker" },
    ],
  },
  {
    slug: "calculators",
    name: "Calculators",
    tools: [
      { slug: "engagement-rate-calculator", name: "Engagement Rate Calculator" },
      { slug: "influencer-rate-calculator", name: "Influencer Rate Calculator" },
      { slug: "roas-calculator", name: "ROAS and ROI Calculator" },
      { slug: "ad-cost-calculator", name: "CPM, CPC and CPA Calculator" },
      { slug: "youtube-money-calculator", name: "YouTube and TikTok Earnings Calculator" },
    ],
  },
  {
    slug: "planners",
    name: "Planners",
    tools: [
      { slug: "content-calendar", name: "Content Calendar" },
      { slug: "best-time-to-post", name: "Best Time to Post and Social Media Holidays" },
    ],
  },
];
