"use client";

import { hostHref } from "@/lib/domains";
import { Logo } from "../logo";
import { SidebarTrigger } from "../ui/sidebar";
import UserPopOver from "../user/userPopOver";
import { LanguageSelect } from "@/components/language-select";
import { LocalizedText } from "@/components/localized-text";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { RefObject } from "react";

interface TopNavWithAuroraProps {
  scrollContainerRef?: RefObject<HTMLDivElement>;
}

export default function TopNavWithAurora({
  scrollContainerRef: _scrollContainerRef,
}: TopNavWithAuroraProps) {
  const pathName = usePathname();

  return (
    <header
      className={cn(
        "sticky top-0 z-30 bg-transparent transition-all duration-300",
        pathName == "/chat" ? "backdrop-blur-sm" : "backdrop-blur-md",
        "h-fit w-full shrink-0"
      )}
    >
      <div className='flex w-full items-center justify-between px-4 py-1.5'>
        <div className='z-20 flex flex-1 items-center'>
          <SidebarTrigger className='z-20 -ml-2 min-[1025px]:hidden' />
          <Link href={hostHref("/visuals")} className='flex items-center gap-1 lg:hidden'>
            <Logo className='ml-4 h-9 w-9' />
            <span className='text-lg font-semibold'>
              <LocalizedText text={"Genit"} />
            </span>
          </Link>
        </div>
        <div className='z-20 flex items-center gap-2'>
          <LanguageSelect
            iconOnly
            className='hover:bg-accent dark:hover:bg-accent h-8 w-auto gap-1 rounded-lg border-transparent bg-transparent px-2 shadow-none dark:bg-transparent'
          />
          <UserPopOver />
        </div>
      </div>
    </header>
  );
}
