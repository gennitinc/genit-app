"use client";

import { MediaAsset } from "@/components/admin/MediaPicker";
import { LocalizedText } from "@/components/localized-text";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import { useMediaQuery } from "@/hooks/use-media-query";
import { LoadingFileLoader } from "@/utils/Loading";
import { apiResponse } from "@/utils/apiResponse";
import { GradientFrame } from "@/utils/gradient-frame";
import { HugeiconsIcon } from "@hugeicons/react";
import { File01Icon, Image01Icon, Download01Icon, Delete02Icon, CheckmarkSquare02Icon, GridViewIcon, ListViewIcon, Upload01Icon, LibraryIcon, ViewIcon } from "@hugeicons/core-free-icons";
import { toast } from "sonner";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { translateUI } from "@/lib/i18n";

const formatFileSize = (bytes?: number) => {
  if (bytes === undefined) return "Unknown";
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const unitIndex = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );
  return `${(bytes / 1024 ** unitIndex).toFixed(unitIndex >= 2 ? 2 : unitIndex)} ${units[unitIndex]}`;
};

export default function BlogLibraryPage() {
  const { t: tUI } = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [scope, setScope] = useState<"organization" | "personal">("personal");
  const [view, setView] = useState<"grid" | "list">("list");
  const [storage, setStorage] = useState<{
    plan: string;
    scope: "organization" | "personal";
    billedTo: "organization-owner" | "user";
    shared: boolean;
    usedBytes: number;
    limitBytes: number;
    remainingBytes: number;
    usagePercent: number;
  } | null>(null);
  const [selectedAsset, setSelectedAsset] = useState<MediaAsset | null>(null);
  const [deleteAssets, setDeleteAssets] = useState<MediaAsset[]>([]);
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isDeleting, setIsDeleting] = useState(false);
  const [dimensions, setDimensions] = useState<{
    width: number;
    height: number;
    duration?: number;
  } | null>(null);
  const isDesktop = useMediaQuery("(min-width: 1024px)");

  const closePreview = () => {
    setSelectedAsset(null);
    setDimensions(null);
  };

  const loadAssets = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const response = await apiResponse.get("/blog/library");
      setAssets(response.data.assets || []);
      setScope(response.data.scope || "personal");
      setStorage(response.data.storage || null);
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || translateUI("Could not load media library")
      );
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    setView(window.matchMedia("(min-width: 1280px)").matches ? "grid" : "list");
    loadAssets();

    const refreshStorage = () => void loadAssets(false);
    window.addEventListener("focus", refreshStorage);
    return () => window.removeEventListener("focus", refreshStorage);
  }, []);

  const upload = async (files?: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      const selectedFiles = Array.from(files);
      let uploadedCount = 0;
      let uploadError = "";
      for (const file of selectedFiles) {
        try {
          const data = new FormData();
          data.append("file", file);
          const response = await apiResponse.post("/blog/upload", data, {
            headers: { "Content-Type": "multipart/form-data" },
          });
          if (response.data.asset) {
            setAssets((current) => [response.data.asset, ...current]);
          }
          if (response.data.storage) setStorage(response.data.storage);
          uploadedCount += 1;
        } catch (error: any) {
          uploadError = error.response?.data?.message || "Upload failed";
          if (error.response?.status === 413) break;
        }
      }
      const failedCount = selectedFiles.length - uploadedCount;
      if (uploadedCount) {
        toast.success(
          `${uploadedCount} media ${uploadedCount === 1 ? "item" : "items"} added`
        );
      }
      if (failedCount) {
        toast.error(uploadError || `${failedCount} uploads failed`);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || translateUI("Upload failed"));
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const remove = async (targets: MediaAsset[]) => {
    const deletedIds = new Set<string>();
    let latestStorage = null;
    let lastError = "";

    for (const asset of targets) {
      try {
        const response = await apiResponse.delete(`/blog/library/${asset._id}`);
        deletedIds.add(asset._id);
        latestStorage = response.data.storage || latestStorage;
      } catch (error: any) {
        lastError = error.response?.data?.message || "Delete failed";
      }
    }

    if (deletedIds.size) {
      setAssets((current) =>
        current.filter((item) => !deletedIds.has(item._id))
      );
      setSelectedIds((current) => {
        const next = new Set(current);
        deletedIds.forEach((id) => next.delete(id));
        return next;
      });
      if (latestStorage) setStorage(latestStorage);
      toast.success(
        `${deletedIds.size} media ${deletedIds.size === 1 ? "item" : "items"} deleted`
      );
    }
    if (deletedIds.size !== targets.length) {
      toast.error(lastError || translateUI("Some media items could not be deleted"));
    }
    return deletedIds;
  };

  const toggleSelection = (id: string) => {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const closeSelection = () => {
    setSelectionMode(false);
    setSelectedIds(new Set());
  };

  const allSelected = assets.length > 0 && selectedIds.size === assets.length;
  const selectedAssets = assets.filter((asset) => selectedIds.has(asset._id));

  const download = async (asset: MediaAsset) => {
    try {
      const response = await apiResponse.get(
        `/blog/library/${encodeURIComponent(asset._id)}/download`,
        { responseType: "blob" }
      );
      const url = URL.createObjectURL(response.data);
      const link = document.createElement("a");
      link.href = url;
      link.download = asset.name;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error: any) {
      toast.error(error.response?.data?.message || translateUI("Download failed"));
    }
  };

  const previewContent = selectedAsset ? (
    <div className='group relative mx-auto w-full max-w-3xl overflow-hidden rounded-3xl px-0 ring-1 ring-black/5 md:p-2 lg:p-6 lg:px-0 dark:bg-white/[0.04] dark:ring-white/10'>
      <GradientFrame />

      <div className='relative z-10 flex flex-col gap-5 rounded-lg bg-white p-4 shadow-sm ring-1 ring-black/5 md:flex-row dark:bg-[#0a0a0a] dark:ring-white/10'>
        <div className='relative flex min-h-[300px] w-full items-center justify-center overflow-hidden rounded-xl bg-black/[0.02] ring-1 ring-black/5 md:w-1/2 dark:bg-white/[0.04] dark:ring-white/10'>
          {selectedAsset.mimeType.startsWith("image") ? (
            <img
              src={selectedAsset.url}
              alt={selectedAsset.name}
              className='h-auto max-h-[60vh] w-auto object-contain'
              onLoad={(event) =>
                setDimensions({
                  width: event.currentTarget.naturalWidth,
                  height: event.currentTarget.naturalHeight,
                })
              }
            />
          ) : selectedAsset.mimeType.startsWith("video") ? (
            <video
              src={selectedAsset.url}
              controls
              autoPlay
              className='h-auto max-h-[60vh] w-auto object-contain'
              onLoadedMetadata={(event) =>
                setDimensions({
                  width: event.currentTarget.videoWidth,
                  height: event.currentTarget.videoHeight,
                  duration: event.currentTarget.duration,
                })
              }
            />
          ) : (
            <div className='flex flex-col items-center gap-3 text-zinc-500'>
              <HugeiconsIcon icon={File01Icon} className='h-14 w-14' />
              <span className='max-w-48 truncate text-xs font-medium uppercase'>
                {selectedAsset.mimeType.split("/")[1] || <LocalizedText text={"File"} />}
              </span>
            </div>
          )}
        </div>

        <div className='flex w-full flex-col justify-between md:w-1/2 md:py-2'>
          <div>
            <div className='flex items-center justify-between gap-4 border-b border-black/5 pb-4 dark:border-white/10'>
              <span className='text-muted-foreground flex items-center gap-2 text-sm dark:text-white/80'>
                <HugeiconsIcon icon={Image01Icon} className='h-4 w-4' />
                <span className='font-medium capitalize'>
                  {selectedAsset.source} {selectedAsset.mimeType.split("/")[0]}
                </span>
              </span>
              <div className='flex items-center gap-2'>
                <button
                  type='button'
                  onClick={() => download(selectedAsset)}
                  className='flex h-8 items-center justify-center gap-1.5 rounded-full bg-indigo-500/10 px-3 text-xs font-medium text-indigo-600 transition hover:bg-indigo-500/20 dark:text-indigo-300'
                >
                  <HugeiconsIcon icon={Download01Icon} className='h-3.5 w-3.5' />{" "}
                  <LocalizedText text={"Download"} />
                </button>
                <button
                  type='button'
                  onClick={() => setDeleteAssets([selectedAsset])}
                  className='flex h-8 items-center justify-center gap-1.5 rounded-full bg-red-500/10 px-3 text-xs font-medium text-red-600 transition hover:bg-red-500/20 dark:text-red-400'
                >
                  <HugeiconsIcon icon={Delete02Icon} className='h-3.5 w-3.5' />{" "}
                  <LocalizedText text={"Delete"} />
                </button>
              </div>
            </div>
            <p
              title={selectedAsset.name}
              className='text-foreground mt-4 truncate text-base font-normal dark:text-white'
            >
              {selectedAsset.name}
            </p>

            <div className='mt-6 space-y-3 rounded-xl bg-black/[0.02] p-4 ring-1 ring-black/5 dark:bg-white/[0.04] dark:ring-white/10'>
              <div className='flex items-center justify-between text-xs'>
                <span className='text-muted-foreground dark:text-white/60'>
                  <LocalizedText text={"Size"} />
                </span>
                <span className='text-foreground font-medium dark:text-white/90'>
                  {formatFileSize(selectedAsset.size)}
                </span>
              </div>
              {(selectedAsset.mimeType.startsWith("image") ||
                selectedAsset.mimeType.startsWith("video")) && (
                <div className='flex items-center justify-between text-xs'>
                  <span className='text-muted-foreground dark:text-white/60'>
                    <LocalizedText text={"Dimensions"} />
                  </span>
                  <span className='text-foreground font-medium dark:text-white/90'>
                    {dimensions
                      ? `${dimensions.width} × ${dimensions.height}px`
                      : <LocalizedText text={"Loading…"} />}
                  </span>
                </div>
              )}
              {selectedAsset.mimeType.startsWith("video") && (
                <div className='flex items-center justify-between text-xs'>
                  <span className='text-muted-foreground dark:text-white/60'>
                    <LocalizedText text={"Duration"} />
                  </span>
                  <span className='text-foreground font-medium dark:text-white/90'>
                    {dimensions?.duration &&
                    Number.isFinite(dimensions.duration)
                      ? `${Math.floor(dimensions.duration / 60)}:${Math.floor(
                          dimensions.duration % 60
                        )
                          .toString()
                          .padStart(2, "0")}`
                      : <LocalizedText text={"Loading…"} />}
                  </span>
                </div>
              )}
              <div className='flex items-center justify-between text-xs'>
                <span className='text-muted-foreground dark:text-white/60'>
                  <LocalizedText text={"Date added"} />
                </span>
                <span className='text-foreground font-medium dark:text-white/90'>
                  {new Intl.DateTimeFormat(undefined, {
                    dateStyle: "medium",
                  }).format(new Date(selectedAsset.createdAt))}
                </span>
              </div>
              <div className='flex items-center justify-between text-xs'>
                <span className='text-muted-foreground dark:text-white/60'>
                  <LocalizedText text={"Library"} />
                </span>
                <span className='text-foreground font-medium capitalize dark:text-white/90'>
                  {scope}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  ) : null;

  return (
    <div className='mx-auto max-w-6xl space-y-6'>
      <div className='flex flex-wrap items-end justify-between gap-4 pb-2'>
        <div>
          <h1 className='text-foreground text-xl font-bold'>
            <LocalizedText text={"Media Library"} />
          </h1>
          <p className='mt-1 text-xs text-zinc-400'>
            {scope === "organization"
              ? <LocalizedText text={"Shared uploads and generated media for the active organization"} />
              : <LocalizedText text={"Your personal uploads and generated media"} />}
          </p>
        </div>
        <div className='flex flex-wrap items-center justify-end gap-2'>
          {selectionMode && (
            <>
              <button
                type='button'
                onClick={() =>
                  setSelectedIds(
                    allSelected
                      ? new Set()
                      : new Set(assets.map((asset) => asset._id))
                  )
                }
                className='flex items-center gap-1.5 rounded-md border border-black/10 px-3 py-2 text-xs font-normal transition hover:bg-zinc-100 dark:border-white/10 dark:hover:bg-zinc-900'
              >
                <input
                  type='checkbox'
                  checked={allSelected}
                  readOnly
                  tabIndex={-1}
                  className='pointer-events-none h-3.5 w-3.5 accent-indigo-600'
                />
                <LocalizedText
                  text={allSelected ? "Clear all" : "Select all"}
                />
              </button>
              <button
                type='button'
                disabled={!selectedIds.size}
                onClick={() => setDeleteAssets(selectedAssets)}
                className='flex items-center gap-1.5 rounded-md bg-red-600 px-3 py-2 text-xs font-normal text-white transition hover:bg-red-500 disabled:opacity-40'
              >
                <HugeiconsIcon icon={Delete02Icon} className='h-3.5 w-3.5' />
                <LocalizedText text={"Delete"} />{selectedIds.size ? ` (${selectedIds.size})` : ""}
              </button>
            </>
          )}
          <button
            type='button'
            onClick={() =>
              selectionMode ? closeSelection() : setSelectionMode(true)
            }
            aria-pressed={selectionMode}
            className={`flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-normal transition ${
              selectionMode
                ? "bg-zinc-200 text-zinc-900 dark:bg-zinc-800 dark:text-white"
                : "border border-black/10 hover:bg-zinc-100 dark:border-white/10 dark:hover:bg-zinc-900"
            }`}
          >
            <HugeiconsIcon icon={CheckmarkSquare02Icon} className='h-3.5 w-3.5' />
            {selectionMode ? <LocalizedText text={"Cancel"} /> : <LocalizedText text={"Select"} />}
          </button>
          <div className='flex rounded-md bg-zinc-100 p-1 dark:bg-zinc-900'>
            <button
              type='button'
              onClick={() => setView("grid")}
              aria-label={tUI("Grid view")}
              aria-pressed={view === "grid"}
              className={`rounded p-1.5 ${view === "grid" ? "bg-white shadow-sm dark:bg-zinc-800" : "text-zinc-500"}`}
            >
              <HugeiconsIcon icon={GridViewIcon} className='h-4 w-4' />
            </button>
            <button
              type='button'
              onClick={() => setView("list")}
              aria-label={tUI("List view")}
              aria-pressed={view === "list"}
              className={`rounded p-1.5 ${view === "list" ? "bg-white shadow-sm dark:bg-zinc-800" : "text-zinc-500"}`}
            >
              <HugeiconsIcon icon={ListViewIcon} className='h-4 w-4' />
            </button>
          </div>
          <input
            ref={inputRef}
            type='file'
            accept='image/*,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.txt,.zip'
            multiple
            className='hidden'
            onChange={(event) => upload(event.target.files)}
          />
          <button
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className='flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-500 disabled:opacity-50'
          >
            {uploading ? (
              <LoadingFileLoader size={20} />
            ) : (
              <HugeiconsIcon icon={Upload01Icon} className='h-4 w-4 font-bold' />
            )}{" "}
            <span className='hidden lg:flex'>
              <LocalizedText text={"Upload"} />
            </span>
          </button>
        </div>
      </div>
      {storage && (
        <div className='rounded-xl border border-black/5 bg-zinc-50 p-3 dark:border-white/10 dark:bg-zinc-900/60'>
          <div className='mb-2 flex items-center justify-between gap-3 text-xs'>
            <span className='font-medium'>
              {storage.plan} {storage.shared ? "organization" : "personal"}{" "}
              <LocalizedText text={"storage"} />
            </span>
            <span className='text-muted-foreground'>
              {formatFileSize(storage.usedBytes)} <LocalizedText text={"of"} />{" "}
              {formatFileSize(storage.limitBytes)}
            </span>
          </div>
          <div className='h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800'>
            <div
              className='h-full rounded-full bg-indigo-500 transition-[width]'
              style={{ width: `${storage.usagePercent}%` }}
            />
          </div>
          {storage.shared && (
            <p className='text-muted-foreground mt-2 text-xs'>
              <LocalizedText
                text={
                  "Shared by all organization members and billed to the organization owner."
                }
              />
            </p>
          )}
        </div>
      )}
      {loading ? (
        <div className='flex h-64 items-center justify-center'>
          <LoadingFileLoader />
        </div>
      ) : assets.length === 0 ? (
        <div className='flex h-64 flex-col items-center justify-center rounded-lg border border-dashed border-zinc-800 text-zinc-500'>
          <HugeiconsIcon icon={LibraryIcon} className='mb-3 h-9 w-9' />
          <p className='text-sm'>
            <LocalizedText text={"No media yet"} />
          </p>
        </div>
      ) : (
        <section
          aria-labelledby='media-gallery-heading'
          className='mt-6 px-1 md:px-2'
        >
          <h2 id='media-gallery-heading' className='sr-only'>
            <LocalizedText text={"Media Gallery"} />
          </h2>
          <div className='mx-auto max-w-7xl'>
            {view === "grid" ? (
              <div className='columns-2 space-y-4 md:columns-3 lg:columns-4'>
                {assets.map((asset) => (
                  <div
                    key={asset._id}
                    className='group relative block w-full break-inside-avoid overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-900'
                  >
                    {selectionMode && (
                      <label className='absolute top-2 left-2 z-20 flex h-7 w-7 cursor-pointer items-center justify-center rounded-md bg-black/70 shadow-sm backdrop-blur-sm'>
                        <input
                          type='checkbox'
                          checked={selectedIds.has(asset._id)}
                          onChange={() => toggleSelection(asset._id)}
                          aria-label={`Select ${asset.name}`}
                          className='h-4 w-4 accent-indigo-600'
                        />
                      </label>
                    )}
                    {asset.mimeType.startsWith("image") ? (
                      <img
                        src={asset.url}
                        alt={asset.name}
                        loading='lazy'
                        className='h-auto max-w-full object-cover object-top transition-transform duration-300 group-hover:scale-105'
                      />
                    ) : asset.mimeType.startsWith("video") ? (
                      <div className='relative aspect-video overflow-hidden'>
                        <video
                          src={asset.url}
                          muted
                          playsInline
                          preload='metadata'
                          className='h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105'
                        />
                        <span className='absolute bottom-2 left-2 rounded-full bg-black/65 px-2 py-1 text-[10px] font-medium text-white backdrop-blur-sm'>
                          <LocalizedText text={"Video"} />
                        </span>
                      </div>
                    ) : (
                      <div className='flex aspect-square flex-col items-center justify-center gap-2 p-4 text-center'>
                        <HugeiconsIcon icon={File01Icon} className='h-9 w-9 text-zinc-400' />
                        <span className='line-clamp-2 text-xs font-medium text-zinc-600 dark:text-zinc-300'>
                          {asset.name}
                        </span>
                      </div>
                    )}
                    <div className='absolute inset-0 flex items-center justify-center gap-2 bg-black/0 opacity-0 transition duration-200 group-focus-within:bg-black/45 group-focus-within:opacity-100 group-hover:bg-black/45 group-hover:opacity-100'>
                      <button
                        type='button'
                        aria-label={`Preview ${asset.name}`}
                        onClick={() => {
                          setDimensions(null);
                          setSelectedAsset(asset);
                        }}
                        className='rounded-full bg-white/95 p-2.5 text-zinc-900 shadow-lg transition hover:scale-105 hover:bg-white focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:outline-none'
                      >
                        <HugeiconsIcon icon={ViewIcon} className='h-4 w-4' />
                      </button>
                      <button
                        type='button'
                        aria-label={`Delete ${asset.name}`}
                        onClick={() => setDeleteAssets([asset])}
                        className='rounded-full bg-white/95 p-2.5 text-red-600 shadow-lg transition hover:scale-105 hover:bg-red-50 focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:outline-none'
                      >
                        <HugeiconsIcon icon={Delete02Icon} className='h-4 w-4' />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className='overflow-hidden rounded-xl border border-black/5 dark:border-white/10'>
                {assets.map((asset) => (
                  <div
                    key={asset._id}
                    className={`flex items-center gap-3 border-b border-black/5 p-3 last:border-b-0 dark:border-white/10 ${
                      selectedIds.has(asset._id) ? "bg-indigo-500/5" : ""
                    }`}
                  >
                    {selectionMode && (
                      <input
                        type='checkbox'
                        checked={selectedIds.has(asset._id)}
                        onChange={() => toggleSelection(asset._id)}
                        aria-label={`Select ${asset.name}`}
                        className='h-4 w-4 shrink-0 accent-indigo-600'
                      />
                    )}
                    <div className='flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-900'>
                      {asset.mimeType.startsWith("image") ? (
                        <img
                          src={asset.url}
                          alt=''
                          loading='lazy'
                          className='h-full w-full object-cover'
                        />
                      ) : asset.mimeType.startsWith("video") ? (
                        <video
                          src={asset.url}
                          muted
                          playsInline
                          preload='metadata'
                          className='h-full w-full object-cover'
                        />
                      ) : (
                        <HugeiconsIcon icon={File01Icon} className='h-5 w-5 text-zinc-400' />
                      )}
                    </div>
                    <div className='min-w-0 flex-1'>
                      <p className='truncate text-sm font-medium'>
                        {asset.name}
                      </p>
                      <p className='text-muted-foreground mt-0.5 text-xs'>
                        {asset.mimeType} · {formatFileSize(asset.size)} ·{" "}
                        {new Intl.DateTimeFormat(undefined, {
                          dateStyle: "medium",
                        }).format(new Date(asset.createdAt))}
                      </p>
                    </div>
                    <button
                      type='button'
                      aria-label={`Preview ${asset.name}`}
                      onClick={() => {
                        setDimensions(null);
                        setSelectedAsset(asset);
                      }}
                      className='rounded-full p-2 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900'
                    >
                      <HugeiconsIcon icon={ViewIcon} className='h-4 w-4' />
                    </button>
                    <button
                      type='button'
                      aria-label={`Download ${asset.name}`}
                      onClick={() => download(asset)}
                      className='rounded-full p-2 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900'
                    >
                      <HugeiconsIcon icon={Download01Icon} className='h-4 w-4' />
                    </button>
                    <button
                      type='button'
                      aria-label={`Delete ${asset.name}`}
                      onClick={() => setDeleteAssets([asset])}
                      className='rounded-full p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30'
                    >
                      <HugeiconsIcon icon={Delete02Icon} className='h-4 w-4' />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {isDesktop ? (
        <Dialog
          open={Boolean(selectedAsset)}
          onOpenChange={(open) => !open && closePreview()}
        >
          <DialogContent className='max-h-[94vh] max-w-3xl overflow-y-auto border-0 bg-transparent p-0 shadow-none'>
            <DialogTitle className='sr-only'>
              {selectedAsset?.name || <LocalizedText text={"Media"} />}
            </DialogTitle>
            {previewContent}
          </DialogContent>
        </Dialog>
      ) : (
        <Drawer
          open={Boolean(selectedAsset)}
          onOpenChange={(open) => !open && closePreview()}
        >
          <DrawerContent className='max-h-[96vh] overflow-y-auto border-0 bg-transparent px-3 pb-3 shadow-none'>
            <DrawerTitle className='sr-only'>
              {selectedAsset?.name || <LocalizedText text={"Media"} />}
            </DrawerTitle>
            {previewContent}
          </DrawerContent>
        </Drawer>
      )}

      <Dialog
        open={deleteAssets.length > 0}
        onOpenChange={(open) => !open && setDeleteAssets([])}
      >
        <DialogContent className='max-w-md overflow-hidden rounded-3xl border-0 bg-black/[0.02] p-5 shadow-none ring-1 ring-black/5 dark:bg-white/[0.04] dark:ring-white/10'>
          <GradientFrame />
          <div className='relative z-10 flex flex-col gap-4 rounded-lg bg-white p-5 shadow-sm ring-1 ring-black/5 dark:bg-[#0a0a0a] dark:ring-white/10'>
            <div className='flex items-start gap-4'>
              <div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-neutral-100 dark:bg-neutral-800'>
                <HugeiconsIcon icon={Delete02Icon} className='h-5 w-5' />
              </div>
              <div>
                <DialogTitle className='text-foreground text-lg font-semibold tracking-tight dark:text-white'>
                  <LocalizedText text={"Delete Media"} />
                </DialogTitle>
                <p className='text-muted-foreground mt-2 text-sm dark:text-white/70'>
                  <LocalizedText text={"Are you sure you want to delete"} />{" "}
                  <span className='text-foreground font-medium dark:text-white'>
                    {deleteAssets.length === 1
                      ? deleteAssets[0]?.name
                      : `${deleteAssets.length} selected media items`}
                  </span>
                  <LocalizedText text={"? This action cannot be undone."} />
                </p>
              </div>
            </div>

            <div className='mt-2 flex justify-end gap-3 border-t border-black/5 pt-4 dark:border-white/10'>
              <button
                type='button'
                disabled={isDeleting}
                onClick={() => setDeleteAssets([])}
                className='text-foreground px-4 py-2 text-sm font-medium ring-1 ring-black/10 transition'
              >
                <LocalizedText text={"Cancel"} />
              </button>
              <button
                type='button'
                disabled={isDeleting}
                onClick={async () => {
                  if (deleteAssets.length) {
                    const targets = deleteAssets;
                    setIsDeleting(true);
                    const deletedIds = await remove(targets);
                    setIsDeleting(false);
                    setDeleteAssets([]);
                    if (selectedAsset && deletedIds.has(selectedAsset._id))
                      closePreview();
                    if (selectionMode && deletedIds.size === targets.length)
                      closeSelection();
                  }
                }}
                className='flex items-center gap-2 rounded-full bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-50'
              >
                {isDeleting ? (
                  <LoadingFileLoader size={20} />
                ) : deleteAssets.length > 1 ? (
                  `Delete ${deleteAssets.length} items`
                ) : (
                  <LocalizedText text={"Delete"} />
                )}
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
