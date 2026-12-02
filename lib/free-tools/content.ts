/**
 * Use cases, competitor comparisons and the changelog for /tools.
 * Prose here is page copy: scripts/translate-i18n.mjs reads this module.
 */

export type FreeToolUseCase = {
  slug: string;
  name: string;
  title: string;
  description: string;
  intro: string;
  tools: string[];
  workflow: { title: string; description: string }[];
  faq: { question: string; answer: string }[];
};

export const freeToolUseCases: FreeToolUseCase[] = [
  {
    slug: "small-business",
    name: "Small businesses",
    title: "Free marketing tools for small businesses",
    description: "The free tools a small business needs to look professional online, from QR codes and email signatures to post graphics and ROAS.",
    intro: "Small teams wear every hat. These tools cover the everyday jobs: a QR code for the counter, a WhatsApp link for customers, a signature that looks the part, and images sized for every channel, all free and without sign-up.",
    tools: ["qr-code-generator", "whatsapp-link-generator", "email-signature-generator", "social-image-resizer", "quote-card-maker", "roas-calculator", "seo-checker", "sign-pdf"],
    workflow: [
      { title: "Get found", description: "Check your website with the SEO checker and fix the red items first." },
      { title: "Make it easy to reach you", description: "Add a WhatsApp link and QR code to your bio, website and printed material." },
      { title: "Post consistently", description: "Turn tips and reviews into quote cards and resize them for each platform." },
    ],
    faq: [
      { question: "Are these tools really free for commercial use?", answer: "Yes. Everything you make is yours to use commercially, with no watermark." },
      { question: "Do I need to create an account?", answer: "No. Every tool works without an account." },
    ],
  },
  {
    slug: "content-creators",
    name: "Content creators",
    title: "Free tools for content creators",
    description: "Free creator tools: fancy fonts for bios, link in bio, carousel splitter, thumbnail maker, sponsorship rate and earnings calculators.",
    intro: "Creators need to move fast and look sharp on every platform. Format your bio, build a link-in-bio page, design thumbnails, cut carousels and know what to charge brands, without paying for five subscriptions.",
    tools: ["fancy-font-generator", "link-in-bio", "youtube-thumbnail-maker", "carousel-splitter", "video-resizer", "influencer-rate-calculator", "youtube-money-calculator", "engagement-rate-calculator"],
    workflow: [
      { title: "Polish your profile", description: "Style your bio with the fancy font generator and set up a free link-in-bio page." },
      { title: "Repurpose every video", description: "Resize landscape clips to 9:16 and design a thumbnail for the long version." },
      { title: "Price your work", description: "Calculate your engagement rate, then estimate a fair sponsorship rate." },
    ],
    faq: [
      { question: "Is the link-in-bio page really free forever?", answer: "Yes. The page is stored inside its own link and can also be downloaded as HTML." },
      { question: "Do the video tools add a watermark?", answer: "No." },
    ],
  },
  {
    slug: "social-media-managers",
    name: "Social media managers",
    title: "Free tools for social media managers",
    description: "Character counter, line break generator, content calendar, best time to post, UTM builder and image resizer for social media managers.",
    intro: "Managing several accounts means checking limits, sizes and timing all day. Keep these tools open in one tab: check every caption against every platform, plan the month, and tag links so you can prove results.",
    tools: ["character-counter", "instagram-line-break", "content-calendar", "best-time-to-post", "utm-builder", "social-image-resizer", "instagram-grid-maker", "engagement-rate-calculator"],
    workflow: [
      { title: "Plan", description: "Map the month in the content calendar and add social media holidays." },
      { title: "Prepare", description: "Check caption lengths, keep line breaks and resize images for each channel." },
      { title: "Measure", description: "Tag every link with UTMs and report engagement rate by reach." },
    ],
    faq: [
      { question: "Can I share the content calendar with my team?", answer: "Export it to CSV and import it into a shared sheet. In Genit, calendars are shared with your team automatically." },
      { question: "Are the posting times based on my account?", answer: "No, they are general starting points. Compare them with your own analytics." },
    ],
  },
  {
    slug: "marketing-agencies",
    name: "Marketing agencies",
    title: "Free tools for marketing agencies",
    description: "Free audits and calculators for agencies: SEO checker, Open Graph checker, ROAS, CPM and CPA calculators, PDF tools and mockups.",
    intro: "Win the pitch and run the account with free tools. Audit a prospect's site in seconds, model ad budgets in front of the client, mock up deliverables and send signed, watermarked proposals.",
    tools: ["seo-checker", "open-graph-checker", "roas-calculator", "ad-cost-calculator", "mockup-generator", "watermark-pdf", "sign-pdf", "merge-pdf"],
    workflow: [
      { title: "Audit", description: "Run the SEO and Open Graph checkers on the prospect's key pages." },
      { title: "Forecast", description: "Model spend, CPA and break-even ROAS with the client." },
      { title: "Propose", description: "Merge your deck and case studies, watermark DRAFT, and sign." },
    ],
    faq: [
      { question: "Can I use these tools for client work?", answer: "Yes, for any commercial use." },
      { question: "Is client data uploaded?", answer: "PDFs and images are processed in your browser. The two URL checkers only fetch public pages." },
    ],
  },
  {
    slug: "ecommerce-sellers",
    name: "E-commerce sellers",
    title: "Free product photo tools for online stores",
    description: "Remove backgrounds, compress product photos, convert HEIC, make mockups and calculate ROAS, free for Shopify, Etsy and Amazon sellers.",
    intro: "Clean product images and profitable ads decide whether a store grows. Remove backgrounds, compress photos for fast pages, convert iPhone pictures and check your ads are profitable.",
    tools: ["background-remover", "image-compressor", "image-converter", "mockup-generator", "watermark-image", "roas-calculator", "qr-code-generator", "utm-builder"],
    workflow: [
      { title: "Shoot and clean up", description: "Convert iPhone HEIC photos and remove backgrounds for a clean catalog." },
      { title: "Speed up your store", description: "Compress images to WebP to make product pages load faster." },
      { title: "Advertise profitably", description: "Find your break-even ROAS before scaling ad spend." },
    ],
    faq: [
      { question: "Can I remove backgrounds in bulk?", answer: "This free tool processes one image at a time. Genit can create product shots in batches." },
      { question: "What image format is best for product pages?", answer: "WebP is usually the smallest at the same quality." },
    ],
  },
  {
    slug: "students-and-office",
    name: "Students and office work",
    title: "Free PDF tools for students and office work",
    description: "Merge, split, compress, sign and convert PDFs to Word or images, free and without uploading your documents.",
    intro: "Assignments, contracts and forms always seem to need one more PDF step. Merge, split, compress, sign and convert files privately in your browser, without uploading anything.",
    tools: ["merge-pdf", "split-pdf", "compress-pdf", "pdf-to-word", "jpg-to-pdf", "pdf-to-jpg", "sign-pdf", "organize-pdf"],
    workflow: [
      { title: "Collect", description: "Turn photos of pages into a PDF and merge them with your other files." },
      { title: "Tidy", description: "Rotate, reorder or remove pages and compress the result for email." },
      { title: "Finish", description: "Sign it, or convert it to Word to keep editing." },
    ],
    faq: [
      { question: "Are my documents private?", answer: "Yes. PDF tools run in your browser, so files never leave your device." },
      { question: "Is there a limit on files?", answer: "No fixed limit; it depends on your device's memory." },
    ],
  },
  {
    slug: "youtubers",
    name: "YouTubers",
    title: "Free tools for YouTubers",
    description: "Thumbnail maker and downloader, earnings calculator, video compressor, trimmer, GIF maker and headline analyzer for YouTube creators.",
    intro: "From title to thumbnail to clips, these free tools cover the work around every upload, and they tell you what a channel can earn.",
    tools: ["youtube-thumbnail-maker", "youtube-thumbnail-downloader", "youtube-money-calculator", "headline-analyzer", "video-compressor", "video-trimmer", "video-to-gif", "video-resizer"],
    workflow: [
      { title: "Package", description: "Score your title and design a 1280 × 720 thumbnail." },
      { title: "Clip", description: "Trim highlights and resize them to 9:16 for Shorts." },
      { title: "Forecast", description: "Estimate revenue by niche and audience region." },
    ],
    faq: [
      { question: "Can I download YouTube videos here?", answer: "No. Downloading videos breaks YouTube's terms. The tools work with your own video files." },
      { question: "Does the thumbnail maker add a watermark?", answer: "No." },
    ],
  },
  {
    slug: "freelancers",
    name: "Freelancers",
    title: "Free tools for freelancers",
    description: "Sign contracts, watermark drafts, build an email signature and link-in-bio portfolio, and mock up your work for clients, free.",
    intro: "Look established from day one. Present work in mockups, protect drafts with watermarks, sign contracts and send clients somewhere professional.",
    tools: ["sign-pdf", "watermark-pdf", "watermark-image", "email-signature-generator", "link-in-bio", "mockup-generator", "merge-pdf", "qr-code-generator"],
    workflow: [
      { title: "Present", description: "Show designs and sites inside device mockups." },
      { title: "Protect", description: "Watermark previews until the invoice is paid." },
      { title: "Close", description: "Merge the proposal and contract, then sign." },
    ],
    faq: [
      { question: "Can I sign client contracts?", answer: "Yes. A simple electronic signature is fine for most freelance agreements; check local rules for regulated documents." },
      { question: "Do I need design software?", answer: "No, everything works in the browser." },
    ],
  },
];

export const getFreeToolUseCase = (slug: string) =>
  freeToolUseCases.find((item) => item.slug === slug);

export type FreeToolComparison = {
  slug: string;
  competitor: string;
  title: string;
  description: string;
  summary: string;
  /** Genit tool slugs that overlap with the competitor. */
  tools: string[];
  rows: { label: string; genit: string; competitor: string }[];
  competitorStrengths: string[];
  genitStrengths: string[];
  verdict: string;
};

export const comparisonsReviewed = "December 2026";
/** Same date for machines (sitemap, structured data). Update both together. */
export const comparisonsReviewedOn = "2026-12-01";

export const freeToolComparisons: FreeToolComparison[] = [
  {
    slug: "ilovepdf",
    competitor: "iLovePDF",
    title: "Genit free PDF tools vs iLovePDF",
    description: "Compare Genit's free PDF tools with iLovePDF: where files are processed, sign-up, limits and features.",
    summary: "iLovePDF is a mature, full-featured PDF suite that processes files on its servers. Genit's PDF tools run in your browser, so documents never leave your device, and they connect to a marketing platform.",
    tools: ["merge-pdf", "split-pdf", "compress-pdf", "pdf-to-word", "sign-pdf", "organize-pdf"],
    rows: [
      { label: "Where files are processed", genit: "In your browser", competitor: "On iLovePDF's servers" },
      { label: "Account required for basic use", genit: "No", competitor: "No" },
      { label: "Merge, split, rotate, sign", genit: "Yes", competitor: "Yes" },
      { label: "OCR for scanned PDFs", genit: "No", competitor: "Yes (paid tiers)" },
      { label: "Office formats to PDF", genit: "No", competitor: "Yes" },
      { label: "Marketing tools in the same place", genit: "Yes", competitor: "No" },
    ],
    competitorStrengths: ["More PDF features, including OCR and Office conversions", "Desktop and mobile apps", "Higher-fidelity PDF to Word for complex layouts"],
    genitStrengths: ["Files never leave your device", "No waiting for large uploads", "Sits beside 40+ marketing tools and Genit's AI platform"],
    verdict: "Choose iLovePDF for OCR and complex conversions. Choose Genit when privacy matters or you also need marketing tools.",
  },
  {
    slug: "smallpdf",
    competitor: "Smallpdf",
    title: "Genit free PDF tools vs Smallpdf",
    description: "Genit vs Smallpdf for merging, compressing, signing and converting PDFs: privacy, limits and features compared.",
    summary: "Smallpdf is a polished PDF platform with a paid plan for unlimited use. Genit's PDF tools are free without task limits because they run on your own device.",
    tools: ["merge-pdf", "compress-pdf", "sign-pdf", "pdf-to-word", "jpg-to-pdf", "pdf-to-jpg"],
    rows: [
      { label: "Where files are processed", genit: "In your browser", competitor: "On Smallpdf's servers" },
      { label: "Free usage limits", genit: "None", competitor: "Limited on the free plan" },
      { label: "E-signature workflows (send for signature)", genit: "No", competitor: "Yes (paid)" },
      { label: "PDF editing of existing text", genit: "No", competitor: "Yes (paid)" },
      { label: "Price", genit: "Free", competitor: "Free tier, paid Pro" },
    ],
    competitorStrengths: ["Request signatures from others", "Edit text inside PDFs", "Integrations with cloud drives"],
    genitStrengths: ["No daily task cap", "Private by design", "No account needed"],
    verdict: "Smallpdf suits teams that need signature workflows. Genit is the quick, private, free option for everyday PDF jobs.",
  },
  {
    slug: "canva",
    competitor: "Canva",
    title: "Genit free tools vs Canva",
    description: "Genit's free image and social tools compared with Canva: speed, sign-up, templates and AI.",
    summary: "Canva is a complete design editor with a huge template library. Genit's free tools are single-purpose and need no account, and Genit's AI platform creates and publishes content for you.",
    tools: ["social-image-resizer", "quote-card-maker", "youtube-thumbnail-maker", "mockup-generator", "background-remover", "qr-code-generator"],
    rows: [
      { label: "Account required", genit: "No", competitor: "Yes" },
      { label: "Design editor with templates", genit: "Simple templates per tool", competitor: "Full editor, large library" },
      { label: "Background removal", genit: "Free, in your browser", competitor: "Paid plan" },
      { label: "Publishing and scheduling", genit: "In Genit", competitor: "Yes" },
      { label: "Autonomous AI marketing agents", genit: "Yes, in Genit", competitor: "No" },
    ],
    competitorStrengths: ["Far larger template and stock library", "Real-time team design collaboration", "Print products"],
    genitStrengths: ["Zero sign-up for quick jobs", "Free background removal", "AI agents that plan, create and publish campaigns"],
    verdict: "Use Canva for detailed design work. Use Genit's free tools for quick jobs and Genit's platform to run the marketing itself.",
  },
  {
    slug: "remove-bg",
    competitor: "remove.bg",
    title: "Genit background remover vs remove.bg",
    description: "Compare Genit's free background remover with remove.bg: privacy, resolution, price and quality.",
    summary: "remove.bg is a specialist with excellent edge quality and an API. Genit's remover runs an open-source model on your device, which is free and private but slower on the first run.",
    tools: ["background-remover"],
    rows: [
      { label: "Where images are processed", genit: "On your device", competitor: "On remove.bg's servers" },
      { label: "Full-resolution download", genit: "Free", competitor: "Uses credits" },
      { label: "Hair and fine-edge quality", genit: "Good", competitor: "Excellent" },
      { label: "Bulk and API", genit: "No", competitor: "Yes" },
    ],
    competitorStrengths: ["Best-in-class edges", "API and bulk processing", "Plugins for design apps"],
    genitStrengths: ["Free full-resolution output", "Images never leave your device", "No account"],
    verdict: "remove.bg wins on edge quality and automation. Genit wins on cost and privacy for everyday cut-outs.",
  },
  {
    slug: "linktree",
    competitor: "Linktree",
    title: "Genit link in bio vs Linktree",
    description: "A free Linktree alternative: compare Genit's link-in-bio page with Linktree on price, branding, analytics and hosting.",
    summary: "Linktree is a hosted link-in-bio service with analytics and commerce features. Genit's link-in-bio builder makes a free page without an account that you can also download and host yourself.",
    tools: ["link-in-bio", "qr-code-generator", "utm-builder"],
    rows: [
      { label: "Account required", genit: "No", competitor: "Yes" },
      { label: "Self-hosting (HTML download)", genit: "Yes", competitor: "No" },
      { label: "Built-in click analytics", genit: "Use UTM links", competitor: "Yes" },
      { label: "Commerce and payments", genit: "No", competitor: "Yes" },
    ],
    competitorStrengths: ["Analytics dashboard", "Commerce, email capture and integrations", "Custom usernames"],
    genitStrengths: ["No account", "Own your page as an HTML file", "Pairs with UTM builder and QR codes"],
    verdict: "Pick Linktree for built-in analytics and selling. Pick Genit for a free page you fully own.",
  },
  {
    slug: "kapwing",
    competitor: "Kapwing",
    title: "Genit free video tools vs Kapwing",
    description: "Compress, resize, trim and convert video: Genit's free browser tools compared with Kapwing's online editor.",
    summary: "Kapwing is a collaborative online video editor. Genit's video tools each do one job on your own device, with no upload and no watermark.",
    tools: ["video-compressor", "video-resizer", "video-trimmer", "video-to-gif", "add-text-to-video", "video-to-mp3"],
    rows: [
      { label: "Where video is processed", genit: "In your browser", competitor: "In Kapwing's cloud" },
      { label: "Upload wait", genit: "None", competitor: "Yes" },
      { label: "Full timeline editor", genit: "No", competitor: "Yes" },
      { label: "AI subtitles", genit: "In Genit (paid)", competitor: "Yes" },
    ],
    competitorStrengths: ["Full multi-track editor", "Team collaboration", "Auto-subtitles and AI features"],
    genitStrengths: ["No upload for large files", "No account, no watermark", "Fast single-purpose tools"],
    verdict: "Kapwing for editing projects; Genit for quick conversions without uploading.",
  },
  {
    slug: "adobe-express",
    competitor: "Adobe Express",
    title: "Genit free tools vs Adobe Express quick actions",
    description: "Genit's free image, video and PDF tools compared with Adobe Express quick actions.",
    summary: "Adobe Express offers many quick actions inside a design app that needs an Adobe account. Genit's free tools work instantly without signing in.",
    tools: ["image-converter", "image-cropper", "video-to-gif", "video-resizer", "merge-pdf", "qr-code-generator"],
    rows: [
      { label: "Account required", genit: "No", competitor: "Yes" },
      { label: "Where files are processed", genit: "In your browser", competitor: "Adobe's cloud" },
      { label: "Templates and stock", genit: "Basic", competitor: "Large library" },
      { label: "AI marketing agents", genit: "Yes, in Genit", competitor: "No" },
    ],
    competitorStrengths: ["Adobe Fonts and stock", "Brand kits across Adobe apps", "Rich editor"],
    genitStrengths: ["Instant, no sign-in", "Private processing", "Marketing automation behind the tools"],
    verdict: "Adobe Express fits Creative Cloud users. Genit fits anyone who wants a quick result now.",
  },
  {
    slug: "cloudconvert",
    competitor: "CloudConvert",
    title: "Genit file converters vs CloudConvert",
    description: "Image, video and PDF conversion compared: Genit's in-browser converters vs CloudConvert.",
    summary: "CloudConvert supports a very wide range of formats and an API, processing files on its servers. Genit covers the most common marketing conversions on your own device.",
    tools: ["image-converter", "video-to-mp3", "video-to-gif", "pdf-to-word", "jpg-to-pdf", "pdf-to-jpg"],
    rows: [
      { label: "Number of formats", genit: "Common image, video and PDF formats", competitor: "Hundreds" },
      { label: "Where files are processed", genit: "In your browser", competitor: "On CloudConvert's servers" },
      { label: "Free daily limit", genit: "None", competitor: "Limited conversions" },
      { label: "API", genit: "No", competitor: "Yes" },
    ],
    competitorStrengths: ["Huge format support", "API and automation", "High-fidelity document conversion"],
    genitStrengths: ["No conversion cap", "Private", "No account"],
    verdict: "Use CloudConvert for unusual formats and automation. Use Genit for common conversions you want to keep private.",
  },
  {
    slug: "hubspot-free-tools",
    competitor: "HubSpot free tools",
    title: "Genit free tools vs HubSpot free tools",
    description: "Email signature, website grader and marketing calculators: Genit's free tools compared with HubSpot's free tools.",
    summary: "HubSpot offers free tools such as an email signature generator and website grader that lead into its CRM. Genit's tools cover similar jobs plus image, video and PDF work, and lead into an AI marketing platform.",
    tools: ["email-signature-generator", "seo-checker", "roas-calculator", "utm-builder", "headline-analyzer"],
    rows: [
      { label: "Email signature generator", genit: "Yes", competitor: "Yes" },
      { label: "Website grader", genit: "On-page SEO checker", competitor: "Website Grader" },
      { label: "Image, video and PDF tools", genit: "Yes", competitor: "Limited" },
      { label: "Free CRM", genit: "No", competitor: "Yes" },
    ],
    competitorStrengths: ["Free CRM", "Large education library", "Performance grading in its website grader"],
    genitStrengths: ["50 tools in one place", "Media and PDF tools", "AI agents that execute marketing work"],
    verdict: "HubSpot fits teams centered on a CRM. Genit fits teams that want content and campaigns done for them.",
  },
  {
    slug: "hootsuite-free-tools",
    competitor: "Hootsuite free tools",
    title: "Genit free tools vs Hootsuite free tools",
    description: "Social media calculators, planners and formatters: Genit's free tools compared with Hootsuite's free tools.",
    summary: "Hootsuite publishes free social media tools, many of them AI writers that lead into its scheduler. Genit's free tools are non-AI utilities with no usage limits, leading into Genit's AI agents and scheduler.",
    tools: ["engagement-rate-calculator", "content-calendar", "best-time-to-post", "character-counter", "instagram-line-break", "fancy-font-generator"],
    rows: [
      { label: "AI caption generators", genit: "In Genit (paid)", competitor: "Yes, free with limits" },
      { label: "Calculators and planners", genit: "Yes", competitor: "Some" },
      { label: "Image, video and PDF tools", genit: "Yes", competitor: "Limited" },
      { label: "Scheduling", genit: "In Genit", competitor: "In Hootsuite" },
    ],
    competitorStrengths: ["Free AI writing tools", "Mature enterprise scheduler", "Social listening"],
    genitStrengths: ["Unlimited utilities", "Media tools in the same place", "Autonomous AI marketing agents"],
    verdict: "Both lead into a scheduler. Genit adds a full creative toolkit and agents that do the work.",
  },
];

export const getFreeToolComparison = (slug: string) =>
  freeToolComparisons.find((item) => item.slug === slug);

export type FreeToolChange = {
  date: string;
  version: string;
  title: string;
  summary: string;
  items: { type: "new" | "improved" | "fixed"; text: string }[];
};

export const freeToolChangelog: FreeToolChange[] = [
  {
    date: "2026-12-01",
    version: "1.0",
    title: "50 free tools launch",
    summary: "Genit Free Tools launched with 50 tools for images, video, PDFs, captions, links, calculators and planning. None of them use AI credits.",
    items: [
      { type: "new", text: "11 image tools, including a background remover that runs on your device" },
      { type: "new", text: "Video compressor, resizer, trimmer, GIF and MP3 converters powered by WebAssembly" },
      { type: "new", text: "9 PDF tools that never upload your documents" },
      { type: "new", text: "Text, link, calculator and planning tools for social media and marketing" },
      { type: "new", text: "Use case guides and honest comparisons with popular alternatives" },
      { type: "new", text: "Every tool available in English, Spanish and French" },
    ],
  },
];

/**
 * Interface copy that reaches the translator through variables (section
 * titles, check results, server messages), listed so the i18n script finds it.
 */
export const freeToolsInterfaceCopy = [
  "Runs in your browser",
  "Public URLs only",
  "Compress video",
  "Resize video",
  "Trim video",
  "Create GIF",
  "Extract MP3",
  "Add to video",
  "Mon–Fri",
  "Mon–Thu",
  "Tue–Thu",
  "Sat–Sun",
  "Thu–Sun",
  "Fri–Sun",
  "Choose a preset…",
  "A simple workflow",
  "Above the typical range",
  "Add <meta charset=\"utf-8\">.",
  "Add <meta name=\"twitter:card\" content=\"summary_large_image\">.",
  "Add <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">.",
  "Add a 120\u2013160 character description that makes people click.",
  "Add a canonical link to avoid duplicate content.",
  "Add a favicon so your brand shows in tabs and search results.",
  "Add a lang attribute, such as <html lang=\"en\">.",
  "Add og:title, og:description and og:image for social sharing.",
  "All",
  "Awareness",
  "Background removal failed.",
  "Below the typical range",
  "Break content into sections with H2 headings.",
  "Canonical tag",
  "Changelog",
  "Character set",
  "Company",
  "Comparisons",
  "Content length",
  "Creative",
  "Culture",
  "Describe every meaningful image with alt text.",
  "Email",
  "Enter a valid URL.",
  "Favicon",
  "Features",
  "Fixed",
  "Found",
  "Free",
  "Free tools",
  "Free tools by use case",
  "Full name",
  "Fun",
  "General",
  "Genit tools in this comparison",
  "Global",
  "HTML size",
  "HTTPS",
  "How Genit compares",
  "How to use it",
  "How-to / question",
  "Image alt text",
  "Improved",
  "Indexable",
  "Job title",
  "Language declared",
  "Link to related pages on your site.",
  "Links",
  "Links with credentials can't be checked.",
  "List",
  "Make sure the page returns status 200.",
  "Marketing",
  "Merge tag found",
  "Meta description",
  "Missing",
  "Mobile viewport",
  "New",
  "None found",
  "Not declared",
  "Not secure",
  "OK",
  "One H1 heading",
  "Only http and https links can be checked.",
  "Only public websites can be checked.",
  "Only qualified views of videos over one minute count.",
  "Open Graph tags",
  "Other use cases",
  "Page responds",
  "Pages with more helpful content tend to rank better; aim for 300+ words.",
  "Phone",
  "Present",
  "Question",
  "Questions",
  "RPM is what creators earn per 1,000 views after YouTube's share.",
  "Reduce inline scripts and styles.",
  "Related free tools",
  "Remove noindex if you want this page in search results.",
  "Response time",
  "Retail",
  "Secure",
  "Serve the page over HTTPS.",
  "Shorts revenue comes from a shared pool, so RPM is much lower.",
  "Side by side",
  "Some caps",
  "Speed up the server response with caching or a CDN.",
  "Structured data",
  "Subheadings",
  "That link isn't a web page.",
  "That port isn't allowed.",
  "That website couldn't be found.",
  "The page couldn't be checked.",
  "The verdict",
  "The website didn't respond in time.",
  "This PDF is password-protected. Remove the password and try again.",
  "This campaign is above break-even.",
  "This campaign is below break-even. Lower costs or raise conversion before scaling.",
  "This file couldn't be read as a PDF.",
  "Title tag",
  "Too many checks. Try again in a minute.",
  "Too many redirects.",
  "Try adding the first name",
  "Twitter card",
  "Use cases",
  "Website",
  "Where each one wins",
  "Who uses it",
  "Within the typical range",
  "Write a unique title of 30\u201360 characters with your main keyword.",
  "Yes",
  "Your free tool kit",
  "followers",
  "impressions",
  "reach",
];
