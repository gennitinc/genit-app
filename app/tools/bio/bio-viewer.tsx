"use client";

import { BioPreview, decodeBio, type BioData } from "@/components/free-tools/bio-page";
import { LocalizedText } from "@/components/localized-text";
import Link from "next/link";
import { useEffect, useState } from "react";

/** Renders a link-in-bio page from the data stored in the URL hash. */
export function BioViewer() {
  const [data, setData] = useState<BioData | null | undefined>(undefined);

  useEffect(() => {
    const read = () => setData(decodeBio(window.location.hash));
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  useEffect(() => {
    if (data?.name) document.title = data.name;
  }, [data]);

  if (data === undefined) return <div className='min-h-screen' />;
  if (!data) {
    return (
      <div className='flex min-h-screen flex-col items-center justify-center gap-4 bg-white px-6 text-center dark:bg-black'>
        <p className='text-neutral-700 dark:text-neutral-300'>
          <LocalizedText text={"This link-in-bio page link is incomplete."} />
        </p>
        <Link href='/tools/link-in-bio' className='rounded-full bg-neutral-950 px-5 py-2.5 text-sm font-medium text-white dark:bg-white dark:text-neutral-950'>
          <LocalizedText text={"Create your free page"} />
        </Link>
      </div>
    );
  }
  return <BioPreview data={data} fullScreen />;
}
