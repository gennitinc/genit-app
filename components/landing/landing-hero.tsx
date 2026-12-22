"use client";

import { MainContent } from "../layout/main-content";
import { LocalizedText } from "../localized-text";
import { AnimatedShinyText } from "../ui/animated-shinny-text";
import { BorderBeam } from "../ui/border-beam";
import { PlaceholdersAndVanishInput } from "../ui/placeholders-and-vanish-input";
import {
  FacebookBrand,
  InstagramBrand,
  LinkedinBrand,
  TikTokBrand,
} from "@/app/(auth)/onboarding/_components/social-icons";
import { PluginsFlow } from "@/components/plugins/plugins-flow";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import { useUserContext } from "@/context/AuthenticatedContext";
import { useLanguage } from "@/context/LanguageContext";
import { uiLocale } from "@/lib/i18n";
import { useMediaQuery } from "@/hooks/use-media-query";
import Loading from "@/utils/Loading";
import { HugeiconsIcon } from "@hugeicons/react";
import { Target01Icon, CheckmarkCircle02Icon, UserGroupIcon, Image01Icon, CircleArrowUp02Icon, PaintBoardIcon, Share08Icon, Calendar04Icon, Clock01Icon, Notification03Icon, ChartIncreaseIcon, ArrowRight02Icon, PlayIcon } from "@hugeicons/core-free-icons";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";

// Video data for Reels carousel
const reelsVideos = [
  {
    id: "1",
    videoUrl:
      "https://cdn.leonardo.ai/users/26ac8e01-36b5-47e7-b454-73e1f56828de/generations/f5c5461c-6f42-4518-aa35-1a4512dc1790/segments/1:1:1/motion2Fast_Korean_drama_emotional_scene_30yearold_Korean_woma_0.mp4",
    thumbnailUrl:
      "https://cdn.leonardo.ai/users/26ac8e01-36b5-47e7-b454-73e1f56828de/generations/f5c5461c-6f42-4518-aa35-1a4512dc1790/segments/1:1:1/motion2Fast_Korean_drama_emotional_scene_30yearold_Korean_woma_0.jpg?w=512",
    username: "Kavero",
    profilePic: "/brandlogo1.png",
    location: "Instagram Ad",
    likes: 92372,
    verified: true,
    platform: "instagram",
  },
  {
    id: "2",
    videoUrl:
      "https://cdn.leonardo.ai/users/578e674e-459e-4190-a8d2-1aed4b909bc8/generations/d3ff7032-d672-4ffc-82ac-3760ceb07a7a/segments/1:1:1/motion2Fast_A_lone_human_figure_in_a_space_suit_standing_still_0.mp4",
    thumbnailUrl:
      "https://cdn.leonardo.ai/users/578e674e-459e-4190-a8d2-1aed4b909bc8/generations/d3ff7032-d672-4ffc-82ac-3760ceb07a7a/segments/1:1:1/motion2Fast_A_lone_human_figure_in_a_space_suit_standing_still_0.jpg?w=512",
    username: "Kavero",
    profilePic: "/brandlogo1.png",
    location: "Tiktok Ad",
    likes: 45621,
    verified: true,
    platform: "tiktok",
  },
  {
    id: "3",
    videoUrl:
      "https://cdn.leonardo.ai/users/8ff3af02-0eb3-442b-af5f-6266be661fef/generations/1f0e41aa-b754-6f80-9119-11f0c6259841/veo-3.1-fast-generate-preview_A_confident_Black_woman_with_sleek_bob-length_hair_flawless_glowing_skin_soft_gl-0.mp4",
    thumbnailUrl:
      "https://cdn.leonardo.ai/users/8ff3af02-0eb3-442b-af5f-6266be661fef/generations/1f0e41aa-b754-6f80-9119-11f0c6259841/veo-3.1-fast-generate-preview_A_confident_Black_woman_with_sleek_bob-length_hair_flawless_glowing_skin_soft_gl-0.jpg?w=512",
    username: "Kavero",
    profilePic: "/brandlogo1.png",
    location: "Facebook Ad",
    likes: 78234,
    verified: true,
    platform: "facebook",
  },
];

type LandingChatMessage = {
  type: "user" | "ai";
  text: string;
  image?: string;
  icons?: Array<"instagram" | "facebook" | "x" | "linkedin" | "brevo">;
};

type LandingWidgetKind =
  "brief" | "plan" | "approval" | "results" | "monitoring";

const messages: LandingChatMessage[] = [
  {
    type: "user",
    text: "Generate a brand-tailored promotional visual for our upcoming product launch.",
  },
  {
    type: "ai",
    text: "Here's your promotional visual, perfectly aligned with your brand identity and color palette!",
    image: "./branding1.png",
  },
  {
    type: "user",
    text: "Looks amazing! Resize it for an Instagram story and schedule it to publish tomorrow.",
  },
  {
    type: "ai",
    text: "Done! The visual is resized for Instagram Stories and scheduled to post tomorrow at 10:00 AM via your connected account.",
    icons: ["instagram"],
  },
  {
    type: "user",
    text: "Awesome. Let's also set up a Facebook ad campaign using this visual with a $50 daily budget.",
  },
  {
    type: "ai",
    text: "Campaign created! Your Facebook ad is now configured with the visual, optimized for maximum conversions, and running at $50/day.",
    icons: ["facebook"],
  },
  {
    type: "user",
    text: "Perfect. Now generate engaging captions for X and LinkedIn.",
  },
  {
    type: "ai",
    text: 'Here you go!\n\nX: "We\'re thrilled to announce our latest launch! 🚀 Discover innovation like never before."\n\nLinkedIn: "We are excited to unveil our newest product line, designed to bring unparalleled value to our customers."',
  },
  {
    type: "user",
    text: "Publish both of those posts right now.",
  },
  {
    type: "ai",
    text: "Published! The posts are now live on your connected X and LinkedIn integrations.",
    icons: ["x", "linkedin"],
  },
  {
    type: "user",
    text: "Great! Let's wrap up by sending an announcement email to our subscribers via Brevo.",
  },
  {
    type: "ai",
    text: "I've drafted a stunning newsletter template in Brevo featuring the new visual. The campaign is queued and ready to send to your mailing list!",
    icons: ["brevo"],
  },
];

const widgetsByMessageIndex: Partial<Record<number, LandingWidgetKind>> = {
  1: "brief",
  3: "approval",
  5: "results",
  7: "plan",
  9: "monitoring",
};

function LandingAgentWidget({ kind }: { kind: LandingWidgetKind }) {
  const { t } = useLanguage();
  const channels = [
    {
      label: "Instagram",
      icon: <InstagramBrand className='size-6' />,
    },
    {
      label: "Facebook",
      icon: <FacebookBrand className='size-6' />,
    },
    {
      label: "LinkedIn",
      icon: <LinkedinBrand className='size-6' />,
    },
  ];

  if (kind === "brief") {
    return (
      <div className='mt-3 overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50 shadow-sm dark:border-neutral-700 dark:bg-neutral-900/70'>
        <div className='flex items-center justify-between border-b border-neutral-200 px-3 py-2.5 dark:border-neutral-700'>
          <div className='flex items-center gap-2'>
            <span className='flex size-7 items-center justify-center rounded-lg bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900'>
              <HugeiconsIcon icon={Target01Icon} className='size-3.5' />
            </span>
            <div>
              <p className='text-[11px] font-semibold'>
                {t("Campaign context")}
              </p>
              <p className='text-[9px] text-neutral-500'>
                {t("Synced from your brand workspace")}
              </p>
            </div>
          </div>
          <HugeiconsIcon icon={CheckmarkCircle02Icon} className='size-4 text-emerald-500' />
        </div>
        <div className='space-y-1.5 p-3'>
          {[
            [
              "Goal",
              "New collection launch",
              <HugeiconsIcon icon={Target01Icon} key='goal' className='size-3.5' />,
            ],
            [
              "Audience",
              "Style-conscious professionals",
              <HugeiconsIcon icon={UserGroupIcon} key='audience' className='size-3.5' />,
            ],
            [
              "Assets",
              "12 brand-approved files",
              <HugeiconsIcon icon={Image01Icon} key='assets' className='size-3.5' />,
            ],
          ].map(([label, value, icon]) => (
            <div
              key={String(label)}
              className='flex items-center gap-2 rounded-lg bg-white px-2.5 py-2 dark:bg-neutral-950'
            >
              <span className='text-neutral-500'>{icon}</span>
              <div className='min-w-0 flex-1'>
                <p className='text-[9px] text-neutral-500'>
                  {t(String(label))}
                </p>
                <p className='truncate text-[10px] font-medium'>
                  {t(String(value))}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (kind === "plan") {
    return (
      <div className='mt-3 overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50 shadow-sm dark:border-neutral-700 dark:bg-neutral-900/70'>
        <div className='flex items-center justify-between border-b border-neutral-200 px-3 py-2.5 dark:border-neutral-700'>
          <div className='flex items-center gap-2'>
            <span className='flex size-7 items-center justify-center rounded-lg bg-neutral-900 text-white shadow-sm dark:bg-neutral-100 dark:text-neutral-900'>
              <HugeiconsIcon icon={CircleArrowUp02Icon}  className='size-3.5' />
            </span>
            <div>
              <p className='text-[11px] font-semibold'>{t("Agent plan")}</p>
              <p className='text-[9px] text-neutral-500'>
                {t("3 coordinated actions")}
              </p>
            </div>
          </div>
          <span className='rounded-full bg-neutral-200 px-2 py-1 text-[9px] font-semibold text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300'>
            67%
          </span>
        </div>
        <div className='h-1 bg-neutral-200 dark:bg-neutral-800'>
          <div className='h-full w-2/3 bg-neutral-600 dark:bg-neutral-400' />
        </div>
        <div className='grid grid-cols-3 gap-2 p-3'>
          {[
            ["Creative", "done", <HugeiconsIcon icon={PaintBoardIcon} key='creative' className='size-4' />],
            [
              "Channels",
              "active",
              <HugeiconsIcon icon={Share08Icon} key='channels' className='size-4' />,
            ],
            [
              "Schedule",
              "queued",
              <HugeiconsIcon icon={Calendar04Icon} key='schedule' className='size-4' />,
            ],
          ].map(([label, status, icon]) => (
            <div
              key={String(label)}
              className='relative flex min-w-0 flex-col items-center rounded-lg border border-neutral-200 bg-white p-2 text-center dark:border-neutral-700 dark:bg-neutral-950'
            >
              <span className='mb-1.5 flex size-7 items-center justify-center rounded-md bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200'>
                {icon}
              </span>
              <span className='text-[9px] font-medium'>{t(String(label))}</span>
              <span className='mt-1'>
                {status === "done" ? (
                  <HugeiconsIcon icon={CheckmarkCircle02Icon} className='size-3 text-emerald-500' />
                ) : status === "active" ? (
                  <span className='block size-3 animate-spin rounded-full border-2 border-neutral-500 border-t-transparent' />
                ) : (
                  <HugeiconsIcon icon={Clock01Icon} className='size-3 text-neutral-400' />
                )}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (kind === "approval") {
    return (
      <div className='mt-3 overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50 shadow-sm dark:border-neutral-700 dark:bg-neutral-900/70'>
        <div className='flex items-center justify-between border-b border-neutral-200 px-3 py-2 dark:border-neutral-700'>
          <p className='text-[11px] font-semibold'>{t("Channels")}</p>
          <span className='rounded-full bg-neutral-200 px-2 py-1 text-[9px] font-semibold text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300'>
            {t("Approve")}
          </span>
        </div>
        <div className='grid grid-cols-3 gap-2 p-3'>
          {channels.map((channel) => (
            <div
              key={channel.label}
              className='relative flex flex-col items-center rounded-lg border border-neutral-200 bg-white p-2 dark:border-neutral-700 dark:bg-neutral-950'
            >
              {channel.icon}
              <span className='mt-1.5 max-w-full truncate text-[9px] font-medium'>
                <LocalizedText text={channel.label} />
              </span>
              {/* <CheckCircle2 className='absolute top-1.5 right-1.5 size-3 text-emerald-500' /> */}
            </div>
          ))}
        </div>
        <div className='mx-3 mb-3 flex items-center justify-between rounded-lg bg-white/80 px-3 py-2 dark:bg-neutral-950/80'>
          <span className='flex items-center gap-1.5 text-[10px] text-neutral-500'>
            <HugeiconsIcon icon={Calendar04Icon} className='size-3.5' />
            {t("Tues. · 10:00 AM")}
          </span>
          <span className='bg-foreground text-background rounded-md px-2.5 py-1 text-[9px] font-semibold'>
            {t("Approve")}
          </span>
        </div>
      </div>
    );
  }

  if (kind === "monitoring") {
    return (
      <div className='mt-3 overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50 shadow-sm dark:border-neutral-700 dark:bg-neutral-900/70'>
        <div className='flex items-center justify-between border-b border-neutral-200 px-3 py-2.5 dark:border-neutral-700'>
          <div className='flex items-center gap-2 text-[11px] font-semibold'>
            <HugeiconsIcon icon={Notification03Icon} className='size-3.5' />
            {t("Workflow")}
          </div>
          <span className='flex items-center gap-1 text-[9px] text-neutral-500'>
            <span className='size-1.5 animate-pulse rounded-full bg-emerald-500' />
            {t("Always on")}
          </span>
        </div>
        <div className='space-y-1.5 p-3'>
          {[
            ["Budget pacing", "Within target"],
            ["Creative fatigue", "Watching"],
            ["Approval requests", "Notify me"],
          ].map(([label, status]) => (
            <div
              key={label}
              className='flex items-center justify-between rounded-lg bg-white px-2.5 py-2 dark:bg-neutral-950'
            >
              <span className='text-[10px] font-medium'>{t(label)}</span>
              <span className='flex items-center gap-1 text-[9px] text-neutral-500'>
                <HugeiconsIcon icon={CheckmarkCircle02Icon} className='size-3 text-emerald-500' />
                {t(status)}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className='mt-3 overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50 shadow-sm dark:border-neutral-700 dark:bg-neutral-900/70'>
      <div className='flex items-center justify-between border-b border-neutral-200 px-3 py-2.5 dark:border-neutral-700'>
        <div className='flex items-center gap-2 text-[11px] font-semibold text-neutral-700 dark:text-neutral-200'>
          <span className='size-2 animate-pulse rounded-full bg-emerald-500' />
          {t("Campaign live")}
        </div>
        <div className='flex items-center gap-1 text-[9px] font-medium text-neutral-500'>
          <HugeiconsIcon icon={ChartIncreaseIcon} className='size-3.5' />
          {t("Optimizing")}
        </div>
      </div>
      <div className='grid grid-cols-3 gap-2 p-3 pb-2'>
        {[
          ["Reach", "24.8K"],
          ["Clicks", "1,284"],
          ["CTR", "5.2%"],
        ].map(([label, value]) => (
          <div
            key={label}
            className='rounded-md bg-white/80 p-2 dark:bg-neutral-900/70'
          >
            <p className='text-[10px] text-neutral-500'>{t(label)}</p>
            <p className='mt-0.5 flex items-center gap-1 text-xs font-semibold text-neutral-800 dark:text-neutral-100'>
              {value}
              {label === "CTR" && (
                <HugeiconsIcon icon={ChartIncreaseIcon} className='size-3 text-emerald-500' />
              )}
            </p>
          </div>
        ))}
      </div>
      <div className='mx-3 mb-3 flex h-14 items-end gap-1 rounded-lg bg-white/80 px-3 pt-2 dark:bg-neutral-950/70'>
        {[28, 42, 35, 54, 48, 68, 62, 82, 74, 94].map((height, index) => (
          <span
            key={index}
            className='flex-1 rounded-t-sm bg-neutral-500/60'
            style={{ height: `${height}%` }}
          />
        ))}
      </div>
    </div>
  );
}

export function InputLandingMediaChat() {
  const { t } = useLanguage();
  const placeholders = [
    "Create a product image for wireless headphones",
    "Generate a promotional video for my brand",
    "Design a social media post with AI",
    "Make an animated logo for my startup",
    "Create product images with different backgrounds",
  ].map(t);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {};
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
  };
  return (
    <div className='flex h-fit flex-col items-center justify-center px-4'>
      <PlaceholdersAndVanishInput
        placeholders={placeholders}
        onChange={handleChange}
        onSubmit={onSubmit}
      />
    </div>
  );
}

// Reels Carousel Component
const ReelsCarousel = () => {
  const { t } = useLanguage();
  const [currentIndex, setCurrentIndex] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  // IntersectionObserver for autoplay
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = entry.target as HTMLVideoElement;
          if (entry.isIntersecting && entry.intersectionRatio > 0.5) {
            video.play().catch(() => {
              // Auto-play failed, which is expected in some browsers
            });
          } else {
            video.pause();
          }
        });
      },
      {
        threshold: 0.5,
        root: containerRef.current,
      }
    );

    videoRefs.current.forEach((video) => {
      if (video) {
        observer.observe(video);
      }
    });

    return () => {
      videoRefs.current.forEach((video) => {
        if (video) {
          observer.unobserve(video);
        }
      });
    };
  }, []);

  // Auto-scroll carousel
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % reelsVideos.length);
    }, 5000); // Change video every 5 seconds

    return () => clearInterval(interval);
  }, []);

  // Scroll carousel to current index
  useEffect(() => {
    if (carouselRef.current) {
      const scrollPosition = currentIndex * carouselRef.current.offsetWidth;
      carouselRef.current.scrollTo({
        left: scrollPosition,
        behavior: "smooth",
      });
    }
  }, [currentIndex]);

  return (
    <div className='flex h-full flex-col items-center justify-center bg-neutral-50 p-4 dark:bg-neutral-900'>
      <h3 className='mb-6 font-sans text-sm font-medium tracking-tight text-neutral-700 dark:text-neutral-100'>
        {t("Run targeted ads to Meta, Google, and TikTok via chat")}
      </h3>
      <div className='w-full max-w-md overflow-hidden rounded-sm border border-neutral-200 bg-white dark:border-neutral-700 dark:bg-neutral-800'>
        {/* Header */}

        <div className='flex items-center border-b border-neutral-200 px-4 py-3 dark:border-neutral-700'>
          <Image
            className='h-8 w-8 rounded-full bg-black object-cover dark:bg-white'
            src={reelsVideos[currentIndex].profilePic}
            alt={reelsVideos[currentIndex].username}
            width={32}
            height={32}
          />
          <div className='ml-3 flex-1'>
            <div className='flex items-center gap-1.5'>
              <span className='text-foreground block text-sm leading-tight font-semibold antialiased'>
                {reelsVideos[currentIndex].username}
              </span>
              {reelsVideos[currentIndex].verified && (
                <Image
                  src='https://ext.same-assets.com/3322540528/871220803.png'
                  alt={t("Verified")}
                  width={14}
                  height={14}
                  className='flex-shrink-0'
                />
              )}
            </div>
            <span className='text-muted-foreground block text-xs'>
              {t(reelsVideos[currentIndex].location)}
            </span>
          </div>
          <div className='ml-auto flex items-center justify-center'>
            {reelsVideos[currentIndex].platform === "instagram" && (
              <InstagramBrand className='h-6 w-6' />
            )}
            {reelsVideos[currentIndex].platform === "tiktok" && (
              <TikTokBrand className='h-6 w-6' />
            )}
            {reelsVideos[currentIndex].platform === "facebook" && (
              <FacebookBrand className='h-6 w-6' />
            )}
          </div>
        </div>

        {/* Video Carousel */}
        <div ref={containerRef} className='relative overflow-hidden'>
          <div
            ref={carouselRef}
            className='flex snap-x snap-mandatory overflow-x-auto scroll-smooth'
            style={{
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            }}
          >
            <style
              dangerouslySetInnerHTML={{
                __html: `
                  .reels-carousel::-webkit-scrollbar {
                    display: none;
                  }
                `,
              }}
            />
            {reelsVideos.map((video, index) => (
              <div
                key={video.id}
                className='reels-carousel relative min-w-full snap-center'
              >
                <video
                  ref={(el) => {
                    videoRefs.current[index] = el;
                  }}
                  src={video.videoUrl}
                  poster={video.thumbnailUrl}
                  className='aspect-[9/10] w-full object-cover'
                  muted
                  playsInline
                  loop
                  preload='metadata'
                />
                {/* Dot indicators */}
                <div className='absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 transform gap-1.5'>
                  {reelsVideos.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentIndex(idx)}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === currentIndex
                          ? "w-6 bg-white"
                          : "w-1.5 bg-white/50"
                      }`}
                      aria-label={`Go to video ${idx + 1}`}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className='mx-4 mt-3 mb-2 flex items-center justify-between'>
          <div className='flex gap-5'>
            <svg
              fill='currentColor'
              height={24}
              viewBox='0 0 48 48'
              width={24}
              className='text-foreground'
            >
              <path d='M34.6 6.1c5.7 0 10.4 5.2 10.4 11.5 0 6.8-5.9 11-11.5 16S25 41.3 24 41.9c-1.1-.7-4.7-4-9.5-8.3-5.7-5-11.5-9.2-11.5-16C3 11.3 7.7 6.1 13.4 6.1c4.2 0 6.5 2 8.1 4.3 1.9 2.6 2.2 3.9 2.5 3.9.3 0 .6-1.3 2.5-3.9 1.6-2.3 3.9-4.3 8.1-4.3m0-3c-4.5 0-7.9 1.8-10.6 5.6-2.7-3.7-6.1-5.5-10.6-5.5C6 3.1 0 9.6 0 17.6c0 7.3 5.4 12 10.6 16.5.6.5 1.3 1.1 1.9 1.7l2.3 2c4.4 3.9 6.6 5.9 7.6 6.5.5.3 1.1.5 1.6.5.6 0 1.1-.2 1.6-.5 1-.6 2.8-2.2 7.8-6.8l2-1.8c.7-.6 1.3-1.2 2-1.7C42.7 29.6 48 25 48 17.6c0-8-6-14.5-13.4-14.5z' />
            </svg>
            <svg
              fill='currentColor'
              height={24}
              viewBox='0 0 48 48'
              width={24}
              className='text-foreground'
            >
              <path
                clipRule='evenodd'
                d='M47.5 46.1l-2.8-11c1.8-3.3 2.8-7.1 2.8-11.1C47.5 11 37 .5 24 .5S.5 11 .5 24 11 47.5 24 47.5c4 0 7.8-1 11.1-2.8l11 2.8c.8.2 1.6-.6 1.4-1.4zm-3-22.1c0 4-1 7-2.6 10-.2.4-.3.9-.2 1.4l2.1 8.4-8.3-2.1c-.5-.1-1-.1-1.4.2-1.8 1-5.2 2.6-10 2.6-11.4 0-20.6-9.2-20.6-20.5S12.7 3.5 24 3.5 44.5 12.7 44.5 24z'
                fillRule='evenodd'
              />
            </svg>
            <svg
              fill='currentColor'
              height={24}
              viewBox='0 0 48 48'
              width={24}
              className='text-foreground'
            >
              <path d='M47.8 3.8c-.3-.5-.8-.8-1.3-.8h-45C.9 3.1.3 3.5.1 4S0 5.2.4 5.7l15.9 15.6 5.5 22.6c.1.6.6 1 1.2 1.1h.2c.5 0 1-.3 1.3-.7l23.2-39c.4-.4.4-1 .1-1.5zM5.2 6.1h35.5L18 18.7 5.2 6.1zm18.7 33.6l-4.4-18.4L42.4 8.6 23.9 39.7z' />
            </svg>
          </div>
          <div className='flex'>
            <svg
              fill='currentColor'
              height={24}
              viewBox='0 0 48 48'
              width={24}
              className='text-foreground'
            >
              <path d='M43.5 48c-.4 0-.8-.2-1.1-.4L24 29 5.6 47.6c-.4.4-1.1.6-1.6.3-.6-.2-1-.8-1-1.4v-45C3 .7 3.7 0 4.5 0h39c.8 0 1.5.7 1.5 1.5v45c0 .6-.4 1.2-.9 1.4-.2.1-.4.1-.6.1zM24 26c.8 0 1.6.3 2.2.9l15.8 16V3H6v39.9l15.8-16c.6-.6 1.4-.9 2.2-.9z' />
            </svg>
          </div>
        </div>
        <div className='text-foreground mx-4 mt-2 mb-4 text-sm font-semibold'>
          {reelsVideos[currentIndex].likes.toLocaleString(uiLocale())} {t("likes")}
        </div>
      </div>
    </div>
  );
};

const LandingHero = () => {
  const { user } = useUserContext();
  const { language, t } = useLanguage();
  const localizedMessages = messages.map((message) => ({
    ...message,
    text: t(message.text),
  }));
  const [isDemoOpen, setIsDemoOpen] = useState(false);
  const isMobileOrTablet = useMediaQuery("(max-width: 1023px)");
  const [visibleMessages, setVisibleMessages] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const [streamingText, setStreamingText] = useState<Record<number, string>>(
    {}
  );
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop =
        chatContainerRef.current.scrollHeight;
    }
  }, [visibleMessages, streamingText, isTyping]);

  useEffect(() => {
    let messageIndex = 0;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    let intervalId: ReturnType<typeof setInterval> | undefined;

    const schedule = (callback: () => void, delay: number) => {
      timeoutId = setTimeout(callback, delay);
    };

    const showNextMessage = () => {
      if (messageIndex >= localizedMessages.length) {
        setVisibleMessages(0);
        setStreamingText({});
        messageIndex = 0;
        schedule(showNextMessage, 2000);
        return;
      }

      const currentMessageIndex = messageIndex;
      const message = localizedMessages[currentMessageIndex];
      if (message.type === "user") {
        setVisibleMessages(currentMessageIndex + 1);
        messageIndex = currentMessageIndex + 1;
        schedule(showNextMessage, 2000);
        return;
      }

      setIsTyping(true);
      schedule(() => {
        setIsTyping(false);
        setVisibleMessages(currentMessageIndex + 1);
        let characterIndex = 0;
        setStreamingText((current) => ({
          ...current,
          [currentMessageIndex]: "",
        }));

        intervalId = setInterval(() => {
          characterIndex += 1;
          setStreamingText((current) => ({
            ...current,
            [currentMessageIndex]: message.text.slice(0, characterIndex),
          }));

          if (characterIndex >= message.text.length) {
            clearInterval(intervalId);
            intervalId = undefined;
            messageIndex = currentMessageIndex + 1;
            schedule(showNextMessage, message.image ? 1500 : 1000);
          }
        }, 30);
      }, 1000);
    };

    schedule(showNextMessage, 800);

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      if (intervalId) clearInterval(intervalId);
    };
  }, [language]);

  const demoContent = (
    <iframe
      title={t("Genit product demo")}
      src='https://www.youtube-nocookie.com/embed/IjS9eTpmhgk?autoplay=1&rel=0'
      allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'
      allowFullScreen
      className='aspect-video w-full bg-black'
    />
  );

  return (
    <section className='bg-background relative w-full overflow-x-hidden md:px-12 lg:px-20 lg:py-0 lg:pb-16 xl:px-24'>
      <div className='relative flex w-full flex-col items-center justify-center'>
        <main className='w-full flex-1'>
          <div className='mx-auto h-full w-full px-2 md:px-24 lg:px-32 xl:px-40'>
            <div className='border-border relative flex h-fit w-full flex-col items-center border-x border-dashed lg:min-h-[calc(100vh-80px)]'>
              {/* <div className='border-border bg-background/80 mt-24 flex flex-wrap items-center justify-center gap-2 rounded-full border py-1.5 pr-4 pl-2.5 backdrop-blur-sm md:mt-32'>
                <div className='relative flex size-3.5 items-center justify-center'>
                  <span className='absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-300 opacity-75 duration-300' />
                  <span className='relative inline-flex size-2 rounded-full bg-orange-600' />
                </div>
                <p className='text-muted-foreground text-sm'>
                  Built for Modern Brands
                </p>
              </div> */}
              <AnimatedShinyText className='mt-16 inline-flex items-center justify-center rounded-full border-2 px-4 py-1 transition ease-out hover:text-neutral-600 hover:duration-300 hover:dark:text-neutral-400'>
                <span className='text-xs'>
                  <LocalizedText text={"✨ Built for Modern Business"} />
                </span>
                <HugeiconsIcon icon={ArrowRight02Icon} className='ml-1 size-3 transition-transform duration-300 ease-in-out group-hover:translate-x-0.5' />
              </AnimatedShinyText>
              <h1 className='text-foreground mx-auto mt-3 max-w-[700px] text-center text-5xl font-medium max-sm:px-4 sm:text-6xl lg:text-7xl/19'>
                <span className='bg-muted/40 inline-block border border-dashed border-gray-600 px-2 py-1 text-2xl font-semibold sm:text-3xl lg:text-[44px]'>
                  <LocalizedText text={"AI marketing & sales team."} />
                </span>
              </h1>
              <p className='text-muted-foreground mx-auto mt-3 max-w-[490px] text-center text-sm/5.5 font-light max-sm:px-4'>
                <LocalizedText text={"Agents that plan campaigns, create content, automate workflows, publish across channels, manage, and optimize your brand growth."} />
              </p>
              <div className='mt-7.5 flex gap-5'>
                <Link
                  href={user ? "/visuals" : "/signup"}
                  className='flex cursor-pointer items-center gap-1 rounded-md bg-indigo-600 px-5 py-2.5 text-sm text-white transition duration-300 hover:scale-105 active:scale-100'
                >
                  <LocalizedText text={"Get Started"} />
                  <svg
                    width={20}
                    height={20}
                    viewBox='0 0 20 20'
                    fill='none'
                    xmlns='http://www.w3.org/2000/svg'
                  >
                    <path
                      d='m5.833 14.164 8.334-8.333M5.833 5.83h8.334v8.334'
                      stroke='#ffffff'
                      strokeWidth={2}
                      strokeLinecap='round'
                      strokeLinejoin='round'
                    />
                  </svg>
                </Link>
                <button
                  type='button'
                  onClick={() => setIsDemoOpen(true)}
                  className='border-border bg-background text-foreground hover:bg-muted flex cursor-pointer items-center gap-2 rounded-md border px-5 py-2.5 text-sm transition-[background-color,transform] duration-150 active:scale-[0.97]'
                >
                  <HugeiconsIcon icon={PlayIcon} className='size-4 fill-current opacity-70' />
                  <LocalizedText text={"Why AI ?"} />
                </button>

                {isMobileOrTablet ? (
                  <Dialog open={isDemoOpen} onOpenChange={setIsDemoOpen}>
                    <DialogContent className='w-[calc(100%-2rem)] max-w-5xl gap-0 overflow-hidden rounded-[22px] border-white/30 bg-white/60 p-2 shadow-[0_32px_120px_rgba(0,0,0,0.35)] backdrop-blur-2xl backdrop-saturate-150 dark:border-white/10 dark:bg-zinc-950/60'>
                      <DialogTitle className='sr-only'>
                        {t("Genit product demo")}
                      </DialogTitle>
                      {demoContent}
                    </DialogContent>
                  </Dialog>
                ) : (
                  <Dialog open={isDemoOpen} onOpenChange={setIsDemoOpen}>
                    <DialogContent className='w-[calc(100%-2rem)] max-w-5xl gap-0 overflow-hidden rounded-[22px] border-white/30 bg-white/60 p-2 shadow-[0_32px_120px_rgba(0,0,0,0.35)] backdrop-blur-2xl backdrop-saturate-150 dark:border-white/10 dark:bg-zinc-950/60'>
                      <DialogTitle className='sr-only'>
                        {t("Genit product demo")}
                      </DialogTitle>
                      {demoContent}
                    </DialogContent>
                  </Dialog>
                )}
              </div>
              <div className='mt-11 w-full lg:px-4'>
                <img
                  className='border-border bg-muted mx-auto max-h-full w-full max-w-[1100px] rounded-t-xl border object-cover object-top md:max-h-full'
                  src='./hero.png'
                  alt='dashboard'
                />
              </div>
            </div>
          </div>
          <PluginsFlow className='mt-6' />
        </main>
      </div>

      <div className='relative z-10 mt-10 mb-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:mt-20 lg:grid-cols-3 lg:gap-8'>
        <div className='group border-primary/10 relative isolate flex flex-col overflow-hidden rounded-none border bg-white shadow-[0_1px_1px_rgba(0,0,0,0.05),0_4px_6px_rgba(34,42,53,0.04),0_24px_68px_rgba(47,48,55,0.05),0_2px_3px_rgba(0,0,0,0.04)] transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_1px_1px_rgba(0,0,0,0.05),0_4px_6px_rgba(34,42,53,0.04),0_24px_68px_rgba(47,48,55,0.05),0_2px_3px_rgba(0,0,0,0.04),0_0_0_1px_hsl(var(--primary)/10%)] md:row-span-2 xl:row-span-2 dark:bg-neutral-900'>
          {/* Top gradient line */}
          <div
            style={
              {
                // @ts-ignore
                "--background": "#ffffff",
                "--color": "rgba(0, 0, 0, 0.2)",
                "--height": "1px",
                "--width": "5px",
                "--fade-stop": "90%",
                "--offset": "200px",
                "--color-dark": "rgba(255, 255, 255, 0.2)",
                // @ts-ignore
                maskComposite: "exclude",
              } as React.CSSProperties
            }
            className='absolute top-0 left-[calc(var(--offset)/2*-1)] z-30 h-[var(--height)] w-[calc(100%+var(--offset))] bg-[linear-gradient(to_right,var(--color),var(--color)_50%,transparent_0,transparent)] [background-size:var(--width)_var(--height)] [mask-composite:exclude] [mask:linear-gradient(to_left,var(--background)_var(--fade-stop),transparent),_linear-gradient(to_right,var(--background)_var(--fade-stop),transparent),_linear-gradient(black,black)] dark:bg-[linear-gradient(to_right,var(--color-dark),var(--color-dark)_50%,transparent_0,transparent)]'
          ></div>

          {/* Bottom gradient line */}
          <div
            style={
              {
                // @ts-ignore
                "--background": "#ffffff",
                "--color": "rgba(0, 0, 0, 0.2)",
                "--height": "1px",
                "--width": "5px",
                "--fade-stop": "90%",
                "--offset": "200px",
                "--color-dark": "rgba(255, 255, 255, 0.2)",
                // @ts-ignore
                maskComposite: "exclude",
              } as React.CSSProperties
            }
            className='absolute top-auto bottom-0 left-[calc(var(--offset)/2*-1)] z-30 h-[var(--height)] w-[calc(100%+var(--offset))] bg-[linear-gradient(to_right,var(--color),var(--color)_50%,transparent_0,transparent)] [background-size:var(--width)_var(--height)] [mask-composite:exclude] [mask:linear-gradient(to_left,var(--background)_var(--fade-stop),transparent),_linear-gradient(to_right,var(--background)_var(--fade-stop),transparent),_linear-gradient(black,black)] dark:bg-[linear-gradient(to_right,var(--color-dark),var(--color-dark)_50%,transparent_0,transparent)]'
          ></div>

          {/* Left gradient line */}
          <div
            style={
              {
                // @ts-ignore
                "--background": "#ffffff",
                "--color": "rgba(0, 0, 0, 0.2)",
                "--height": "5px",
                "--width": "1px",
                "--fade-stop": "90%",
                "--offset": "80px",
                "--color-dark": "rgba(255, 255, 255, 0.2)",
                // @ts-ignore
                maskComposite: "exclude",
              } as React.CSSProperties
            }
            className='absolute top-[calc(var(--offset)/2*-1)] left-0 z-30 h-[calc(100%+var(--offset))] w-[var(--width)] bg-[linear-gradient(to_bottom,var(--color),var(--color)_50%,transparent_0,transparent)] [background-size:var(--width)_var(--height)] [mask-composite:exclude] [mask:linear-gradient(to_top,var(--background)_var(--fade-stop),transparent),_linear-gradient(to_bottom,var(--background)_var(--fade-stop),transparent),_linear-gradient(black,black)] dark:bg-[linear-gradient(to_bottom,var(--color-dark),var(--color-dark)_50%,transparent_0,transparent)]'
          ></div>

          {/* Right gradient line */}
          <div
            style={
              {
                // @ts-ignore
                "--background": "#ffffff",
                "--color": "rgba(0, 0, 0, 0.2)",
                "--height": "5px",
                "--width": "1px",
                "--fade-stop": "90%",
                "--offset": "80px",
                "--color-dark": "rgba(255, 255, 255, 0.2)",
                // @ts-ignore
                maskComposite: "exclude",
              } as React.CSSProperties
            }
            className='absolute top-[calc(var(--offset)/2*-1)] right-0 left-auto z-30 h-[calc(100%+var(--offset))] w-[var(--width)] bg-[linear-gradient(to_bottom,var(--color),var(--color)_50%,transparent_0,transparent)] [background-size:var(--width)_var(--height)] [mask-composite:exclude] [mask:linear-gradient(to_top,var(--background)_var(--fade-stop),transparent),_linear-gradient(to_bottom,var(--background)_var(--fade-stop),transparent),_linear-gradient(black,black)] dark:bg-[linear-gradient(to_bottom,var(--color-dark),var(--color-dark)_50%,transparent_0,transparent)]'
          ></div>
          <ReelsCarousel />
        </div>
        <div className='group border-primary/10 relative isolate flex flex-col overflow-hidden rounded-none border bg-white shadow-[0_1px_1px_rgba(0,0,0,0.05),0_4px_6px_rgba(34,42,53,0.04),0_24px_68px_rgba(47,48,55,0.05),0_2px_3px_rgba(0,0,0,0.04)] transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_1px_1px_rgba(0,0,0,0.05),0_4px_6px_rgba(34,42,53,0.04),0_24px_68px_rgba(47,48,55,0.05),0_2px_3px_rgba(0,0,0,0.04),0_0_0_1px_hsl(var(--primary)/10%)] md:row-span-2 xl:row-span-2 dark:bg-neutral-900'>
          {/* Top gradient line */}
          <div
            style={
              {
                // @ts-ignore
                "--background": "#ffffff",
                "--color": "rgba(0, 0, 0, 0.2)",
                "--height": "1px",
                "--width": "5px",
                "--fade-stop": "90%",
                "--offset": "200px",
                "--color-dark": "rgba(255, 255, 255, 0.2)",
                // @ts-ignore
                maskComposite: "exclude",
              } as React.CSSProperties
            }
            className='absolute top-0 left-[calc(var(--offset)/2*-1)] z-30 h-[var(--height)] w-[calc(100%+var(--offset))] bg-[linear-gradient(to_right,var(--color),var(--color)_50%,transparent_0,transparent)] [background-size:var(--width)_var(--height)] [mask-composite:exclude] [mask:linear-gradient(to_left,var(--background)_var(--fade-stop),transparent),_linear-gradient(to_right,var(--background)_var(--fade-stop),transparent),_linear-gradient(black,black)] dark:bg-[linear-gradient(to_right,var(--color-dark),var(--color-dark)_50%,transparent_0,transparent)]'
          ></div>

          {/* Bottom gradient line */}
          <div
            style={
              {
                // @ts-ignore
                "--background": "#ffffff",
                "--color": "rgba(0, 0, 0, 0.2)",
                "--height": "1px",
                "--width": "5px",
                "--fade-stop": "90%",
                "--offset": "200px",
                "--color-dark": "rgba(255, 255, 255, 0.2)",
                // @ts-ignore
                maskComposite: "exclude",
              } as React.CSSProperties
            }
            className='absolute top-auto bottom-0 left-[calc(var(--offset)/2*-1)] z-30 h-[var(--height)] w-[calc(100%+var(--offset))] bg-[linear-gradient(to_right,var(--color),var(--color)_50%,transparent_0,transparent)] [background-size:var(--width)_var(--height)] [mask-composite:exclude] [mask:linear-gradient(to_left,var(--background)_var(--fade-stop),transparent),_linear-gradient(to_right,var(--background)_var(--fade-stop),transparent),_linear-gradient(black,black)] dark:bg-[linear-gradient(to_right,var(--color-dark),var(--color-dark)_50%,transparent_0,transparent)]'
          ></div>

          {/* Left gradient line */}
          <div
            style={
              {
                // @ts-ignore
                "--background": "#ffffff",
                "--color": "rgba(0, 0, 0, 0.2)",
                "--height": "5px",
                "--width": "1px",
                "--fade-stop": "90%",
                "--offset": "80px",
                "--color-dark": "rgba(255, 255, 255, 0.2)",
                // @ts-ignore
                maskComposite: "exclude",
              } as React.CSSProperties
            }
            className='absolute top-[calc(var(--offset)/2*-1)] left-0 z-30 h-[calc(100%+var(--offset))] w-[var(--width)] bg-[linear-gradient(to_bottom,var(--color),var(--color)_50%,transparent_0,transparent)] [background-size:var(--width)_var(--height)] [mask-composite:exclude] [mask:linear-gradient(to_top,var(--background)_var(--fade-stop),transparent),_linear-gradient(to_bottom,var(--background)_var(--fade-stop),transparent),_linear-gradient(black,black)] dark:bg-[linear-gradient(to_bottom,var(--color-dark),var(--color-dark)_50%,transparent_0,transparent)]'
          ></div>

          {/* Right gradient line */}
          <div
            style={
              {
                // @ts-ignore
                "--background": "#ffffff",
                "--color": "rgba(0, 0, 0, 0.2)",
                "--height": "5px",
                "--width": "1px",
                "--fade-stop": "90%",
                "--offset": "80px",
                "--color-dark": "rgba(255, 255, 255, 0.2)",
                // @ts-ignore
                maskComposite: "exclude",
              } as React.CSSProperties
            }
            className='absolute top-[calc(var(--offset)/2*-1)] right-0 left-auto z-30 h-[calc(100%+var(--offset))] w-[var(--width)] bg-[linear-gradient(to_bottom,var(--color),var(--color)_50%,transparent_0,transparent)] [background-size:var(--width)_var(--height)] [mask-composite:exclude] [mask:linear-gradient(to_top,var(--background)_var(--fade-stop),transparent),_linear-gradient(to_bottom,var(--background)_var(--fade-stop),transparent),_linear-gradient(black,black)] dark:bg-[linear-gradient(to_bottom,var(--color-dark),var(--color-dark)_50%,transparent_0,transparent)]'
          ></div>
          <div className='p-6'>
            <h3 className='font-sans text-sm font-medium tracking-tight text-neutral-700 dark:text-neutral-100'>
              {t("Generate brand tailored visuals")}
            </h3>
            <h3 className='mt-2 max-w-xs font-sans text-sm font-normal tracking-tight text-neutral-500 dark:text-neutral-400'>
              {t(
                "Chat with AI to create stunning visuals that match your brand. Describe your vision and get professional images instantly."
              )}
            </h3>
          </div>
          <div className=''>
            <div className='p-6'>
              <div className='grid grid-cols-2 justify-center gap-4'>
                <div className='relative'>
                  <div
                    className='absolute inset-0'
                    style={{
                      transform: "none",
                      transformOrigin: "50% 50% 0px",
                    }}
                  >
                    <div className='absolute -top-[10px] -left-[10px] h-4 w-4 rounded-tl-lg border-t-2 border-l-2 border-blue-500 bg-transparent' />
                    <div className='absolute -top-[10px] -right-[10px] h-4 w-4 rounded-tr-lg border-t-2 border-r-2 border-blue-500 bg-transparent' />
                    <div className='absolute -bottom-[10px] -left-[10px] h-4 w-4 rounded-bl-lg border-b-2 border-l-2 border-blue-500 bg-transparent' />
                    <div className='absolute -right-[10px] -bottom-[10px] h-4 w-4 rounded-br-lg border-r-2 border-b-2 border-blue-500 bg-transparent' />
                  </div>
                  {/* <span className='absolute inset-x-0 bottom-4 m-auto h-fit w-fit rounded-md border border-neutral-100 bg-white px-2 py-1 text-xs text-black'>
                    generated <span className='font-bold'>2.4k</span>
                  </span> */}
                  <img
                    alt={t("product image")}
                    width={100}
                    height={140}
                    className='h-[200px] w-full rounded-lg object-cover object-center'
                    src='./brandinglogo.png'
                  />
                </div>
                <div className='relative'>
                  <img
                    alt={t("product image")}
                    width={100}
                    height={140}
                    className='h-[200px] w-full rounded-lg object-cover object-center'
                    src='./branding1.png'
                  />
                </div>
                <div className='relative'>
                  <img
                    alt={t("product image")}
                    width={100}
                    height={140}
                    className='h-[200px] w-full rounded-lg object-cover object-center'
                    src='./branding2.png'
                  />
                </div>
                <div
                  className='relative'
                  style={{
                    opacity: 1,
                    filter: "grayscale(0%)",
                    transform: "scale(0.984163)",
                  }}
                >
                  <img
                    alt={t("product image")}
                    width={100}
                    height={140}
                    className='h-[200px] w-full rounded-lg object-cover object-center'
                    src='./branding3.png'
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className='group border-primary/10 relative isolate flex flex-col overflow-hidden rounded-none border bg-white shadow-[0_1px_1px_rgba(0,0,0,0.05),0_4px_6px_rgba(34,42,53,0.04),0_24px_68px_rgba(47,48,55,0.05),0_2px_3px_rgba(0,0,0,0.04)] transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_1px_1px_rgba(0,0,0,0.05),0_4px_6px_rgba(34,42,53,0.04),0_24px_68px_rgba(47,48,55,0.05),0_2px_3px_rgba(0,0,0,0.04),0_0_0_1px_hsl(var(--primary)/10%)] md:row-span-2 xl:row-span-2 dark:bg-neutral-900'>
          {/* Top gradient line */}
          <div
            style={
              {
                // @ts-ignore
                "--background": "#ffffff",
                "--color": "rgba(0, 0, 0, 0.2)",
                "--height": "1px",
                "--width": "5px",
                "--fade-stop": "90%",
                "--offset": "200px",
                "--color-dark": "rgba(255, 255, 255, 0.2)",
                // @ts-ignore
                maskComposite: "exclude",
              } as React.CSSProperties
            }
            className='absolute top-0 left-[calc(var(--offset)/2*-1)] z-30 h-[var(--height)] w-[calc(100%+var(--offset))] bg-[linear-gradient(to_right,var(--color),var(--color)_50%,transparent_0,transparent)] [background-size:var(--width)_var(--height)] [mask-composite:exclude] [mask:linear-gradient(to_left,var(--background)_var(--fade-stop),transparent),_linear-gradient(to_right,var(--background)_var(--fade-stop),transparent),_linear-gradient(black,black)] dark:bg-[linear-gradient(to_right,var(--color-dark),var(--color-dark)_50%,transparent_0,transparent)]'
          ></div>

          {/* Bottom gradient line */}
          <div
            style={
              {
                // @ts-ignore
                "--background": "#ffffff",
                "--color": "rgba(0, 0, 0, 0.2)",
                "--height": "1px",
                "--width": "5px",
                "--fade-stop": "90%",
                "--offset": "200px",
                "--color-dark": "rgba(255, 255, 255, 0.2)",
                // @ts-ignore
                maskComposite: "exclude",
              } as React.CSSProperties
            }
            className='absolute top-auto bottom-0 left-[calc(var(--offset)/2*-1)] z-30 h-[var(--height)] w-[calc(100%+var(--offset))] bg-[linear-gradient(to_right,var(--color),var(--color)_50%,transparent_0,transparent)] [background-size:var(--width)_var(--height)] [mask-composite:exclude] [mask:linear-gradient(to_left,var(--background)_var(--fade-stop),transparent),_linear-gradient(to_right,var(--background)_var(--fade-stop),transparent),_linear-gradient(black,black)] dark:bg-[linear-gradient(to_right,var(--color-dark),var(--color-dark)_50%,transparent_0,transparent)]'
          ></div>

          {/* Left gradient line */}
          <div
            style={
              {
                // @ts-ignore
                "--background": "#ffffff",
                "--color": "rgba(0, 0, 0, 0.2)",
                "--height": "5px",
                "--width": "1px",
                "--fade-stop": "90%",
                "--offset": "80px",
                "--color-dark": "rgba(255, 255, 255, 0.2)",
                // @ts-ignore
                maskComposite: "exclude",
              } as React.CSSProperties
            }
            className='absolute top-[calc(var(--offset)/2*-1)] left-0 z-30 h-[calc(100%+var(--offset))] w-[var(--width)] bg-[linear-gradient(to_bottom,var(--color),var(--color)_50%,transparent_0,transparent)] [background-size:var(--width)_var(--height)] [mask-composite:exclude] [mask:linear-gradient(to_top,var(--background)_var(--fade-stop),transparent),_linear-gradient(to_bottom,var(--background)_var(--fade-stop),transparent),_linear-gradient(black,black)] dark:bg-[linear-gradient(to_bottom,var(--color-dark),var(--color-dark)_50%,transparent_0,transparent)]'
          ></div>

          {/* Right gradient line */}
          <div
            style={
              {
                // @ts-ignore
                "--background": "#ffffff",
                "--color": "rgba(0, 0, 0, 0.2)",
                "--height": "5px",
                "--width": "1px",
                "--fade-stop": "90%",
                "--offset": "80px",
                "--color-dark": "rgba(255, 255, 255, 0.2)",
                // @ts-ignore
                maskComposite: "exclude",
              } as React.CSSProperties
            }
            className='absolute top-[calc(var(--offset)/2*-1)] right-0 left-auto z-30 h-[calc(100%+var(--offset))] w-[var(--width)] bg-[linear-gradient(to_bottom,var(--color),var(--color)_50%,transparent_0,transparent)] [background-size:var(--width)_var(--height)] [mask-composite:exclude] [mask:linear-gradient(to_top,var(--background)_var(--fade-stop),transparent),_linear-gradient(to_bottom,var(--background)_var(--fade-stop),transparent),_linear-gradient(black,black)] dark:bg-[linear-gradient(to_bottom,var(--color-dark),var(--color-dark)_50%,transparent_0,transparent)]'
          ></div>
          <div className='p-6'>
            <h3 className='font-sans text-sm font-medium tracking-tight text-neutral-700 dark:text-neutral-100'>
              {t("Autonomous marketing agents in your chat")}
            </h3>
            <h3 className='mt-2 max-w-xs font-sans text-sm font-normal tracking-tight text-neutral-500 dark:text-neutral-400'>
              {t(
                "Unleash your brand's full potential with AI agents without lifting a finger."
              )}
            </h3>
          </div>
          <div className='flex h-full max-h-[500px] flex-col overflow-hidden'>
            {/* Chat Messages Container */}
            <div
              ref={chatContainerRef}
              className='flex-1 [scrollbar-width:none] space-y-4 overflow-y-auto bg-neutral-50/50 p-4 [-ms-overflow-style:none] lg:p-10 dark:bg-neutral-950/50 [&::-webkit-scrollbar]:hidden'
            >
              {visibleMessages === 0 && (
                <div className='flex h-full items-center justify-center text-neutral-400'>
                  <Loading size={24} />
                </div>
              )}
              {localizedMessages.map((message, index) => {
                const isVisible = index < visibleMessages;
                const isUser = message.type === "user";
                const widget = widgetsByMessageIndex[index];
                const streamedText = streamingText[index];
                const isStreaming =
                  isVisible &&
                  message.type === "ai" &&
                  streamedText !== undefined &&
                  streamedText !== message.text;
                const displayText =
                  streamedText !== undefined
                    ? streamedText
                    : isVisible
                      ? message.text
                      : "";
                const showImage =
                  message.image &&
                  isVisible &&
                  !isStreaming &&
                  streamedText === message.text;
                const showWidget =
                  widget &&
                  isVisible &&
                  !isStreaming &&
                  streamedText === message.text;

                if (!isVisible) return null;

                return (
                  <div
                    key={index}
                    className={`flex ${isUser ? "justify-end" : "justify-start"} animate-in fade-in duration-300`}
                  >
                    {isUser ? (
                      <div className='bg-foreground/80 text-primary-foreground max-w-[80%] rounded-lg rounded-tr-sm px-4 py-2.5 shadow-sm'>
                        <p className='text-sm'><LocalizedText text={message.text} /></p>
                      </div>
                    ) : (
                      <div className='max-w-[80%] space-y-2'>
                        <div className='rounded-lg rounded-tl-sm border border-neutral-200 bg-white px-4 py-2.5 shadow-sm dark:border-neutral-700 dark:bg-neutral-800'>
                          <p className='text-sm whitespace-pre-line text-neutral-700 dark:text-neutral-200'>
                            {displayText}
                            {isStreaming && (
                              <span className='ml-1 inline-block h-4 w-0.5 animate-pulse bg-neutral-700 dark:bg-neutral-300' />
                            )}
                          </p>
                          {showWidget && (
                            <div className='animate-in fade-in slide-in-from-bottom-1 duration-500'>
                              <LandingAgentWidget kind={widget} />
                            </div>
                          )}
                        </div>
                        {showImage && (
                          <div className='animate-in fade-in zoom-in overflow-hidden rounded-lg border border-neutral-200 bg-white duration-500 dark:border-neutral-700'>
                            <img
                              src={message.image}
                              alt={t("Product image")}
                              className='h-auto w-full object-cover'
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Typing Indicator */}
              {isTyping && (
                <div className='animate-in fade-in flex justify-start duration-300'>
                  <div className='max-w-[80%] rounded-lg rounded-tl-sm border border-neutral-200 bg-white px-4 py-3 shadow-sm dark:border-neutral-700 dark:bg-neutral-800'>
                    <div className='flex gap-1'>
                      <div
                        className='h-2 w-2 animate-bounce rounded-full bg-neutral-400 dark:bg-neutral-500'
                        style={{ animationDelay: "0ms" }}
                      />
                      <div
                        className='h-2 w-2 animate-bounce rounded-full bg-neutral-400 dark:bg-neutral-500'
                        style={{ animationDelay: "150ms" }}
                      />
                      <div
                        className='h-2 w-2 animate-bounce rounded-full bg-neutral-400 dark:bg-neutral-500'
                        style={{ animationDelay: "300ms" }}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Chat Input */}
            <div className='border-t border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900'>
              <div className='flex items-center gap-2'>
                <div className='relative flex-1'>
                  <input
                    type='text'
                    placeholder={t("Describe your product image...")}
                    className='focus:ring-primary/20 focus:border-primary w-full rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-2.5 text-sm focus:ring-2 focus:outline-none dark:border-neutral-700 dark:bg-neutral-800'
                    disabled
                  />
                </div>
                <button className='relative cursor-pointer rounded-[10px] bg-[linear-gradient(to_top,#292929,#555555,#292929)] p-[2px] shadow-[inset_0_6px_2px_-4px_rgba(255,255,255,.5)] transition-all duration-150 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50'>
                  {/* Border effects behind content */}
                  <div className='absolute inset-0 overflow-hidden rounded-[10px]'>
                    <BorderBeam
                      duration={6}
                      size={40}
                      className='from-transparent via-red-500 to-transparent'
                    />
                    <BorderBeam
                      duration={6}
                      delay={10}
                      size={40}
                      borderWidth={2}
                      className='from-transparent via-blue-500 to-transparent'
                    />
                  </div>

                  {/* Button content */}
                  <div className='relative z-10 flex h-[30px] w-[30px] items-center justify-center rounded-[10px] bg-black/10 backdrop-blur-[3px] transition-all duration-300 hover:drop-shadow-[0_0_5px_white]'>
                    <svg
                      className='h-4 w-4 text-white'
                      viewBox='0 0 512 512'
                      fill='currentColor'
                      xmlns='http://www.w3.org/2000/svg'
                    >
                      <path d='M473 39.05a24 24 0 0 0-25.5-5.46L47.47 185h-.08a24 24 0 0 0 1 45.16l.41.13l137.3 58.63a16 16 0 0 0 15.54-3.59L422 80a7.07 7.07 0 0 1 10 10L226.66 310.26a16 16 0 0 0-3.59 15.54l58.65 137.38c.06.2.12.38.19.57c3.2 9.27 11.3 15.81 21.09 16.25h1a24.63 24.63 0 0 0 23-15.46L478.39 64.62A24 24 0 0 0 473 39.05' />
                    </svg>
                  </div>
                </button>
              </div>
            </div>
          </div>
          <div className='absolute z-20 h-full w-full bg-transparent'></div>
        </div>
      </div>
    </section>
  );
};

export default LandingHero;
