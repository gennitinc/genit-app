"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import { useT } from "./ui";

function Loading() {
  const t = useT();
  return (
    <div className='flex min-h-[320px] items-center justify-center rounded-2xl border border-neutral-200 text-sm text-neutral-500 dark:border-neutral-800'>
      {t("Loading tool…")}
    </div>
  );
}

// Each tool group is its own chunk, loaded only on that tool's page. The
// tools run in the browser, so they are never server-rendered.
const load = <M,>(loader: () => Promise<M>, pick: (m: M) => ComponentType) =>
  dynamic(() => loader().then(pick), { ssr: false, loading: Loading });

const image = () => import("./tools/image-tools");
const design = () => import("./tools/design-tools");
const video = () => import("./tools/video-tools");
const pdf = () => import("./tools/pdf-tools");
const text = () => import("./tools/text-tools");
const links = () => import("./tools/link-tools");
const calc = () => import("./tools/calculator-tools");
const plan = () => import("./tools/planner-tools");

export const toolComponents: Record<string, ComponentType> = {
  "social-image-resizer": load(image, (m) => m.SocialImageResizer),
  "background-remover": load(image, (m) => m.BackgroundRemover),
  "image-compressor": load(image, (m) => m.ImageCompressor),
  "image-converter": load(image, (m) => m.ImageConverter),
  "image-cropper": load(image, (m) => m.ImageCropper),
  "watermark-image": load(image, (m) => m.WatermarkImage),
  "quote-card-maker": load(image, (m) => m.QuoteCardMaker),
  "carousel-splitter": load(image, (m) => m.CarouselSplitter),
  "instagram-grid-maker": load(image, (m) => m.InstagramGridMaker),
  "meme-generator": load(image, (m) => m.MemeGenerator),
  "mockup-generator": load(image, (m) => m.MockupGenerator),
  "youtube-thumbnail-maker": load(design, (m) => m.YouTubeThumbnailMaker),
  "color-palette-from-image": load(design, (m) => m.ColorPaletteExtractor),
  "qr-code-generator": load(design, (m) => m.QrCodeGenerator),
  "youtube-thumbnail-downloader": load(design, (m) => m.YouTubeThumbnailDownloader),
  "video-compressor": load(video, (m) => m.VideoCompressor),
  "video-resizer": load(video, (m) => m.VideoResizer),
  "video-trimmer": load(video, (m) => m.VideoTrimmer),
  "video-to-gif": load(video, (m) => m.VideoToGif),
  "video-to-mp3": load(video, (m) => m.VideoToMp3),
  "add-text-to-video": load(video, (m) => m.AddTextToVideo),
  "text-to-speech": load(video, (m) => m.TextToSpeech),
  "merge-pdf": load(pdf, (m) => m.MergePdf),
  "split-pdf": load(pdf, (m) => m.SplitPdf),
  "organize-pdf": load(pdf, (m) => m.OrganizePdf),
  "jpg-to-pdf": load(pdf, (m) => m.JpgToPdf),
  "pdf-to-jpg": load(pdf, (m) => m.PdfToJpg),
  "sign-pdf": load(pdf, (m) => m.SignPdf),
  "watermark-pdf": load(pdf, (m) => m.WatermarkPdf),
  "compress-pdf": load(pdf, (m) => m.CompressPdf),
  "pdf-to-word": load(pdf, (m) => m.PdfToWord),
  "fancy-font-generator": load(text, (m) => m.FancyFontGenerator),
  "linkedin-text-formatter": load(text, (m) => m.LinkedInTextFormatter),
  "instagram-line-break": load(text, (m) => m.InstagramLineBreak),
  "character-counter": load(text, (m) => m.CharacterCounter),
  "headline-analyzer": load(text, (m) => m.HeadlineAnalyzer),
  "email-subject-line-tester": load(text, (m) => m.EmailSubjectLineTester),
  "utm-builder": load(links, (m) => m.UtmBuilder),
  "link-in-bio": load(links, (m) => m.LinkInBioBuilder),
  "whatsapp-link-generator": load(links, (m) => m.WhatsAppLinkGenerator),
  "email-signature-generator": load(links, (m) => m.EmailSignatureGenerator),
  "open-graph-checker": load(links, (m) => m.OpenGraphChecker),
  "seo-checker": load(links, (m) => m.SeoChecker),
  "engagement-rate-calculator": load(calc, (m) => m.EngagementRateCalculator),
  "influencer-rate-calculator": load(calc, (m) => m.InfluencerRateCalculator),
  "roas-calculator": load(calc, (m) => m.RoasCalculator),
  "ad-cost-calculator": load(calc, (m) => m.AdCostCalculator),
  "youtube-money-calculator": load(calc, (m) => m.YouTubeMoneyCalculator),
  "content-calendar": load(plan, (m) => m.ContentCalendar),
  "best-time-to-post": load(plan, (m) => m.BestTimeToPost),
};

export function ToolRunner({ slug }: { slug: string }) {
  const Tool = toolComponents[slug];
  return Tool ? <Tool /> : null;
}
