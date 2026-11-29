"use client";

import { LocalizedText } from "@/components/localized-text";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Organization } from "@/context/AuthenticatedContext";
import { useToast } from "@/hooks/use-toast";
import {
  BrandBrainItem,
  BrandBrainItemType,
  crawlBrandBrainWebsite,
  createBrandBrainItem,
  deleteBrandBrainItem,
  fetchBrandBrain,
  searchBrandBrain,
  syncBrandBrainFromBrand,
  updateBrandBrainItem,
  uploadBrandBrainDocuments,
} from "@/lib/brand-brain-api";
import { LoadingFileLoader } from "@/utils/Loading";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { SecurityCheckIcon, SparklesIcon, PackageIcon, BrainIcon, File02Icon, Delete02Icon, FloppyDiskIcon, Upload01Icon, GlobeIcon, CheckmarkCircle02Icon, RefreshIcon, ArrowDown01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { useEffect, useMemo, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { translateUI } from "@/lib/i18n";

const typeOptions: Array<{
  value: BrandBrainItemType;
  label: string;
  icon: IconSvgElement;
}> = [
  { value: "instruction", label: "Instruction", icon: SecurityCheckIcon },
  { value: "brand_voice", label: "Voice", icon: SparklesIcon },
  { value: "product", label: "Product", icon: PackageIcon },
  { value: "faq", label: "FAQ", icon: BrainIcon },
  { value: "policy", label: "Policy", icon: File02Icon },
];

const emptyDraft = {
  title: "",
  type: "instruction" as BrandBrainItemType,
  content: "",
  sourceUrl: "",
  tags: "",
};

export function BrandBrainSettings({
  organization,
  readOnly,
}: {
  organization: Organization | null;
  readOnly: boolean;
}) {
  const { t: tUI } = useLanguage();
  const { toast } = useToast();
  const [items, setItems] = useState<BrandBrainItem[]>([]);
  const [canEdit, setCanEdit] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [openSourceIds, setOpenSourceIds] = useState<string[]>([]);
  const [isNewSourceOpen, setIsNewSourceOpen] = useState(false);
  const [draft, setDraft] = useState(emptyDraft);
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [query, setQuery] = useState("");
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);

  const selected = useMemo(
    () => items.find((item) => item._id === selectedId) || null,
    [items, selectedId]
  );

  const editable = canEdit && !readOnly;

  const load = async () => {
    if (!organization?._id) return;
    setLoading(true);
    try {
      const data = await fetchBrandBrain(organization._id);
      setItems(data.items);
      setCanEdit(data.stats.canEdit);
      setSelectedId((current) =>
        current && data.items.some((item) => item._id === current)
          ? current
          : data.items[0]?._id || null
      );
      setOpenSourceIds((current) =>
        current.filter((id) => data.items.some((item) => item._id === id))
      );
    } catch (error: any) {
      toast({
        title: translateUI("Could not load brand brain"),
        description: error?.response?.data?.message || error?.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [organization?._id]);

  useEffect(() => {
    if (!selected) return;
    setDraft({
      title: selected.title,
      type: selected.type,
      content: selected.content,
      sourceUrl: selected.sourceUrl || "",
      tags: (selected.tags || []).join(", "),
    });
  }, [selected]);

  const resetDraft = () => {
    setSelectedId(null);
    setIsNewSourceOpen(true);
    setDraft(emptyDraft);
  };

  const toggleSource = (itemId: string) => {
    setSelectedId(itemId);
    setIsNewSourceOpen(false);
    setOpenSourceIds((current) =>
      current.includes(itemId)
        ? current.filter((id) => id !== itemId)
        : [...current, itemId]
    );
  };

  const tags = () =>
    draft.tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

  const save = async () => {
    if (!organization?._id || !editable) return;
    if (!draft.title.trim() || !draft.content.trim()) {
      toast({
        title: translateUI("Title and content are required"),
        variant: "destructive",
      });
      return;
    }
    setBusy(true);
    try {
      const item = selected
        ? await updateBrandBrainItem(organization._id, selected._id, {
            title: draft.title,
            type: draft.type,
            content: draft.content,
            sourceUrl: draft.sourceUrl,
            tags: tags(),
          })
        : await createBrandBrainItem(organization._id, {
            title: draft.title,
            type: draft.type,
            content: draft.content,
            sourceUrl: draft.sourceUrl,
            tags: tags(),
          });
      setItems((prev) =>
        selected
          ? prev.map((entry) => (entry._id === item._id ? item : entry))
          : [item, ...prev]
      );
      setSelectedId(item._id);
      setIsNewSourceOpen(false);
      setOpenSourceIds((current) =>
        current.includes(item._id) ? current : [item._id, ...current]
      );
      toast({ title: translateUI("Brand brain saved") });
    } catch (error: any) {
      toast({
        title: translateUI("Could not save brand brain"),
        description: error?.response?.data?.message || error?.message,
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!organization?._id || !selected || !editable) return;
    setBusy(true);
    try {
      await deleteBrandBrainItem(organization._id, selected._id);
      setItems((prev) => prev.filter((item) => item._id !== selected._id));
      setOpenSourceIds((current) =>
        current.filter((id) => id !== selected._id)
      );
      resetDraft();
      toast({ title: translateUI("Brain item deleted") });
    } catch (error: any) {
      toast({
        title: translateUI("Could not delete item"),
        description: error?.response?.data?.message || error?.message,
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  };

  const upload = async () => {
    if (!organization?._id || !editable || files.length === 0) return;
    setBusy(true);
    try {
      const created = await uploadBrandBrainDocuments(organization._id, files);
      setItems((prev) => [...created, ...prev]);
      setSelectedId(created[0]?._id || null);
      setIsNewSourceOpen(false);
      setOpenSourceIds((current) => [
        ...created.map((item) => item._id),
        ...current,
      ]);
      setFiles([]);
      toast({ title: translateUI("Documents added") });
    } catch (error: any) {
      toast({
        title: translateUI("Could not upload documents"),
        description: error?.response?.data?.message || error?.message,
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  };

  const crawl = async () => {
    if (!organization?._id || !editable || !websiteUrl.trim()) return;
    setBusy(true);
    try {
      const item = await crawlBrandBrainWebsite(organization._id, {
        url: websiteUrl.trim(),
      });
      setItems((prev) => [item, ...prev]);
      setSelectedId(item._id);
      setIsNewSourceOpen(false);
      setOpenSourceIds((current) =>
        current.includes(item._id) ? current : [item._id, ...current]
      );
      setWebsiteUrl("");
      toast({ title: translateUI("Website learned") });
    } catch (error: any) {
      toast({
        title: translateUI("Could not learn website"),
        description: error?.response?.data?.message || error?.message,
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  };

  const syncBrand = async () => {
    if (!organization?._id || !editable) return;
    setBusy(true);
    try {
      await syncBrandBrainFromBrand(organization._id);
      await load();
      toast({ title: translateUI("Brand synced to brain") });
    } catch (error: any) {
      toast({
        title: translateUI("Could not sync brand"),
        description: error?.response?.data?.message || error?.message,
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  };

  const runSearch = async () => {
    if (!organization?._id || !query.trim()) return;
    try {
      const data = await searchBrandBrain(organization._id, query);
      setMatches(data.chunks);
    } catch (error: any) {
      toast({
        title: translateUI("Search failed"),
        description: error?.response?.data?.message || error?.message,
        variant: "destructive",
      });
    }
  };

  const renderSourceEditor = (showDelete: boolean) => (
    <fieldset disabled={!editable || busy} className='space-y-3'>
      <div className='grid gap-3 md:grid-cols-[1fr_180px]'>
        <div className='space-y-2'>
          <Label>
            <LocalizedText text={"Title"} />
          </Label>
          <Input
            value={draft.title}
            onChange={(e) =>
              setDraft((prev) => ({ ...prev, title: e.target.value }))
            }
            placeholder={tUI("Product facts, voice rules, FAQs")}
          />
        </div>
        <div className='space-y-2'>
          <Label>
            <LocalizedText text={"Type"} />
          </Label>
          <Select
            value={draft.type}
            onValueChange={(value) =>
              setDraft((prev) => ({
                ...prev,
                type: value as BrandBrainItemType,
              }))
            }
          >
            <SelectTrigger className='h-10 w-full rounded-xl border-zinc-200 bg-white dark:border-white/10 dark:bg-white/[0.04]'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {typeOptions.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  <LocalizedText text={type.label} />
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className='space-y-2'>
        <Label>
          <LocalizedText text={"Source URL"} />
        </Label>
        <Input
          value={draft.sourceUrl}
          onChange={(e) =>
            setDraft((prev) => ({
              ...prev,
              sourceUrl: e.target.value,
            }))
          }
          placeholder='https://example.com'
        />
      </div>
      <div className='space-y-2'>
        <Label>
          <LocalizedText text={"Content"} />
        </Label>
        <Textarea
          value={draft.content}
          onChange={(e) =>
            setDraft((prev) => ({ ...prev, content: e.target.value }))
          }
          rows={7}
          placeholder={tUI("Add approved knowledge for AI agents")}
        />
      </div>
      <div className='space-y-2'>
        <Label>
          <LocalizedText text={"Tags"} />
        </Label>
        <Input
          value={draft.tags}
          onChange={(e) =>
            setDraft((prev) => ({ ...prev, tags: e.target.value }))
          }
          placeholder={tUI("brand, product, support")}
        />
      </div>
      {draft.tags.trim() && (
        <div className='flex flex-wrap gap-1.5'>
          {tags().map((tag) => (
            <span
              key={tag}
              className='bg-muted text-muted-foreground rounded-full px-2.5 py-1 text-xs'
            >
              {tag}
            </span>
          ))}
        </div>
      )}
      <div className='flex flex-wrap justify-end gap-2'>
        {showDelete && selected && (
          <Button
            type='button'
            variant='outline'
            onClick={remove}
            disabled={!editable || busy}
          >
            <HugeiconsIcon icon={Delete02Icon} className='mr-2 h-4 w-4' />
            <LocalizedText text={"Delete"} />
          </Button>
        )}
        <Button type='button' onClick={save} disabled={!editable || busy}>
          <HugeiconsIcon icon={FloppyDiskIcon} className='mr-2 h-4 w-4' />
          <LocalizedText text={"Save brain"} />
        </Button>
      </div>
    </fieldset>
  );

  const renderAddSourceTools = () => (
    <div className='grid gap-3 md:grid-cols-2'>
      <div className='border-border rounded-lg border p-3'>
        <Label>
          <LocalizedText text={"Documents"} />
        </Label>
        <div className='mt-2 flex gap-2'>
          <Input
            type='file'
            multiple
            disabled={!editable}
            onChange={(e) => setFiles(Array.from(e.target.files || []))}
          />
          <Button
            type='button'
            variant='outline'
            onClick={upload}
            disabled={!editable || files.length === 0 || busy}
          >
            <HugeiconsIcon icon={Upload01Icon} className='h-4 w-4' />
          </Button>
        </div>
      </div>
      <div className='border-border rounded-lg border p-3'>
        <Label>
          <LocalizedText text={"Website"} />
        </Label>
        <div className='mt-2 flex gap-2'>
          <Input
            value={websiteUrl}
            onChange={(e) => setWebsiteUrl(e.target.value)}
            placeholder='https://example.com'
            disabled={!editable}
          />
          <Button
            type='button'
            variant='outline'
            onClick={crawl}
            disabled={!editable || !websiteUrl.trim() || busy}
          >
            <HugeiconsIcon icon={GlobeIcon} className='h-4 w-4' />
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className='space-y-5'>
      <Card className='overflow-hidden rounded-lg border-zinc-200 shadow-sm dark:border-white/10 dark:bg-white/[0.035] dark:shadow-none'>
        <CardHeader className='border-b border-zinc-200 p-5 dark:border-white/10'>
          <div className='flex flex-col gap-3 md:flex-row md:items-start md:justify-between'>
            <div>
              <CardTitle className='text-base'>
                <LocalizedText text={"Advanced brain"} />
              </CardTitle>
              <CardDescription>
                <LocalizedText text={"Organization details sync"} />
              </CardDescription>
            </div>
            <div className='flex flex-wrap items-center gap-2'>
              <span className='border-border bg-muted/40 text-muted-foreground inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs'>
                <HugeiconsIcon icon={CheckmarkCircle02Icon} className='h-3.5 w-3.5 text-emerald-500' />
                <LocalizedText text={"Sync"} />
              </span>
              <Button
                type='button'
                variant='outline'
                size='sm'
                onClick={syncBrand}
                disabled={!editable || busy}
                className='flex items-center gap-2 border-none bg-transparent'
              >
                {busy ? (
                  <LoadingFileLoader size={12} />
                ) : (
                  <HugeiconsIcon icon={RefreshIcon} className='h-4 w-4' />
                )}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className='space-y-5 p-5'>
          <div className='space-y-2'>
            <div className='flex items-center justify-between'>
              <Label>
                <LocalizedText text={"Sources"} />
              </Label>
              <Button
                type='button'
                variant='ghost'
                size='sm'
                onClick={resetDraft}
                disabled={!editable}
              >
                <LocalizedText text={"New"} />
              </Button>
            </div>
            <div className='border-border divide-border overflow-hidden rounded-lg border'>
              {isNewSourceOpen && (
                <div className='divide-border divide-y'>
                  <button
                    type='button'
                    onClick={() => setIsNewSourceOpen((current) => !current)}
                    className='bg-muted/30 hover:bg-muted/50 flex w-full items-center justify-between gap-3 px-3 py-3 text-left transition-colors'
                  >
                    <div className='min-w-0'>
                      <p className='truncate text-sm font-medium'>
                        <LocalizedText text={"New source"} />
                      </p>
                      <p className='text-muted-foreground mt-1 text-xs'>
                        <LocalizedText
                          text={"Add approved knowledge for AI agents."}
                        />
                      </p>
                    </div>
                    <HugeiconsIcon icon={ArrowDown01Icon} className='text-muted-foreground h-4 w-4 shrink-0 rotate-180 transition-transform' />
                  </button>
                  <div className='bg-muted/20 px-3 py-3'>
                    {renderSourceEditor(false)}
                    <div className='border-border mt-4 border-t pt-4'>
                      {renderAddSourceTools()}
                    </div>
                  </div>
                </div>
              )}
              {loading ? (
                <div className='text-muted-foreground px-3 py-3 text-sm'>
                  <LocalizedText text={"Loading sources..."} />
                </div>
              ) : items.length === 0 ? (
                <div className='text-muted-foreground px-3 py-3 text-sm'>
                  <LocalizedText text={"No sources yet."} />
                </div>
              ) : (
                items.map((item) => {
                  const isActive = selectedId === item._id;
                  const isOpen = openSourceIds.includes(item._id);
                  return (
                    <div key={item._id} className='divide-border divide-y'>
                      <button
                        type='button'
                        onClick={() => toggleSource(item._id)}
                        className={`hover:bg-muted/50 flex w-full items-center justify-between gap-3 px-3 py-3 text-left transition-colors ${
                          isActive ? "bg-muted/30" : ""
                        }`}
                      >
                        <div className='min-w-0'>
                          <p className='truncate text-sm font-medium'>
                            <LocalizedText text={item.title} />
                          </p>
                          <p className='text-muted-foreground mt-1 line-clamp-1 text-xs'>
                            {item.summary || item.content}
                          </p>
                        </div>
                        <HugeiconsIcon icon={ArrowDown01Icon}
                          className={`text-muted-foreground h-4 w-4 shrink-0 transition-transform ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className='bg-muted/20 px-3 py-3'>
                          {isActive ? (
                            renderSourceEditor(true)
                          ) : (
                            <div className='text-muted-foreground text-xs leading-5 whitespace-pre-wrap'>
                              {item.content}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className='overflow-hidden rounded-lg border-zinc-200 shadow-sm dark:border-white/10 dark:bg-white/[0.035] dark:shadow-none'>
        <CardHeader className='border-b border-zinc-200 p-5 dark:border-white/10'>
          <CardTitle className='text-base'>
            <LocalizedText text={"Search brain"} />
          </CardTitle>
          <CardDescription>
            <LocalizedText
              text={"Test what agents retrieve from the saved sources."}
            />
          </CardDescription>
        </CardHeader>
        <CardContent className='p-5'>
          <div className='space-y-3'>
            <div className='flex gap-2'>
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") runSearch();
                }}
                placeholder={tUI("Check what agents will retrieve")}
              />
              <Button type='button' variant='outline' onClick={runSearch}>
                <HugeiconsIcon icon={Search01Icon} className='h-4 w-4' />
              </Button>
            </div>
            {matches.length > 0 && (
              <div className='space-y-2'>
                {matches.slice(0, 4).map((match) => (
                  <div
                    key={`${match.itemId}-${match.text.slice(0, 16)}`}
                    className='bg-muted/40 rounded-md p-2'
                  >
                    <p className='text-xs font-medium'>{match.title}</p>
                    <p className='text-muted-foreground mt-1 line-clamp-2 text-xs'>
                      {match.text}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
