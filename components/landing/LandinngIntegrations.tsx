"use client";

import { hostHref } from "@/lib/domains";
import {
  BrevoBrand,
  FacebookBrand,
  InstagramBrand,
  LinkedinBrand,
  TikTokBrand,
  XBrand,
} from "@/app/(auth)/onboarding/_components/social-icons";
import { useLanguage } from "@/context/LanguageContext";
import { uiLocale } from "@/lib/i18n";
import { GradientFrame } from "@/utils/gradient-frame";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight02Icon, ChartColumnIcon, Target01Icon, Activity01Icon, Globe02Icon, RepeatIcon, CheckmarkCircle02Icon, Clock01Icon, SecurityCheckIcon, Layers01Icon, Package02Icon, DatabaseIcon, Image01Icon, Mail01Icon, Megaphone01Icon, Calendar01Icon, PlusSignIcon, UserAdd01Icon, Cursor01Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import React from "react";

const TEAM_MEMBERS = [
  "https://i.pinimg.com/736x/a0/cb/f8/a0cbf895e3e033b27a823ef8bb5b6a31.jpg",
  "https://i.pinimg.com/736x/74/3d/88/743d88dd2675cd87baa1b560f500c69c.jpg",
  "https://i.pinimg.com/736x/29/5f/f5/295ff586f4725e8b56b6ba08017e4a6d.jpg",
  "https://i.pinimg.com/1200x/3e/f3/50/3ef350dc86cc82a092463e5d795654b5.jpg",
];

const LandinngIntegrations = () => {
  const { t } = useLanguage();
  return (
    <section className='mr-auto ml-auto max-w-6xl px-2 pt-20 md:px-6 md:pt-5'>
      {/* Heading */}
      <h2 className='text-foreground mt-6 text-center text-4xl font-semibold tracking-tight md:text-6xl dark:text-white'>
        {t("Scaling just got easier")}
      </h2>
      <p className='text-muted-foreground mx-auto mt-5 max-w-2xl text-center text-base font-normal md:text-lg dark:text-white/70'>
        {t(
          "From content creation and scheduling to ads and analytics, Genit streamlines your entire workflow."
        )}
      </p>

      {/* Call to Action */}
      <div className='mt-12 mb-12 flex justify-center'>
        <Link
          href={hostHref("/signup")}
          className='relative z-20 inline-flex items-center gap-2 rounded-xl bg-zinc-950 px-6 py-3 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:bg-zinc-800 active:scale-95 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200'
        >
          <span>{t("Connect your stack")}</span>
          <HugeiconsIcon icon={ArrowRight02Icon} className='h-4 w-4' />
        </Link>
      </div>

      {/* Grid */}
      <div className='mt-12 grid grid-cols-1 gap-6 md:gap-8 lg:grid-cols-2'>
        {/* Card 1: Track Performance */}
        <section
          id='card-realtime'
          className='group relative rounded-3xl bg-black/[0.02] p-5 ring-1 ring-black/5 md:p-6 dark:bg-white/[0.04] dark:ring-white/10'
        >
          <GradientFrame />

          {/* Inset UI preview */}
          <div className='rounded-lg bg-white p-4 shadow-sm ring-1 ring-black/5 dark:bg-white/5 dark:shadow-none dark:ring-white/10'>
            <div className='text-foreground mb-3 flex items-center gap-2 text-sm dark:text-white/80'>
              <HugeiconsIcon icon={ChartColumnIcon} className='text-foreground h-4 w-4 dark:text-white' />
              <span className='font-medium'>{t("Campaign Monitor")}</span>
            </div>

            <div className='space-y-3'>
              {/* Row 1 */}
              <div className='rounded-xl bg-black/[0.02] p-3 ring-1 ring-black/5 dark:bg-white/[0.04] dark:ring-white/10'>
                <div className='flex items-center gap-3'>
                  <div className='flex h-10 w-10 items-center justify-center rounded-md bg-white ring-1 ring-black/5 dark:ring-0'>
                    <FacebookBrand className='h-4 w-4' />
                  </div>
                  <div className='flex-1'>
                    <div className='flex items-center justify-between'>
                      <p className='text-foreground text-sm font-medium dark:text-white/90'>
                        {t("Meta Ads")}
                      </p>
                      <p className='text-muted-foreground text-xs dark:text-white/60'>
                        {t("24.5k Clicks")}
                      </p>
                    </div>
                    <div className='mt-2 h-2 w-full overflow-hidden rounded-full bg-black/5 dark:bg-white/10'>
                      <div className='h-full w-[75%] rounded-full bg-emerald-500' />
                    </div>
                  </div>
                </div>
                <p className='text-muted-foreground mt-2 text-[11px] dark:text-white/50'>
                  {t("Summer Promo Campaign")}
                </p>
              </div>

              {/* Row 2 */}
              <div className='rounded-xl bg-black/[0.02] p-3 ring-1 ring-black/5 dark:bg-white/[0.04] dark:ring-white/10'>
                <div className='flex items-center gap-3'>
                  <div className='flex h-10 w-10 items-center justify-center rounded-md bg-black/5 ring-1 ring-black/5 dark:bg-white/5 dark:ring-white/10'>
                    <TikTokBrand className='h-4 w-4' />
                  </div>
                  <div className='flex-1'>
                    <div className='flex items-center justify-between'>
                      <p className='text-foreground text-sm font-medium dark:text-white/90'>
                        {t("TikTok Ads")}
                      </p>
                      <p className='text-muted-foreground text-xs dark:text-white/60'>
                        {t("12.8k Clicks")}
                      </p>
                    </div>
                    <div className='mt-2 h-2 w-full overflow-hidden rounded-full bg-black/5 dark:bg-white/10'>
                      <div className='h-full w-[45%] rounded-full bg-neutral-400 dark:bg-neutral-500' />
                    </div>
                  </div>
                </div>
                <p className='text-muted-foreground mt-2 text-[11px] dark:text-white/50'>
                  {t("Product Launch Video")}
                </p>
              </div>
            </div>

            <div className='mt-4 flex items-center justify-between'>
              <button className='inline-flex items-center gap-2 rounded-full bg-black px-3 py-1.5 text-xs text-white ring-1 ring-black/10 transition hover:bg-black/80 dark:bg-white dark:text-black dark:ring-white/10 dark:hover:bg-white/90'>
                <HugeiconsIcon icon={Target01Icon} className='h-4 w-4' />
                {t("Optimize Ads")}
              </button>
              <div className='text-muted-foreground flex items-center gap-2 text-[11px] dark:text-white/50'>
                <HugeiconsIcon icon={Activity01Icon} className='h-3.5 w-3.5 text-emerald-500 dark:text-emerald-300' />
                {t("Live")}
              </div>
            </div>
          </div>

          <h3 className='text-foreground mt-5 text-xl font-semibold tracking-tight md:text-2xl dark:text-white'>
            {t("Track Campaign Performance")}
          </h3>
          <p className='text-muted-foreground mt-1.5 text-sm dark:text-white/70'>
            {t(
              "Monitor your ad spend, clicks, and conversions across Meta, Google, and TikTok in real-time."
            )}
          </p>
        </section>

        {/* Card 2: Publish Anywhere */}
        <section
          id='card-borders'
          className='group relative rounded-3xl bg-black/[0.02] p-5 ring-1 ring-black/5 md:p-6 dark:bg-white/[0.04] dark:ring-white/10'
        >
          <GradientFrame />

          {/* Inset UI preview */}
          <div className='rounded-lg bg-white p-4 shadow-sm ring-1 ring-black/5 dark:bg-white/5 dark:shadow-none dark:ring-white/10'>
            <div className='flex items-center justify-between'>
              <div className='text-foreground flex items-center gap-2 text-sm dark:text-white/80'>
                <HugeiconsIcon icon={Globe02Icon} className='h-4 w-4 text-indigo-500 dark:text-indigo-300' />
                <span className='font-medium'>
                  {t("Cross-Platform Publishing")}
                </span>
              </div>
              <div className='flex items-center gap-2'>
                <span className='text-muted-foreground text-[11px] dark:text-white/60'>
                  {t("Auto-sync")}
                </span>
                <HugeiconsIcon icon={RepeatIcon} className='text-muted-foreground h-4 w-4 dark:text-white/40' />
              </div>
            </div>

            {/* Sliding list */}
            <div className='relative mt-3 h-[160px] overflow-hidden rounded-xl [mask-image:_linear-gradient(to_bottom,transparent_0,_black_20px,_black_calc(100%-20px),transparent_100%)] ring-1 ring-black/5 dark:ring-white/10'>
              <style
                dangerouslySetInnerHTML={{
                  __html: `
                @keyframes slideUpIntegrations {
                  0% { transform: translateY(0); }
                  100% { transform: translateY(-50%); }
                }
                .animate-slide-up {
                  animation: slideUpIntegrations 15s linear infinite;
                }
              `,
                }}
              />
              <ul className='animate-slide-up relative flex flex-col gap-1 p-2 hover:[animation-play-state:paused]'>
                {/* Original Items */}
                <li className='flex items-center justify-between rounded-lg bg-black/[0.02] p-2 dark:bg-white/[0.04]'>
                  <div className='flex items-center gap-3'>
                    <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-black/5 ring-1 ring-black/5 dark:bg-white/5 dark:ring-white/10'>
                      <InstagramBrand className='h-5 w-5' />
                    </div>
                    <div>
                      <p className='text-foreground text-sm font-medium dark:text-white/90'>
                        {t("Instagram Story")}
                      </p>
                      <p className='text-[11px] text-emerald-600 dark:text-emerald-400'>
                        {t("Published • 2m ago")}
                      </p>
                    </div>
                  </div>
                  <HugeiconsIcon icon={CheckmarkCircle02Icon} className='h-4 w-4 text-emerald-600 dark:text-emerald-400' />
                </li>
                <li className='flex items-center justify-between rounded-lg bg-black/[0.02] p-2 dark:bg-white/[0.04]'>
                  <div className='flex items-center gap-3'>
                    <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-black/5 ring-1 ring-black/5 dark:bg-white/5 dark:ring-white/10'>
                      <LinkedinBrand className='h-5 w-5' />
                    </div>
                    <div>
                      <p className='text-foreground text-sm font-medium dark:text-white/90'>
                        {t("LinkedIn Post")}
                      </p>
                      <p className='text-[11px] text-sky-600 dark:text-sky-400'>
                        {t("Scheduled • Tomorrow")}
                      </p>
                    </div>
                  </div>
                  <HugeiconsIcon icon={Clock01Icon} className='h-4 w-4 text-sky-600 dark:text-sky-400' />
                </li>
                <li className='flex items-center justify-between rounded-lg bg-black/[0.02] p-2 dark:bg-white/[0.04]'>
                  <div className='flex items-center gap-3'>
                    <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-black/5 ring-1 ring-black/5 dark:bg-white/5 dark:ring-white/10'>
                      <XBrand className='h-5 w-5' />
                    </div>
                    <div>
                      <p className='text-foreground text-sm font-medium dark:text-white/90'>
                        {t("X (Twitter) Thread")}
                      </p>
                      <p className='text-[11px] text-amber-600 dark:text-amber-400'>
                        {t("Draft • Pending review")}
                      </p>
                    </div>
                  </div>
                  <HugeiconsIcon icon={SecurityCheckIcon} className='h-4 w-4 text-amber-600 dark:text-amber-400' />
                </li>

                {/* New Items */}
                <li className='flex items-center justify-between rounded-lg bg-black/[0.02] p-2 dark:bg-white/[0.04]'>
                  <div className='flex items-center gap-3'>
                    <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-black/5 ring-1 ring-black/5 dark:bg-white/5 dark:ring-white/10'>
                      <FacebookBrand className='h-5 w-5' />
                    </div>
                    <div>
                      <p className='text-foreground text-sm font-medium dark:text-white/90'>
                        {t("Facebook Page")}
                      </p>
                      <p className='text-[11px] text-emerald-600 dark:text-emerald-400'>
                        {t("Published • 1h ago")}
                      </p>
                    </div>
                  </div>
                  <HugeiconsIcon icon={CheckmarkCircle02Icon} className='h-4 w-4 text-emerald-600 dark:text-emerald-400' />
                </li>
                <li className='flex items-center justify-between rounded-lg bg-black/[0.02] p-2 dark:bg-white/[0.04]'>
                  <div className='flex items-center gap-3'>
                    <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-black/5 ring-1 ring-black/5 dark:bg-white/5 dark:ring-white/10'>
                      <TikTokBrand className='h-5 w-5' />
                    </div>
                    <div>
                      <p className='text-foreground text-sm font-medium dark:text-white/90'>
                        {t("TikTok Video")}
                      </p>
                      <p className='text-[11px] text-sky-600 dark:text-sky-400'>
                        {t("Scheduled • Wed, 3 PM")}
                      </p>
                    </div>
                  </div>
                  <HugeiconsIcon icon={Clock01Icon} className='h-4 w-4 text-sky-600 dark:text-sky-400' />
                </li>
                <li className='flex items-center justify-between rounded-lg bg-black/[0.02] p-2 dark:bg-white/[0.04]'>
                  <div className='flex items-center gap-3'>
                    <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-black/5 ring-1 ring-black/5 dark:bg-white/5 dark:ring-white/10'>
                      <BrevoBrand className='h-5 w-5' />
                    </div>
                    <div>
                      <p className='text-foreground text-sm font-medium dark:text-white/90'>
                        {t("Email Newsletter")}
                      </p>
                      <p className='text-[11px] text-amber-600 dark:text-amber-400'>
                        {t("Draft • Editing")}
                      </p>
                    </div>
                  </div>
                  <HugeiconsIcon icon={SecurityCheckIcon} className='h-4 w-4 text-amber-600 dark:text-amber-400' />
                </li>

                {/* Duplicated for infinite scroll */}
                <li className='flex items-center justify-between rounded-lg bg-black/[0.02] p-2 dark:bg-white/[0.04]'>
                  <div className='flex items-center gap-3'>
                    <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-black/5 ring-1 ring-black/5 dark:bg-white/5 dark:ring-white/10'>
                      <InstagramBrand className='h-5 w-5' />
                    </div>
                    <div>
                      <p className='text-foreground text-sm font-medium dark:text-white/90'>
                        {t("Instagram Story")}
                      </p>
                      <p className='text-[11px] text-emerald-600 dark:text-emerald-400'>
                        {t("Published • 2m ago")}
                      </p>
                    </div>
                  </div>
                  <HugeiconsIcon icon={CheckmarkCircle02Icon} className='h-4 w-4 text-emerald-600 dark:text-emerald-400' />
                </li>
                <li className='flex items-center justify-between rounded-lg bg-black/[0.02] p-2 dark:bg-white/[0.04]'>
                  <div className='flex items-center gap-3'>
                    <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-black/5 ring-1 ring-black/5 dark:bg-white/5 dark:ring-white/10'>
                      <LinkedinBrand className='h-5 w-5' />
                    </div>
                    <div>
                      <p className='text-foreground text-sm font-medium dark:text-white/90'>
                        {t("LinkedIn Post")}
                      </p>
                      <p className='text-[11px] text-sky-600 dark:text-sky-400'>
                        {t("Scheduled • Tomorrow")}
                      </p>
                    </div>
                  </div>
                  <HugeiconsIcon icon={Clock01Icon} className='h-4 w-4 text-sky-600 dark:text-sky-400' />
                </li>
                <li className='flex items-center justify-between rounded-lg bg-black/[0.02] p-2 dark:bg-white/[0.04]'>
                  <div className='flex items-center gap-3'>
                    <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-black/5 ring-1 ring-black/5 dark:bg-white/5 dark:ring-white/10'>
                      <XBrand className='h-5 w-5' />
                    </div>
                    <div>
                      <p className='text-foreground text-sm font-medium dark:text-white/90'>
                        {t("X (Twitter) Thread")}
                      </p>
                      <p className='text-[11px] text-amber-600 dark:text-amber-400'>
                        {t("Draft • Pending review")}
                      </p>
                    </div>
                  </div>
                  <HugeiconsIcon icon={SecurityCheckIcon} className='h-4 w-4 text-amber-600 dark:text-amber-400' />
                </li>
                <li className='flex items-center justify-between rounded-lg bg-black/[0.02] p-2 dark:bg-white/[0.04]'>
                  <div className='flex items-center gap-3'>
                    <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-black/5 ring-1 ring-black/5 dark:bg-white/5 dark:ring-white/10'>
                      <FacebookBrand className='h-5 w-5' />
                    </div>
                    <div>
                      <p className='text-foreground text-sm font-medium dark:text-white/90'>
                        {t("Facebook Page")}
                      </p>
                      <p className='text-[11px] text-emerald-600 dark:text-emerald-400'>
                        {t("Published • 1h ago")}
                      </p>
                    </div>
                  </div>
                  <HugeiconsIcon icon={CheckmarkCircle02Icon} className='h-4 w-4 text-emerald-600 dark:text-emerald-400' />
                </li>
                <li className='flex items-center justify-between rounded-lg bg-black/[0.02] p-2 dark:bg-white/[0.04]'>
                  <div className='flex items-center gap-3'>
                    <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-black/5 ring-1 ring-black/5 dark:bg-white/5 dark:ring-white/10'>
                      <TikTokBrand className='h-5 w-5' />
                    </div>
                    <div>
                      <p className='text-foreground text-sm font-medium dark:text-white/90'>
                        {t("TikTok Video")}
                      </p>
                      <p className='text-[11px] text-sky-600 dark:text-sky-400'>
                        {t("Scheduled • Wed, 3 PM")}
                      </p>
                    </div>
                  </div>
                  <HugeiconsIcon icon={Clock01Icon} className='h-4 w-4 text-sky-600 dark:text-sky-400' />
                </li>
                <li className='flex items-center justify-between rounded-lg bg-black/[0.02] p-2 dark:bg-white/[0.04]'>
                  <div className='flex items-center gap-3'>
                    <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-black/5 ring-1 ring-black/5 dark:bg-white/5 dark:ring-white/10'>
                      <BrevoBrand className='h-5 w-5' />
                    </div>
                    <div>
                      <p className='text-foreground text-sm font-medium dark:text-white/90'>
                        {t("Email Newsletter")}
                      </p>
                      <p className='text-[11px] text-amber-600 dark:text-amber-400'>
                        {t("Draft • Editing")}
                      </p>
                    </div>
                  </div>
                  <HugeiconsIcon icon={SecurityCheckIcon} className='h-4 w-4 text-amber-600 dark:text-amber-400' />
                </li>
              </ul>
            </div>

            <div className='text-muted-foreground relative z-10 mt-4 flex items-center gap-2 pt-1 text-[11px] dark:text-white/60'>
              <HugeiconsIcon icon={Layers01Icon} className='h-3.5 w-3.5' />
              {t("Format once, publish everywhere")}
            </div>
          </div>

          <h3 className='text-foreground mt-5 text-xl font-semibold tracking-tight md:text-2xl dark:text-white'>
            {t("Publish Anywhere")}
          </h3>
          <p className='text-muted-foreground mt-1.5 text-sm dark:text-white/70'>
            {t(
              "Generate tailored content for each platform and schedule it to publish directly to your social accounts."
            )}
          </p>
        </section>

        {/* Card 3: Connect Your Tools */}
        <section
          id='card-collab'
          className='group relative rounded-3xl bg-black/[0.02] p-5 ring-1 ring-black/5 md:p-6 dark:bg-white/[0.04] dark:ring-white/10'
        >
          <GradientFrame />

          <div className='rounded-lg bg-white p-4 shadow-sm ring-1 ring-black/5 dark:bg-white/5 dark:shadow-none dark:ring-white/10'>
            <div className='text-foreground flex items-center gap-2 text-sm dark:text-white/80'>
              <HugeiconsIcon icon={Package02Icon} className='h-4 w-4 text-emerald-500 dark:text-emerald-300' />
              <span className='font-medium'>
                {t("Connects with your stack")}
              </span>
            </div>

            <div className='mt-3 grid grid-cols-4 gap-3'>
              <div className='flex flex-col items-center gap-2 rounded-xl bg-black/[0.02] p-3 ring-1 ring-black/5 dark:bg-white/[0.04] dark:ring-white/10'>
                <HugeiconsIcon icon={DatabaseIcon} className='text-foreground h-5 w-5 dark:text-white/80' />
                <span className='text-muted-foreground text-xs dark:text-white/70'>
                  {t("Products")}
                </span>
              </div>
              <div className='flex flex-col items-center gap-2 rounded-xl bg-black/[0.02] p-3 ring-1 ring-black/5 dark:bg-white/[0.04] dark:ring-white/10'>
                <HugeiconsIcon icon={Image01Icon} className='text-foreground h-5 w-5 dark:text-white/80' />
                <span className='text-muted-foreground text-xs dark:text-white/70'>
                  {t("Assets")}
                </span>
              </div>
              <div className='flex flex-col items-center gap-2 rounded-xl bg-black/[0.02] p-3 ring-1 ring-black/5 dark:bg-white/[0.04] dark:ring-white/10'>
                <HugeiconsIcon icon={Mail01Icon} className='text-foreground h-5 w-5 dark:text-white/80' />
                <span className='text-muted-foreground text-xs dark:text-white/70'>
                  {t("Email")}
                </span>
              </div>
              <div className='flex flex-col items-center gap-2 rounded-xl bg-black/[0.02] p-3 ring-1 ring-black/5 dark:bg-white/[0.04] dark:ring-white/10'>
                <HugeiconsIcon icon={Megaphone01Icon} className='text-foreground h-5 w-5 dark:text-white/80' />
                <span className='text-muted-foreground text-xs dark:text-white/70'>
                  {t("Ads")}
                </span>
              </div>
            </div>

            <div className='mt-3 overflow-hidden rounded-xl bg-black/[0.02] ring-1 ring-black/5 dark:bg-white/[0.04] dark:ring-white/10'>
              <div className='relative grid grid-cols-6 gap-2 p-3'>
                <div className='col-span-2 h-2 rounded-full bg-black/10 dark:bg-white/10' />
                <div className='col-span-3 h-2 rounded-full bg-black/10 dark:bg-white/10' />
                <div className='col-span-1 h-2 rounded-full bg-black/10 dark:bg-white/10' />
                <div className='col-span-4 h-2 rounded-full bg-black/10 dark:bg-white/10' />
                <div className='col-span-2 h-2 rounded-full bg-black/10 dark:bg-white/10' />
                <div className='col-span-2 h-2 rounded-full bg-black/10 dark:bg-white/10' />
                <div className='col-span-3 h-2 rounded-full bg-black/10 dark:bg-white/10' />
                <div className='col-span-4 h-2 rounded-full bg-black/10 dark:bg-white/10' />
                <div className='col-span-2 h-2 rounded-full bg-black/10 dark:bg-white/10' />
              </div>
              <div className='flex items-center gap-2 border-t border-black/5 px-3 py-2 dark:border-white/10'>
                <div className='flex -space-x-2'>
                  <img
                    src='https://i.pinimg.com/736x/a0/cb/f8/a0cbf895e3e033b27a823ef8bb5b6a31.jpg'
                    alt={t("User 1")}
                    className='h-10 w-10 rounded-full object-cover ring-2 ring-white dark:ring-[#0a0a0a]'
                  />
                  <img
                    src='https://i.pinimg.com/736x/74/3d/88/743d88dd2675cd87baa1b560f500c69c.jpg'
                    alt={t("User 2")}
                    className='h-10 w-10 rounded-full object-cover ring-2 ring-white dark:ring-[#0a0a0a]'
                  />
                  <img
                    src='https://i.pinimg.com/736x/5f/5f/3c/5f5f3c82349c1dd8552ffa7e97423fb2.jpg'
                    alt={t("User 3")}
                    className='h-10 w-10 rounded-full object-cover ring-2 ring-white dark:ring-[#0a0a0a]'
                  />
                  {/* <img src="https://i.pinimg.com/736x/29/5f/f5/295ff586f4725e8b56b6ba08017e4a6d.jpg" alt="User 4" className="h-10 w-10 rounded-full object-cover ring-2 ring-white dark:ring-[#0a0a0a]" />
                  <img src="https://i.pinimg.com/1200x/3e/f3/50/3ef350dc86cc82a092463e5d795654b5.jpg" alt="User 5" className="h-10 w-10 rounded-full object-cover ring-2 ring-white dark:ring-[#0a0a0a]" /> */}
                  {/* <img src="https://i.pinimg.com/736x/eb/76/a4/eb76a46ab920d056b02d203ca95e9a22.jpg" alt="User 6" className="h-10 w-10 rounded-full object-cover ring-2 ring-white dark:ring-[#0a0a0a]" /> */}
                  <img
                    src='https://i.pinimg.com/736x/48/08/6e/48086ebb8989d9d6dde7d12d9f2939fd.jpg'
                    alt={t("User 7")}
                    className='h-10 w-10 rounded-full object-cover ring-2 ring-white dark:ring-[#0a0a0a]'
                  />
                  <img
                    src='https://i.pinimg.com/1200x/b2/db/80/b2db80290f2aba3567213d4eab1117a5.jpg'
                    alt={t("User 8")}
                    className='h-10 w-10 rounded-full object-cover ring-2 ring-white dark:ring-[#0a0a0a]'
                  />
                </div>
                <span className='text-muted-foreground ml-2 text-[11px] dark:text-white/60'>
                  {t("Synced across tools")}
                </span>
              </div>
            </div>
          </div>

          <h3 className='text-foreground mt-5 text-xl font-semibold tracking-tight md:text-2xl dark:text-white'>
            {t("Connect Your Stack")}
          </h3>
          <p className='text-muted-foreground mt-1.5 text-sm dark:text-white/70'>
            {t(
              "Integrate with the tools you already use. Pull products from Shopify, sync with Google Drive, and publish directly."
            )}
          </p>
        </section>

        {/* Card 4: Automate Workflows */}
        <section
          id='card-automation'
          className='group relative rounded-3xl bg-black/[0.02] p-5 ring-1 ring-black/5 md:p-6 dark:bg-white/[0.04] dark:ring-white/10'
        >
          <GradientFrame />

          <div className='rounded-lg bg-white p-4 shadow-sm ring-1 ring-black/5 dark:bg-white/5 dark:shadow-none dark:ring-white/10'>
            <div className='flex items-center justify-between'>
              <div className='text-foreground flex items-center gap-2 text-sm dark:text-white/80'>
                <HugeiconsIcon icon={Calendar01Icon} className='h-4 w-4 text-fuchsia-500 dark:text-fuchsia-300' />
                <span className='font-medium'>{t("Content Calendar")}</span>
              </div>
              <button className='text-foreground inline-flex items-center gap-1 rounded-full bg-black/5 px-2 py-1 text-[11px] ring-1 ring-black/5 transition hover:bg-black/10 dark:bg-white/5 dark:text-white/80 dark:ring-white/10 dark:hover:bg-white/10'>
                <HugeiconsIcon icon={Calendar01Icon} className='h-3.5 w-3.5' />
                {t("View All")}
              </button>
            </div>

            <div className='mt-3 flex items-center gap-2 text-xs'>
              <button className='text-foreground rounded-full bg-black/5 px-2 py-1 ring-1 ring-black/5 dark:bg-white/10 dark:text-white/90 dark:ring-white/10'>
                {t("Today")}
              </button>
              <button className='text-muted-foreground rounded-full bg-transparent px-2 py-1 ring-1 ring-black/5 dark:text-white/60 dark:ring-white/10'>
                {t("Tomorrow")}
              </button>
              <button className='text-muted-foreground rounded-full bg-transparent px-2 py-1 ring-1 ring-black/5 dark:text-white/60 dark:ring-white/10'>
                {t("Next Week")}
              </button>
            </div>

            <div className='mt-3 space-y-2'>
              {/* Calendar Grid */}
              <div className='rounded-xl bg-black/[0.02] p-3 ring-1 ring-black/5 dark:bg-white/[0.04] dark:ring-white/10'>
                <div className='text-muted-foreground mb-2 grid grid-cols-7 gap-1 text-center text-[10px] font-medium dark:text-white/50'>
                  {/* Monday-first short weekday names in the interface language. */}
                  {Array.from({ length: 7 }, (_, index) => (
                    <div key={index}>
                      {new Date(2024, 0, 1 + index).toLocaleDateString(uiLocale(), { weekday: "short" }).replace(".", "").slice(0, 3)}
                    </div>
                  ))}
                </div>
                <div className='text-foreground grid grid-cols-7 gap-1 text-center text-xs dark:text-white/80'>
                  <div className='p-1 opacity-20'>28</div>
                  <div className='p-1 opacity-20'>29</div>
                  <div className='p-1 opacity-20'>30</div>
                  <div className='cursor-pointer rounded-md p-1 transition hover:bg-black/5 dark:hover:bg-white/5'>
                    1
                  </div>
                  <div className='relative cursor-pointer rounded-md p-1 transition hover:bg-black/5 dark:hover:bg-white/5'>
                    2
                    <div className='absolute bottom-0.5 left-1/2 flex -translate-x-1/2 gap-0.5'>
                      <div className='h-1 w-1 rounded-full bg-emerald-500'></div>
                    </div>
                  </div>
                  <div className='cursor-pointer rounded-md p-1 transition hover:bg-black/5 dark:hover:bg-white/5'>
                    3
                  </div>
                  <div className='relative cursor-pointer rounded-md bg-fuchsia-500/10 p-1 font-semibold text-fuchsia-600 ring-1 ring-fuchsia-500/20 dark:text-fuchsia-400'>
                    4
                    <div className='absolute bottom-0.5 left-1/2 flex -translate-x-1/2 gap-0.5'>
                      <div className='h-1 w-1 rounded-full bg-sky-500'></div>
                      <div className='h-1 w-1 rounded-full bg-fuchsia-500'></div>
                    </div>
                  </div>
                  <div className='cursor-pointer rounded-md p-1 transition hover:bg-black/5 dark:hover:bg-white/5'>
                    5
                  </div>
                  <div className='relative cursor-pointer rounded-md p-1 transition hover:bg-black/5 dark:hover:bg-white/5'>
                    6
                    <div className='absolute bottom-0.5 left-1/2 flex -translate-x-1/2 gap-0.5'>
                      <div className='h-1 w-1 rounded-full bg-amber-500'></div>
                    </div>
                  </div>
                  <div className='cursor-pointer rounded-md p-1 transition hover:bg-black/5 dark:hover:bg-white/5'>
                    7
                  </div>
                  <div className='cursor-pointer rounded-md p-1 transition hover:bg-black/5 dark:hover:bg-white/5'>
                    8
                  </div>
                  <div className='relative cursor-pointer rounded-md p-1 transition hover:bg-black/5 dark:hover:bg-white/5'>
                    9
                    <div className='absolute bottom-0.5 left-1/2 flex -translate-x-1/2 gap-0.5'>
                      <div className='h-1 w-1 rounded-full bg-indigo-500'></div>
                    </div>
                  </div>
                  <div className='cursor-pointer rounded-md p-1 transition hover:bg-black/5 dark:hover:bg-white/5'>
                    10
                  </div>
                  <div className='cursor-pointer rounded-md p-1 transition hover:bg-black/5 dark:hover:bg-white/5'>
                    11
                  </div>
                </div>
              </div>

              {/* Selected Day Event */}
              <div className='flex items-center justify-between rounded-xl bg-black/[0.02] p-3 ring-1 ring-black/5 dark:bg-white/[0.04] dark:ring-white/10'>
                <div className='flex items-center gap-3'>
                  <div className='flex h-7 w-7 items-center justify-center rounded-lg bg-black/5 ring-1 ring-black/5 dark:bg-white/5 dark:ring-white/10'>
                    <TikTokBrand className='h-4 w-4' />
                  </div>
                  <div>
                    <p className='text-foreground text-sm dark:text-white/90'>
                      {t("Summer Promo Video")}
                    </p>
                    <p className='text-muted-foreground text-[11px] dark:text-white/50'>
                      {t("TikTok • 10:00 AM")}
                    </p>
                  </div>
                </div>
                <div className='flex items-center gap-2 text-[11px] text-sky-600 dark:text-sky-400'>
                  <HugeiconsIcon icon={Clock01Icon} className='h-3.5 w-3.5' />
                  {t("Scheduled")}
                </div>
              </div>
            </div>
          </div>

          <h3 className='text-foreground mt-5 text-xl font-semibold tracking-tight md:text-2xl dark:text-white'>
            {t("Automated Workflows")}
          </h3>
          <p className='text-muted-foreground mt-1.5 text-sm dark:text-white/70'>
            {t(
              "Schedule weeks of content in advance. Our agents handle the publishing, ad management, and email sending automatically."
            )}
          </p>
        </section>

        {/* Card 5: Team Collaboration (Spans full width) */}
        <section
          id='card-team'
          className='group relative col-span-1 rounded-3xl bg-black/[0.02] p-5 ring-1 ring-black/5 md:p-6 lg:col-span-2 dark:bg-white/[0.04] dark:ring-white/10'
        >
          <GradientFrame />

          <div className='grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-12'>
            {/* Left: Text */}
            <div className='relative z-10 flex flex-col text-left md:px-4'>
              <h3 className='text-foreground text-2xl leading-tight font-semibold tracking-tight md:text-4xl dark:text-white'>
                {t("Import your team")}
              </h3>
              <p className='text-muted-foreground mt-4 max-w-xl text-sm font-normal md:text-base dark:text-white/70'>
                {t(
                  "Bring your entire team together. Review drafts, leave comments, and approve campaigns in real-time."
                )}
              </p>
            </div>

            {/* Right: Card UI */}
            <div className='relative z-10 w-full'>
              <div className='relative h-[350px] overflow-hidden rounded-lg bg-white shadow-xl ring-1 ring-black/5 dark:bg-[#0a0a0a] dark:shadow-2xl dark:ring-white/10'>
                {/* Mock Header */}
                <div className='flex items-center justify-between border-b border-black/5 bg-black/[0.02] px-4 py-3 dark:border-white/10 dark:bg-white/[0.02]'>
                  <div className='flex items-center gap-3'>
                    <div className='h-3 w-3 rounded-full bg-red-500/80' />
                    <div className='h-3 w-3 rounded-full bg-amber-500/80' />
                    <div className='h-3 w-3 rounded-full bg-emerald-500/80' />
                  </div>
                  <div className='flex items-center gap-4'>
                    <div className='flex -space-x-2'>
                      {TEAM_MEMBERS.map((avatar, i) => (
                        <img
                          key={i}
                          src={avatar}
                          alt={`Team member ${i}`}
                          className='h-7 w-7 rounded-full object-cover ring-2 ring-white dark:ring-[#0a0a0a]'
                        />
                      ))}
                      <div className='flex h-7 w-7 items-center justify-center rounded-full bg-black/5 ring-2 ring-white dark:bg-white/10 dark:ring-[#0a0a0a]'>
                        <HugeiconsIcon icon={PlusSignIcon} className='text-foreground h-3 w-3 dark:text-white' />
                      </div>
                    </div>
                    <button className='flex items-center gap-1.5 rounded-full bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white shadow-sm transition hover:bg-indigo-700'>
                      <HugeiconsIcon icon={UserAdd01Icon} className='h-3.5 w-3.5' />
                      {t("Invite")}
                    </button>
                  </div>
                </div>

                {/* Mock Body */}
                <div className='relative h-full p-6 md:p-10'>
                  {/* Document Mock */}
                  <div className='mx-auto max-w-lg space-y-4'>
                    <div className='h-8 w-3/4 rounded-lg bg-black/5 dark:bg-white/10' />
                    <div className='h-4 w-full rounded-md bg-black/[0.03] dark:bg-white/5' />
                    <div className='h-4 w-5/6 rounded-md bg-black/[0.03] dark:bg-white/5' />
                    <div className='h-4 w-full rounded-md bg-black/[0.03] dark:bg-white/5' />
                    <div className='mt-8 h-48 w-full rounded-xl bg-indigo-50 ring-1 ring-indigo-100 dark:bg-indigo-500/5 dark:ring-indigo-500/20' />
                  </div>

                  {/* Fake Cursors & Comments */}
                  <div className='absolute top-[25%] left-[15%] animate-[bounce_4s_infinite]'>
                    <HugeiconsIcon icon={Cursor01Icon} className='h-5 w-5 rotate-[-15deg] fill-emerald-500 text-emerald-500' />
                    <div className='mt-1 ml-4 rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-medium text-white shadow-sm'>
                      {t("Sarah J.")}
                    </div>
                  </div>

                  <div
                    className='absolute top-[45%] right-[20%]'
                    style={{ transform: "translateY(-10px)" }}
                  >
                    <div className='flex items-start gap-2'>
                      <div className='relative'>
                        <HugeiconsIcon icon={Cursor01Icon} className='absolute -top-2 -left-2 z-10 h-5 w-5 rotate-[-15deg] fill-fuchsia-500 text-fuchsia-500' />
                        <div className='relative z-20 flex w-52 flex-col gap-2 rounded-xl rounded-tl-none bg-white p-3 shadow-xl ring-1 ring-black/5 dark:bg-zinc-900 dark:ring-white/10'>
                          <div className='flex items-center justify-between'>
                            <span className='text-foreground text-[11px] font-semibold dark:text-white'>
                              {t("Alex M.")}
                            </span>
                            <span className='text-muted-foreground text-[9px] dark:text-white/50'>
                              {t("Just now")}
                            </span>
                          </div>
                          <p className='text-muted-foreground text-[11px] dark:text-white/70'>
                            {t("Let's change this copy to be more punchy.")}
                          </p>
                          <div className='mt-1 flex items-center gap-2'>
                            <button className='flex h-6 items-center justify-center rounded bg-emerald-500/10 px-2 text-[10px] font-medium text-emerald-600 transition hover:bg-emerald-500/20 dark:text-emerald-400'>
                              <HugeiconsIcon icon={CheckmarkCircle02Icon} className='mr-1 h-3 w-3' />{" "}
                              {t("Resolve")}
                            </button>
                            <button className='text-muted-foreground flex h-6 items-center justify-center rounded bg-black/5 px-2 text-[10px] transition hover:bg-black/10 dark:bg-white/10 dark:text-white/70 dark:hover:bg-white/20'>
                              {t("Reply")}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Gradient Fade */}
                <div className='absolute right-0 bottom-0 left-0 h-32 bg-gradient-to-t from-white to-transparent dark:from-[#0a0a0a]' />
              </div>
            </div>
          </div>
        </section>
      </div>
    </section>
  );
};

export default LandinngIntegrations;
