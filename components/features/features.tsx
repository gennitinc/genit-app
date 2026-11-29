"use client";

import { GlowingEffect } from "@/components/ui/glowing-effect";
import { HugeiconsIcon } from "@hugeicons/react";
import { CubeIcon, Settings01Icon, LockIcon, SparklesIcon, Search01Icon } from "@hugeicons/core-free-icons";
import { useLanguage } from "@/context/LanguageContext";
import { LocalizedText } from "@/components/localized-text";

function GlowingEffectDemo() {
  const { t: tUI } = useLanguage();
  return (
    <ul className='grid grid-cols-1 grid-rows-none gap-4 md:grid-cols-12 md:grid-rows-3 lg:gap-4 xl:max-h-[34rem] xl:grid-rows-2'>
      <GridItem
        area='md:[grid-area:1/1/2/7] xl:[grid-area:1/1/2/5]'
        icon={<HugeiconsIcon icon={CubeIcon} className='h-4 w-4 text-black dark:text-neutral-400' />}
        title={tUI("Do things the right way")}
        description={tUI("Running out of copy so I'll write anything.")}
      />

      <GridItem
        area='md:[grid-area:1/7/2/13] xl:[grid-area:2/1/3/5]'
        icon={<HugeiconsIcon icon={Settings01Icon} className='h-4 w-4 text-black dark:text-neutral-400' />}
        title={tUI("The best AI code editor ever.")}
        description={tUI("Yes, it's true. I'm not even kidding. Ask my mom if you don't believe me.")}
      />

      <GridItem
        area='md:[grid-area:2/1/3/7] xl:[grid-area:1/5/3/8]'
        icon={<HugeiconsIcon icon={LockIcon} className='h-4 w-4 text-black dark:text-neutral-400' />}
        title={tUI("You should buy Aceternity UI Pro")}
        description={tUI("It's the best money you'll ever spend")}
      />

      <GridItem
        area='md:[grid-area:2/7/3/13] xl:[grid-area:1/8/2/13]'
        icon={<HugeiconsIcon icon={SparklesIcon} className='h-4 w-4 text-black dark:text-neutral-400' />}
        title={tUI("This card is also built by Cursor")}
        description={tUI("I'm not even kidding. Ask my mom if you don't believe me.")}
      />

      <GridItem
        area='md:[grid-area:3/1/4/13] xl:[grid-area:2/8/3/13]'
        icon={<HugeiconsIcon icon={Search01Icon} className='h-4 w-4 text-black dark:text-neutral-400' />}
        title={tUI("Coming soon on Aceternity UI")}
        description={tUI("I'm writing the code as I record this, no shit.")}
      />
    </ul>
  );
}

interface GridItemProps {
  area: string;
  icon: React.ReactNode;
  title: string;
  description: React.ReactNode;
}

const GridItem = ({ area, icon, title, description }: GridItemProps) => {
  return (
    <li className={`min-h-[14rem] list-none ${area}`}>
      <div className='relative h-full rounded-lg border p-2 md:rounded-3xl md:p-3'>
        <GlowingEffect
          spread={40}
          glow={true}
          disabled={false}
          proximity={64}
          inactiveZone={0.01}
        />
        <div className='border-0.75 relative flex h-full flex-col justify-between gap-6 overflow-hidden rounded-xl p-6 md:p-6 dark:shadow-[0px_0px_27px_0px_#2D2D2D]'>
          <div className='relative flex flex-1 flex-col justify-between gap-3'>
            <div className='w-fit rounded-lg border border-gray-600 p-2'>
              {icon}
            </div>
            <div className='space-y-3'>
              <h3 className='-tracking-4 pt-0.5 font-sans text-xl/[1.375rem] font-semibold text-balance text-black md:text-2xl/[1.875rem] dark:text-white'>
                <LocalizedText text={title} />
              </h3>
              <h2 className='font-sans text-sm/[1.125rem] text-black md:text-base/[1.375rem] dark:text-neutral-400 [&_b]:md:font-semibold [&_strong]:md:font-semibold'>
                <LocalizedText text={description} />
              </h2>
            </div>
          </div>
        </div>
      </div>
    </li>
  );
};

export default GlowingEffectDemo;
