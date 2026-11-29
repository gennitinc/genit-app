"use client";

import { VideoPlayerMessage } from "../video-player-message";
import { DeleteConfirmation } from "./delete-confirmation";
import { MessageActions } from "@/components/chat/messages";
import { LocalizedText } from "@/components/localized-text";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ShinyText from "@/components/ui/shiny-text";
import { useUserContext } from "@/context/AuthenticatedContext";
import { useProjectDesign } from "@/context/DesignProject";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import Loading from "@/utils/Loading";
import { apiResponse, serverUrlSocket } from "@/utils/apiResponse";
import { apiResponseFileUpload } from "@/utils/apiResponseFileUpload";
import { templateApi } from "@/utils/inspire-api";
import { HugeiconsIcon } from "@hugeicons/react";
import { Tick02Icon, PencilEdit01Icon, SquareIcon, Alert02Icon, CircleIcon, RefreshIcon, Video01Icon, MagicWand01Icon, SentIcon, Image01Icon, LayoutGridIcon, SparklesIcon, PlayIcon, GitBranchIcon, ZapIcon, File01Icon, ArrowLeft01Icon, ArrowRight01Icon, Delete02Icon, Download01Icon } from "@hugeicons/core-free-icons";
import { useRouter } from "next/navigation";
import { MaskEditor, toMask } from "react-mask-editor";
import "react-mask-editor/dist/style.css";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { translateUI } from "@/lib/i18n";

import { uiLocale } from "@/lib/i18n";
const getFullUrl = (url: string) => {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }
  const baseUrl = serverUrlSocket
    ? serverUrlSocket.replace(/\/$/, "")
    : "http://localhost:8000";
  return `${baseUrl}${url.startsWith("/") ? "" : "/"}${url}`;
};

interface GenerationItem {
  id: string;
  name: string;
  status: "generated" | "edited" | "stopped" | "error" | "generating";
  type: string; // MIME type (e.g., "image/png", "video/mp4")
  timestamp: string;
  filePath?: string;
  url?: string;
  text?: string;
  videoConfig?: any; // Remotion JSON config
  publishStatus?: "published" | "pending" | "rejected" | null;
  isActive?: boolean; // NEW: Track the currently selected item in a group
  data?: any; // Added for workflow snapshot data
}

interface GenerationGroup {
  _id?: string;
  id?: string;
  title: string;
  timestamp: string;
  items: GenerationItem[];
  isCollapsed?: boolean;
  isLatest: boolean;
  isViewing: boolean;
  isLoading?: boolean;
  hasError?: boolean;
}

interface VersioningMessageProps {
  generation: GenerationGroup;
  onToggle?: (id: string) => void;
  onRetry?: (id: string) => void;
  onCopy?: () => void;
  onReload?: () => void;
  onLike?: () => void;
  onDislike?: () => void;
  onDelete?: () => void;
  onView?: (id: string) => void;
  onRestore?: (id: string) => void;
  className?: string;
  designType?: string; // Design type from project (logo, flier, etc.)
  originalPrompt?: string; // Original prompt from the message
  projectId?: string; // NEW: Project ID for API calls
}

// Helper function to generate animation prompts based on design type
const getAnimationPrompt = (
  designType: string | undefined,
  originalPrompt: string | undefined
): string => {
  const basePrompt = originalPrompt || "Animate this design";

  const prompts: Record<string, string> = {
    logo: `Animate the logo with smooth, professional motion. Add subtle movement like gentle rotation, scaling, or morphing effects. Keep the brand identity intact while bringing the logo to life with elegant transitions. ${basePrompt}`,
    flier: `Animate this flier design with engaging motion graphics. Add dynamic text animations, smooth transitions between elements, and eye-catching visual effects that highlight key information. ${basePrompt}`,
    instagram_post: `Create an animated Instagram post with trendy motion effects. Add smooth transitions, text animations, and dynamic elements that capture attention in the feed. ${basePrompt}`,
    poster: `Animate this poster with cinematic motion. Add dramatic transitions, text reveals, and visual effects that enhance the message and create impact. ${basePrompt}`,
    youtube_thumbnail: `Animate this YouTube thumbnail with dynamic motion. Add eye-catching effects, text animations, and movement that draws viewers in and stands out in search results. ${basePrompt}`,
    facebook_post: `Animate this Facebook post with engaging motion. Add smooth transitions, text animations, and visual effects that increase engagement and catch the viewer's attention. ${basePrompt}`,
    facebook_cover: `Animate this Facebook cover with subtle, professional motion. Add gentle transitions and effects that enhance the design without being distracting. ${basePrompt}`,
    banner: `Animate this banner with dynamic motion graphics. Add smooth transitions, text animations, and visual effects that create impact and draw attention. ${basePrompt}`,
    generic_design: `Animate this design with smooth, professional motion. Add elegant transitions and effects that enhance the visual appeal. ${basePrompt}`,
  };

  return (
    prompts[designType || ""] ||
    `Animate this design with smooth, professional motion. Add elegant transitions and visual effects. ${basePrompt}`
  );
};

// Utility function to format timestamps
const formatTimestamp = (timestamp: string): string => {
  try {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMinutes = Math.floor(
      (now.getTime() - date.getTime()) / (1000 * 60)
    );

    if (diffInMinutes < 1) {
      return "Just now";
    } else if (diffInMinutes < 60) {
      return `${diffInMinutes}m ago`;
    } else if (diffInMinutes < 1440) {
      // Less than 24 hours
      const hours = Math.floor(diffInMinutes / 60);
      return `${hours}h ago`;
    } else {
      // More than 24 hours, show date
      return date.toLocaleDateString(uiLocale(), {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    }
  } catch (error) {
    console.error("Error formatting timestamp:", error);
    return "Unknown time";
  }
};

export function VersioningMessage({
  generation,
  onToggle,
  onRetry,
  onCopy,
  onReload,
  onLike,
  onDislike,
  onDelete,
  onView,
  onRestore,
  className,
  designType,
  originalPrompt,
  projectId,
}: VersioningMessageProps) {
  const { t: tUI } = useLanguage();
  const router = useRouter();
  const { user } = useUserContext();
  const { setFocusedGenerationId, focusedGenerationId } = useProjectDesign();
  const [publishing, setPublishing] = useState<string | null>(null);
  const [checkingPublishStatus, setCheckingPublishStatus] = useState(false);
  const [publishedItems, setPublishedItems] = useState<Set<string>>(new Set());
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Inpaint state
  const [inpaintMode, setInpaintMode] = useState(false);
  const [inpaintItem, setInpaintItem] = useState<GenerationItem | null>(null);
  const [inpaintPrompt, setInpaintPrompt] = useState("");
  const [isInpainting, setIsInpainting] = useState(false);
  const [brushSize, setBrushSize] = useState(20);
  const maskCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Carousel state
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isDeletingItem, setIsDeletingItem] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{
    itemId: string;
    index: number;
  } | null>(null);

  const handleDeleteItem = async () => {
    if (!itemToDelete) return;
    try {
      setIsDeletingItem(true);
      const response = await apiResponse.delete(
        `/project/${projectId}/generation-item`,
        {
          data: {
            generationGroupId: generation.id || generation._id,
            itemId: itemToDelete.itemId,
          },
          withCredentials: true,
        }
      );

      if (response.data?.success) {
        toast({
          title: translateUI("Deleted"),
          description: translateUI("This version has been removed."),
        });

        // Adjust slide index if we deleted the current slide or the last one
        if (currentSlideIndex >= (generation.items?.length || 0) - 1) {
          setCurrentSlideIndex(
            Math.max(0, (generation.items?.length || 0) - 2)
          );
        }
      } else {
        throw new Error(response.data?.message || "Failed to delete item");
      }
    } catch (err: any) {
      toast({
        title: translateUI("Error"),
        description: err?.message || "Failed to delete item",
        variant: "destructive",
      });
    } finally {
      setIsDeletingItem(false);
      setItemToDelete(null);
    }
  };

  // Initialize and auto-switch to newest or active generation
  useEffect(() => {
    if (generation.items.length > 0) {
      // 1. Check if there's an explicitly active item
      const activeIndex = generation.items.findIndex(
        (item: any) => item.isActive
      );
      if (activeIndex !== -1) {
        setCurrentSlideIndex(activeIndex);
      } else {
        // 2. Fallback: default to the first item if none active
        setCurrentSlideIndex(0);
      }
    }
  }, [generation.items.length]);

  // Internal state for collapse if not controlled externally
  const [internalCollapsed, setInternalCollapsed] = useState(
    generation.isCollapsed ?? false
  );

  const isCollapsed = generation.isCollapsed ?? internalCollapsed;

  // Check publish status from server when component mounts or items change
  useEffect(() => {
    const checkPublishStatus = async () => {
      if (!user || generation.items.length === 0) return;

      try {
        setCheckingPublishStatus(true);

        // Get all media URLs from generation items
        const mediaUrls = generation.items
          .map((item) => {
            const url = item.url || item.filePath;
            if (!url) return null;
            // Convert relative URLs to absolute
            return url.startsWith("/") ? `${serverUrlSocket}${url}` : url;
          })
          .filter((url): url is string => url !== null);

        if (mediaUrls.length === 0) return;

        // Check each URL against templates to see if it's published
        const checkPromises = mediaUrls.map(async (mediaUrl) => {
          try {
            // Check if this URL is already published by querying templates
            const response = await apiResponse.get(
              `/templates?mediaUrl=${encodeURIComponent(mediaUrl)}&limit=1`,
              { withCredentials: true }
            );

            if (
              response.data?.success &&
              response.data?.data?.templates?.length > 0
            ) {
              const template = response.data.data.templates[0];
              // Check if it's published by the current user
              const templateUserId = template.userId?._id || template.userId;
              const currentUserId = (user as any)?._id || (user as any)?.id;
              if (
                templateUserId &&
                currentUserId &&
                String(templateUserId) === String(currentUserId)
              ) {
                return { mediaUrl, published: true };
              }
            }
            return { mediaUrl, published: false };
          } catch (error) {
            console.error(
              `Error checking publish status for ${mediaUrl}:`,
              error
            );
            return { mediaUrl, published: false };
          }
        });

        const results = await Promise.all(checkPromises);

        // Create a set of published item IDs
        const publishedSet = new Set<string>();
        generation.items.forEach((item) => {
          const itemUrl = item.url || item.filePath;
          if (!itemUrl) return;

          const fullUrl = itemUrl.startsWith("/")
            ? `${serverUrlSocket}${itemUrl}`
            : itemUrl;

          const result = results.find((r) => r.mediaUrl === fullUrl);
          if (result?.published) {
            publishedSet.add(item.id);
          }
        });

        setPublishedItems(publishedSet);
      } catch (error) {
        console.error("Error checking publish status:", error);
      } finally {
        setCheckingPublishStatus(false);
      }
    };

    checkPublishStatus();
  }, [generation.items, user, serverUrlSocket]);

  const getStatusIcon = (status: GenerationItem["status"]) => {
    const iconMap = {
      generated: <HugeiconsIcon icon={Tick02Icon} className='h-2.5 w-2.5 text-green-500' />,
      edited: <HugeiconsIcon icon={PencilEdit01Icon} className='h-2.5 w-2.5 text-blue-500' />,
      stopped: <HugeiconsIcon icon={SquareIcon} className='h-2.5 w-2.5 text-orange-500' />,
      error: <HugeiconsIcon icon={Alert02Icon} className='h-2.5 w-2.5 text-red-500' />,
      generating: <Loading size={12} />,
    };
    return (
      iconMap[status] || (
        <HugeiconsIcon icon={CircleIcon} className='text-muted-foreground h-2.5 w-2.5' />
      )
    );
  };

  const getStatusColor = (status: GenerationItem["status"]) => {
    const colorMap = {
      generated: "bg-green-500/20 border-green-500/50",
      edited: "bg-blue-500/20 border-blue-500/50",
      stopped: "bg-orange-500/20 border-orange-500/50",
      error: "bg-red-500/20 border-red-500/50",
      generating: "bg-blue-500/20 border-blue-500/50",
    };
    return (
      colorMap[status] || "bg-muted-foreground/20 border-muted-foreground/50"
    );
  };

  const handleToggle = () => {
    if (onToggle) {
      const id = generation._id || generation.id;
      if (id) {
        onToggle(id);
      }
    } else {
      setInternalCollapsed(!internalCollapsed);
    }
  };

  const handleRetry = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onRetry) {
      const id = generation._id || generation.id;
      if (id) {
        onRetry(id);
      }
    }
  };

  const handleView = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onView) {
      const id = generation._id || generation.id;
      if (id) {
        onView(id);
      }
    }
  };

  const handleRestore = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onRestore) {
      const id = generation._id || generation.id;
      if (id) {
        onRestore(id);
      }
    }
  };

  const handlePublishToInspiration = async (
    e: React.MouseEvent,
    item: GenerationItem
  ) => {
    e.stopPropagation();

    if (!user) {
      toast({
        title: translateUI("Authentication required"),
        description: translateUI("Please sign in to publish to inspiration"),
        variant: "destructive",
      });
      router.push("/signin");
      return;
    }

    try {
      setPublishing(item.id);

      const mediaUrl = item.url || item.filePath;
      if (!mediaUrl) {
        throw new Error("Media URL is required");
      }

      const mediaType = item.type?.startsWith("image/")
        ? "image"
        : item.type?.startsWith("video/")
          ? "video"
          : "image";

      // Get full URL if it's a relative path
      let fullMediaUrl = mediaUrl;
      if (mediaUrl.startsWith("/")) {
        fullMediaUrl = `${serverUrlSocket}${mediaUrl}`;
      }

      const response = await templateApi.publishToInspiration({
        mediaUrl: fullMediaUrl,
        thumbnailUrl: fullMediaUrl,
        mediaType,
        prompt: originalPrompt || item.name || "",
        category: designType || "generic_design",
        title: item.name || "User-generated design",
      });

      if (response.success) {
        // Update the published items state
        setPublishedItems((prev) => new Set(prev).add(item.id));
        toast({
          title: translateUI("Published to inspiration"),
          description: translateUI("Your content has been added to the inspiration gallery"),
        });
      } else {
        // Check if it's already published
        if (response.message?.includes("already been published")) {
          setPublishedItems((prev) => new Set(prev).add(item.id));
          toast({
            title: translateUI("Already published"),
            description:
              translateUI("This content has already been published to inspiration"),
          });
        } else {
          throw new Error(response.message || "Failed to publish");
        }
      }
    } catch (error: any) {
      console.error("Error publishing to inspiration:", error);

      // Check if it's a duplicate/conflict error (409 status)
      const errorMessage =
        error?.response?.data?.message || error?.message || "";
      if (
        error?.response?.status === 409 ||
        errorMessage.includes("already been published") ||
        errorMessage.includes("already published")
      ) {
        // Item is already published
        setPublishedItems((prev) => new Set(prev).add(item.id));
        toast({
          title: translateUI("Already published"),
          description: translateUI("This content has already been published to inspiration"),
        });
      } else {
        toast({
          title: translateUI("Publish failed"),
          description:
            errorMessage ||
            "Failed to publish to inspiration. Please try again.",
          variant: "destructive",
        });
      }
    } finally {
      setPublishing(null);
    }
  };

  const handleDownload = async (file: { filePath?: string; name?: string }) => {
    try {
      if (!file || !file.filePath) return;

      const response = await fetch(file.filePath, {
        method: "GET",
      });

      if (!response.ok) {
        throw new Error("Failed to download file");
      }

      const blob = await response.blob();

      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = blobUrl;
      link.download = file.name || "download";
      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error("DOWNLOAD ERROR:", err);
    }
  };

  const handleAnimateDesign = async (item: GenerationItem) => {
    try {
      let imageUrl = item.url || item.filePath;
      if (!imageUrl) return;

      // Convert relative URL to absolute URL for server-side compatibility
      if (imageUrl.startsWith("/")) {
        const baseUrl = serverUrlSocket
          ? serverUrlSocket.replace(/\/$/, "")
          : typeof window !== "undefined"
            ? window.location.origin
            : "";
        imageUrl = baseUrl + imageUrl;
      }

      // Get the animation prompt based on design type
      const animationPrompt = getAnimationPrompt(designType, originalPrompt);

      // Upload the reference image to server (download, upload to S3, return URL)
      let uploadedImageUrl = imageUrl;
      try {
        const { videoGenApi } = await import("@/utils/inspire-api");
        const response =
          await videoGenApi.uploadReferenceImageFromUrl(imageUrl);
        if (response.success && response.data?.imageUrl) {
          uploadedImageUrl = response.data.imageUrl;
        }
      } catch (uploadError) {
        console.error(
          "Failed to upload reference image, using original URL:",
          uploadError
        );
        // Continue with original URL if upload fails
      }

      // Prepare animate data with uploaded S3 URL
      const animateData = {
        type: "video",
        prompt: animationPrompt,
        referenceImageUrls: [uploadedImageUrl],
        designType: designType || "generic_design",
      };

      // Store in localStorage for client-side fallback
      localStorage.setItem("animateDesignData", JSON.stringify(animateData));

      // Build URL with parameters for server-side compatibility
      const params = new URLSearchParams({
        mode: "ai-video-gen",
        animate: "true",
        prompt: encodeURIComponent(animationPrompt),
        referenceImage: encodeURIComponent(uploadedImageUrl),
        designType: designType || "generic_design",
      });

      // Navigate to inspire/create video tab with URL parameters
      router.push(`/inspire/create?${params.toString()}`);
    } catch (error) {
      console.error("Error animating design:", error);
    }
  };

  // Inpaint handler
  const handleInpaint = async () => {
    if (!inpaintItem || !inpaintPrompt.trim()) {
      toast({
        title: translateUI("Missing info"),
        description: translateUI("Please paint a mask area and enter a prompt."),
        variant: "destructive",
      });
      return;
    }

    try {
      setIsInpainting(true);

      const maskCanvas = maskCanvasRef.current;
      if (!maskCanvas) throw new Error("Mask canvas not available");

      // Convert mask canvas to Blob
      const maskBlob = await new Promise<Blob>((resolve, reject) => {
        maskCanvas.toBlob((blob: Blob | null) => {
          if (blob) resolve(blob);
          else reject(new Error("Failed to convert mask to blob"));
        }, "image/png");
      });

      const originalImageUrl =
        inpaintItem.filePath || (inpaintItem as any).url || "";

      const formData = new FormData();
      formData.append("originalImageUrl", originalImageUrl);
      formData.append("files", maskBlob, "mask.png");
      formData.append("prompt", inpaintPrompt.trim());
      formData.append("generationGroupId", generation.id || "");

      // Use the projectId prop passed from TextChatContent
      const response = await apiResponseFileUpload.post(
        `/project/${projectId}/inpaint`,
        formData,
        {
          withCredentials: true,
        }
      );

      if (response.data?.success) {
        toast({
          title: translateUI("Inpaint applied!"),
          description: translateUI("Your edited image has been added to the version card."),
        });
        setInpaintItem(null);
        setInpaintPrompt("");
        setInpaintMode(false);
      } else {
        throw new Error(response.data?.message || "Inpaint failed");
      }
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Inpaint request failed";
      toast({
        title: translateUI("Inpaint failed"),
        description: msg,
        variant: "destructive",
      });
    } finally {
      setIsInpainting(false);
    }
  };

  const [isUpdatingActive, setIsUpdatingActive] = useState(false);
  const handleSetAsActive = async (itemId: string) => {
    try {
      setIsUpdatingActive(true);
      const response = await apiResponse.post(
        `/projects/${projectId}/set-active-generation`,
        {
          generationGroupId: generation.id,
          itemId,
        },
        { withCredentials: true }
      );

      if (response.data?.success) {
        toast({
          title: translateUI("Selection saved"),
          description: translateUI("This version is now the active one for this card."),
        });
        // We'll rely on the parent component or context to refresh the project state
        // if needed, but the current UI state already knows this is selected.
        // Actually, we should ideally update the local generation state if possible,
        // but since it's passed as a prop, we might need a reload signal.
      } else {
        throw new Error(response.data?.message || "Failed to update selection");
      }
    } catch (err: any) {
      toast({
        title: translateUI("Error"),
        description: err?.message || "Failed to set active generation",
        variant: "destructive",
      });
    } finally {
      setIsUpdatingActive(false);
    }
  };

  const renderGenerationContent = () => {
    if (generation.isLoading) {
      return (
        <div className='relative z-10 flex items-center gap-2 rounded-md px-1.5 py-2 sm:gap-3'>
          <div className='flex-shrink-0'>
            <div className='relative z-20 flex h-4 w-4 items-center justify-center rounded-full border-2 border-blue-500/50 bg-blue-500/20 shadow-sm sm:h-5 sm:w-5'>
              <Loading size={12} />
            </div>
          </div>
          <div className='min-w-0 flex-1'>
            <p className='text-muted-foreground text-xs'>
              <LocalizedText text={"Fetching files..."} />
            </p>
          </div>
          <div className='flex-shrink-0'>
            <Badge variant='secondary' className='text-xs'>
              <LocalizedText text={"loading"} />
            </Badge>
          </div>
        </div>
      );
    }

    if (generation.hasError) {
      return (
        <div className='relative z-10 flex items-center gap-2 rounded-md px-1.5 py-2 sm:gap-3'>
          <div className='flex-shrink-0'>
            <div className='relative z-20 flex h-4 w-4 items-center justify-center rounded-full border-2 border-red-500/50 bg-red-500/20 shadow-sm sm:h-5 sm:w-5'>
              <HugeiconsIcon icon={Alert02Icon} className='h-2 w-2 text-red-500 sm:h-2.5 sm:w-2.5' />
            </div>
          </div>
          <div className='min-w-0 flex-1'>
            <p className='text-muted-foreground truncate text-xs font-medium sm:text-sm'>
              <LocalizedText text={"Failed to load files"} />
            </p>
            <p className='text-muted-foreground text-xs'>
              <LocalizedText
                text={"Something went wrong while fetching the data"}
              />
            </p>
          </div>
          <div className='flex-shrink-0'>
            <Button
              variant='ghost'
              size='sm'
              onClick={handleRetry}
              className='h-6 px-2 text-xs text-red-500 hover:text-red-700'
            >
              <HugeiconsIcon icon={RefreshIcon} className='mr-1 h-3 w-3' />
              <LocalizedText text={"Retry"} />
            </Button>
          </div>
        </div>
      );
    }

    const getFileExtension = (filename: string): string => {
      return filename.split(".").pop()?.toUpperCase() || "FILE";
    };

    const getMediaType = (
      mimeType: string
    ): "image" | "video" | "file" | "remotion" | "workflow" | "automation" => {
      if (mimeType?.startsWith("image/")) return "image";
      if (mimeType?.startsWith("video/")) return "video";
      if (mimeType === "application/json+remotion") return "remotion";
      if (mimeType === "application/json+workflow") return "workflow";
      if (mimeType === "application/json+automation") return "automation";
      return "file";
    };

    const renderItemContent = (item: GenerationItem) => {
      const mediaUrl = item.url || item.filePath;
      const mediaType = getMediaType(item.type);
      const fileExt = item.name
        ? getFileExtension(item.name)
        : item.type?.split("/")[1]?.toUpperCase() || "FILE";

      // Check if item is published (from state or item property)
      const isPublished =
        publishedItems.has(item.id) || item.publishStatus === "published";

      if (item.status === "generating") {
        return (
          <>
            <div className='min-w-0 flex-1'>
              <p className='text-foreground truncate text-xs font-medium sm:text-sm'>
                <ShinyText
                  text={item.name || "Generating..."}
                  speed={3}
                  className='text-xs font-medium sm:text-sm'
                />
              </p>
              <p className='text-muted-foreground text-xs'>
                {item.type} • {formatTimestamp(item.timestamp)}
              </p>
            </div>
            <div className='flex-shrink-0'>
              <ShinyText
                text='generating'
                speed={3}
                className='text-xs font-medium text-blue-500 capitalize'
              />
            </div>
          </>
        );
      }

      // Check for Remotion Video Config
      if (item.videoConfig) {
        return (
          <div className='w-full min-w-0 flex-1'>
            <VideoPlayerMessage videoConfig={item.videoConfig} />
            <div className='mt-2 min-w-0 flex-1'>
              <p className='text-foreground truncate text-xs font-medium sm:text-sm'>
                {item.name}
              </p>
              <div className='mt-0.5 flex items-center gap-1'>
                <HugeiconsIcon icon={Video01Icon} className='text-muted-foreground h-3 w-3' />
                <p className='text-muted-foreground text-xs'>
                  <LocalizedText text={"Preview • Remotion"} />
                </p>
              </div>
            </div>
          </div>
        );
      }

      return (
        <>
          <div className='min-w-0 flex-1'>
            {mediaType === "image" && mediaUrl ? (
              <div className='flex w-full flex-col items-start gap-2'>
                {/* Image container — relative so MaskEditor can overlay absolutely */}
                <div
                  className={cn(
                    "bg-muted relative w-full flex-shrink-0 overflow-hidden rounded-md transition-all duration-200",
                    inpaintMode && inpaintItem?.id !== item.id
                      ? "cursor-crosshair border-2 border-violet-400/50 opacity-80 hover:border-violet-500 hover:opacity-100"
                      : inpaintMode && inpaintItem?.id === item.id
                        ? "border-2 border-violet-500 ring-2 ring-violet-500/30"
                        : "border-border border"
                  )}
                  onClick={(e) => {
                    if (!inpaintMode) return;
                    // Only select — never deselect by clicking the active image
                    if (inpaintItem?.id !== item.id) {
                      e.stopPropagation();
                      setInpaintItem(item);
                      setInpaintPrompt("");
                    }
                  }}
                >
                  {/* Base image */}
                  <img
                    src={getFullUrl(mediaUrl)}
                    alt={item.name}
                    className='block h-full w-full object-cover'
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                      const parent = e.currentTarget.parentElement;
                      if (parent) {
                        parent.innerHTML = `<div class="w-full h-full flex items-center justify-center"><svg class="w-6 h-6 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg></div>`;
                      }
                    }}
                  />

                  {/* MaskEditor canvas — absolute on top of image, transparent until painted */}
                  {inpaintMode && inpaintItem?.id === item.id && (
                    <div className='absolute inset-0 z-10 h-full w-full'>
                      <MaskEditor
                        src={getFullUrl(mediaUrl)}
                        canvasRef={
                          maskCanvasRef as React.MutableRefObject<HTMLCanvasElement>
                        }
                        cursorSize={brushSize}
                        onCursorSizeChange={setBrushSize}
                        maskOpacity={0.65}
                        maskColor='#7c3aed'
                        maskBlendMode='normal'
                      />
                    </div>
                  )}

                  {/* "Click to edit" hint — shown in inpaint mode before selection */}
                  {inpaintMode && inpaintItem?.id !== item.id && (
                    <div className='pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-violet-500/10'>
                      <div className='flex items-center gap-1 rounded-full bg-violet-600/80 px-2 py-1 text-xs text-white backdrop-blur-sm'>
                        <HugeiconsIcon icon={MagicWand01Icon} className='h-3 w-3' />
                        <span className='hidden lg:block'>
                          <LocalizedText text={"Click to edit"} />
                        </span>
                        <span className='lg:hidden'>
                          <LocalizedText text={"Only available on desktop"} />
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Painting badge */}
                  {inpaintMode && inpaintItem?.id === item.id && (
                    <div className='absolute top-2 right-2 z-20'>
                      <div className='flex items-center gap-1 rounded-full bg-violet-600 px-2 py-0.5 text-xs text-white'>
                        <HugeiconsIcon icon={MagicWand01Icon} className='h-3 w-3' />
                        <LocalizedText text={"Painting"} />
                      </div>
                    </div>
                  )}
                </div>

                {/* Brush + prompt controls — shown below image when active */}
                {inpaintMode && inpaintItem?.id === item.id && (
                  <div className='w-full space-y-3'>
                    {/* Brush size */}
                    <div className='flex items-center gap-2 px-1'>
                      <span className='text-xs whitespace-nowrap text-violet-400'>
                        <LocalizedText text={"Brush:"} />
                      </span>

                      <input
                        type='range'
                        min={4}
                        max={60}
                        value={brushSize}
                        onChange={(e) => setBrushSize(Number(e.target.value))}
                        className='h-1 flex-1 accent-violet-500'
                      />

                      <span className='text-muted-foreground w-7 text-right text-xs'>
                        {brushSize}
                      </span>
                    </div>

                    {/* Prompt + Actions */}
                    <div className='flex w-full flex-col gap-3'>
                      {/* Prompt box */}
                      <div className='bg-muted/60 flex w-full items-start gap-2 rounded-xl border border-violet-500/40 px-3 py-2 transition-all focus-within:border-violet-500 focus-within:ring-1 focus-within:ring-violet-500/30'>
                        <HugeiconsIcon icon={MagicWand01Icon} className='mt-1 h-4 w-4 flex-shrink-0 text-violet-400' />

                        <textarea
                          value={inpaintPrompt}
                          onChange={(e) => {
                            setInpaintPrompt(e.target.value);
                            e.target.style.height = "auto";
                            e.target.style.height =
                              e.target.scrollHeight + "px";
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                              e.preventDefault();
                              handleInpaint();
                            }
                          }}
                          placeholder={tUI("Describe what to change…")}
                          className='placeholder:text-muted-foreground/60 max-h-40 flex-1 resize-none overflow-y-auto bg-transparent text-sm outline-none'
                          rows={1}
                          disabled={isInpainting}
                          // autoFocus
                        />
                      </div>

                      {/* Buttons */}
                      <div className='flex w-full flex-col gap-2 sm:flex-row'>
                        <Button
                          variant='outline'
                          size='sm'
                          className='text-muted-foreground hover:text-destructive hover:border-destructive h-9 w-full rounded-xl px-4 text-xs sm:w-auto'
                          onClick={() => {
                            if (maskCanvasRef.current) {
                              const ctx =
                                maskCanvasRef.current.getContext("2d");
                              if (ctx) {
                                ctx.clearRect(
                                  0,
                                  0,
                                  maskCanvasRef.current.width,
                                  maskCanvasRef.current.height
                                );
                              }
                            }
                            setInpaintItem(null);
                            setInpaintPrompt("");
                          }}
                          disabled={isInpainting}
                        >
                          <LocalizedText text={"Cancel"} />
                        </Button>

                        <Button
                          onClick={handleInpaint}
                          disabled={isInpainting || !inpaintPrompt.trim()}
                          size='sm'
                          className='h-9 w-full gap-1.5 rounded-xl bg-violet-600 px-4 text-white hover:bg-violet-700 sm:w-auto'
                        >
                          {isInpainting ? (
                            <Loading size={12} />
                          ) : (
                            <HugeiconsIcon icon={SentIcon} className='h-3.5 w-3.5' />
                          )}
                          {isInpainting ? <LocalizedText text={"Applying…"} /> : <LocalizedText text={"Apply"} />}
                        </Button>
                      </div>
                    </div>

                    <p className='text-muted-foreground px-1 text-xs'>
                      <LocalizedText
                        text={"Painted area stays active — click"}
                      />
                      <strong>
                        <LocalizedText text={"Cancel"} />
                      </strong>{" "}
                      <LocalizedText text={"to clear."} />
                    </p>
                  </div>
                )}

                <div className='w-full min-w-0 flex-1'>
                  <p className='text-foreground truncate text-xs font-medium sm:text-sm'>
                    {item.name}
                  </p>
                  <div className='mt-2 flex flex-col gap-2'>
                    <div className='flex items-center gap-1'>
                      <HugeiconsIcon icon={Image01Icon} className='text-muted-foreground h-3 w-3' />
                      <p className='text-muted-foreground text-xs'>
                        <LocalizedText text={"Image •"} />
                        {fileExt}
                      </p>
                    </div>

                    <div className='flex items-center gap-2'>
                      <Button
                        variant='outline'
                        size='sm'
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSetAsActive(item.id);
                          if (setFocusedGenerationId)
                            setFocusedGenerationId(item.id);
                        }}
                        className='border-primary/30 text-primary hidden h-7.5 w-fit gap-1.5 px-2 text-xs hover:bg-indigo-600 hover:bg-indigo-700/5 lg:flex'
                      >
                        <HugeiconsIcon icon={LayoutGridIcon} className='h-3 w-3' />
                        <LocalizedText text={"View"} />
                      </Button>
                      {!isPublished && !item.publishStatus && (
                        <Button
                          variant='outline'
                          size='sm'
                          onClick={(e) => handlePublishToInspiration(e, item)}
                          disabled={publishing === item.id}
                          className='h-7 w-fit gap-1.5 px-2 text-xs'
                        >
                          {publishing === item.id ? (
                            <Loading size={12} />
                          ) : (
                            <HugeiconsIcon icon={SparklesIcon} className='h-3 w-3' />
                          )}
                          {publishing === item.id ? <LocalizedText text={"Publishing..."} /> : <LocalizedText text={"Publish"} />}
                        </Button>
                      )}

                      {(isPublished || item.publishStatus) && (
                        <div className='flex items-center gap-1'>
                          <Badge
                            variant={
                              isPublished || item.publishStatus === "published"
                                ? "default"
                                : item.publishStatus === "pending"
                                  ? "secondary"
                                  : "destructive"
                            }
                            className='h-7 w-fit gap-1.5 px-2 text-xs'
                          >
                            {isPublished || item.publishStatus === "published"
                              ? <LocalizedText text={"Published 🎉"} />
                              : item.publishStatus === "pending"
                                ? <LocalizedText text={"Pending"} />
                                : item.publishStatus === "rejected"
                                  ? <LocalizedText text={"Rejected"} />
                                  : ""}
                          </Badge>
                        </div>
                      )}

                      <Button
                        variant='outline'
                        size='sm'
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAnimateDesign(item);
                        }}
                        className='h-7.5 w-fit gap-1.5 px-2 text-xs'
                      >
                        <HugeiconsIcon icon={PlayIcon} className='h-3 w-3' />
                        <LocalizedText text={"Convert to video"} />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ) : mediaType === "video" && mediaUrl ? (
              <div className='flex w-full flex-col items-start gap-2'>
                <div className='border-border bg-muted relative aspect-video w-full flex-shrink-0 overflow-hidden rounded-md border'>
                  <video
                    src={getFullUrl(mediaUrl)}
                    className='h-full w-full object-cover'
                    muted
                    preload='metadata'
                  />
                  <div className='absolute inset-0 flex items-center justify-center bg-black/20'>
                    <HugeiconsIcon icon={Video01Icon} className='h-4 w-4 text-white' />
                  </div>
                </div>
                <div className='min-w-0 flex-1'>
                  <p className='text-foreground truncate text-xs font-medium sm:text-sm'>
                    {item.name}
                  </p>
                  <div className='mt-2 flex flex-col gap-2'>
                    <div className='flex items-center gap-1'>
                      <HugeiconsIcon icon={Video01Icon} className='text-muted-foreground h-3 w-3' />
                      <p className='text-muted-foreground text-xs'>
                        <LocalizedText text={"Video •"} />
                        {fileExt}
                      </p>
                    </div>
                    {(isPublished || item.publishStatus) && (
                      <div className='flex items-center gap-1'>
                        <Badge
                          variant={
                            isPublished || item.publishStatus === "published"
                              ? "default"
                              : item.publishStatus === "pending"
                                ? "secondary"
                                : "destructive"
                          }
                          className='h-5 px-1.5 text-xs'
                        >
                          {isPublished || item.publishStatus === "published"
                            ? <LocalizedText text={"Published to Inspiration"} />
                            : item.publishStatus === "pending"
                              ? <LocalizedText text={"Pending"} />
                              : item.publishStatus === "rejected"
                                ? <LocalizedText text={"Rejected"} />
                                : ""}
                        </Badge>
                      </div>
                    )}
                    {!isPublished && !item.publishStatus && (
                      <Button
                        variant='outline'
                        size='sm'
                        onClick={(e) => handlePublishToInspiration(e, item)}
                        disabled={publishing === item.id}
                        className='h-7 w-fit gap-1.5 px-2 text-xs'
                      >
                        {publishing === item.id ? (
                          <Loading size={12} />
                        ) : (
                          <HugeiconsIcon icon={SparklesIcon} className='h-3 w-3' />
                        )}
                        {publishing === item.id ? <LocalizedText text={"Publishing..."} /> : <LocalizedText text={"Publish"} />}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ) : mediaType === "workflow" ? (
              <div className='flex w-full flex-col items-start gap-3 rounded-lg border border-violet-500/20 bg-violet-500/5 p-3.5 transition-all duration-200 hover:border-violet-500/30 hover:bg-violet-500/10'>
                <div className='flex w-full items-start gap-3'>
                  <div className='flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg border border-violet-500/20 bg-violet-500/10 text-violet-500 sm:h-12 sm:w-12'>
                    <HugeiconsIcon icon={GitBranchIcon} className='h-5 w-5 sm:h-6 sm:w-6' />
                  </div>
                  <div className='min-w-0 flex-1'>
                    <p className='text-foreground truncate text-xs font-semibold sm:text-sm'>
                      {item.name || <LocalizedText text={"Workflow Canvas"} />}
                    </p>
                    <div className='text-muted-foreground mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs'>
                      <span className='inline-flex items-center gap-1 rounded bg-violet-500/10 px-1.5 py-0.5 font-medium text-violet-500'>
                        <LocalizedText text={"Workflow"} />
                      </span>
                      <span>•</span>
                      <span>
                        {item.data?.nodes?.length || 0}{" "}
                        <LocalizedText text={"nodes"} />
                      </span>
                      <span>•</span>
                      <span>
                        {item.data?.edges?.length || 0}{" "}
                        <LocalizedText text={"connections"} />
                      </span>
                    </div>
                  </div>
                </div>

                <div className='mt-1 flex w-full items-center gap-2'>
                  <Button
                    variant='outline'
                    size='sm'
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSetAsActive(item.id);
                      if (setFocusedGenerationId) {
                        setFocusedGenerationId(item.id);
                        toast({
                          title: translateUI("Canvas loaded"),
                          description: `Loaded snapshot with ${item.data?.nodes?.length || 0} nodes.`,
                        });
                      }
                    }}
                    className={cn(
                      "h-8 w-full gap-1.5 rounded-lg border-violet-500/30 px-3 text-xs font-medium text-violet-600 transition-colors hover:bg-violet-500/10 hover:text-violet-700 sm:w-auto",
                      focusedGenerationId === item.id &&
                        "border-violet-500 bg-violet-500 text-white hover:bg-violet-600 hover:text-white"
                    )}
                  >
                    <HugeiconsIcon icon={LayoutGridIcon} className='h-3.5 w-3.5' />
                    {focusedGenerationId === item.id
                      ? <LocalizedText text={"Viewing Canvas"} />
                      : <LocalizedText text={"View Canvas"} />}
                  </Button>
                </div>
              </div>
            ) : mediaType === "automation" ? (
              <div className='flex w-full flex-col items-start gap-3 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3.5 transition-all duration-200 hover:border-amber-500/30 hover:bg-amber-500/10'>
                <div className='flex w-full items-start gap-3'>
                  <div className='flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg border border-amber-500/20 bg-amber-500/10 text-amber-500 sm:h-12 sm:w-12'>
                    <HugeiconsIcon icon={ZapIcon} className='h-5 w-5 fill-amber-500/10 sm:h-6 sm:w-6' />
                  </div>
                  <div className='min-w-0 flex-1'>
                    <p className='text-foreground truncate text-xs font-semibold sm:text-sm'>
                      {item.name || <LocalizedText text={"Automation Canvas"} />}
                    </p>
                    <div className='text-muted-foreground mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs'>
                      <span className='inline-flex items-center gap-1 rounded bg-amber-500/10 px-1.5 py-0.5 font-medium text-amber-600'>
                        <LocalizedText text={"Automation"} />
                      </span>
                      <span>•</span>
                      <span>
                        {item.data?.nodes?.length || 0}{" "}
                        <LocalizedText text={"nodes"} />
                      </span>
                      <span>•</span>
                      <span>
                        {item.data?.edges?.length || 0}{" "}
                        <LocalizedText text={"connections"} />
                      </span>
                    </div>
                  </div>
                </div>

                <div className='mt-1 flex w-full items-center gap-2'>
                  <Button
                    variant='outline'
                    size='sm'
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSetAsActive(item.id);
                      if (setFocusedGenerationId) {
                        setFocusedGenerationId(item.id);
                        toast({
                          title: translateUI("Automation loaded"),
                          description: `Loaded snapshot with ${item.data?.nodes?.length || 0} nodes.`,
                        });
                      }
                    }}
                    className={cn(
                      "h-8 w-full gap-1.5 rounded-lg border-amber-500/30 px-3 text-xs font-medium text-amber-600 transition-colors hover:bg-amber-500/10 hover:text-amber-700 sm:w-auto",
                      focusedGenerationId === item.id &&
                        "border-amber-500 bg-amber-500 text-white hover:bg-amber-600 hover:text-white"
                    )}
                  >
                    <HugeiconsIcon icon={LayoutGridIcon} className='h-3.5 w-3.5' />
                    {focusedGenerationId === item.id
                      ? <LocalizedText text={"Viewing Canvas"} />
                      : <LocalizedText text={"View Canvas"} />}
                  </Button>
                </div>
              </div>
            ) : (
              <div className='flex items-center gap-2'>
                <div className='border-border bg-muted flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-md border sm:h-12 sm:w-12'>
                  <HugeiconsIcon icon={File01Icon} className='text-muted-foreground h-5 w-5 sm:h-6 sm:w-6' />
                </div>
                <div className='min-w-0 flex-1'>
                  <p className='text-foreground truncate text-xs font-medium sm:text-sm'>
                    {item.name}
                  </p>
                  <div className='mt-0.5 flex items-center gap-1'>
                    <HugeiconsIcon icon={File01Icon} className='text-muted-foreground h-3 w-3' />
                    <p className='text-muted-foreground text-xs'>
                      {item.type || <LocalizedText text={"File"} />} •
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      );
    };

    if (isCollapsed) return null;

    const items = generation.items || [];
    if (items.length === 0) return null;

    // Carousel view: only show the item at currentSlideIndex
    const item = items[currentSlideIndex] || items[0];

    return (
      <div key={item.id} className='group/carousel relative'>
        <div className='hover:bg-muted/5 relative z-10 flex flex-col gap-2 rounded-md px-1.5 py-4 transition-colors sm:gap-3'>
          {renderItemContent(item)}

          {/* Carousel Navigation - only show if more than one item */}
          {items.length > 1 && (
            <div className='border-border/50 mt-2 flex items-center justify-between border-t pt-3'>
              <div className='flex items-center gap-2'>
                <Button
                  variant='ghost'
                  size='icon'
                  className='bg-muted/30 hover:bg-muted h-7 w-7 rounded-full'
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentSlideIndex((prev) =>
                      prev > 0 ? prev - 1 : items.length - 1
                    );
                  }}
                >
                  <HugeiconsIcon icon={ArrowLeft01Icon} className='h-4 w-4' />
                </Button>
                <span className='text-muted-foreground text-[10px] font-medium tracking-wider uppercase'>
                  {currentSlideIndex + 1} / {items.length}
                </span>
                <Button
                  variant='ghost'
                  size='icon'
                  className='bg-muted/30 hover:bg-muted h-7 w-7 rounded-full'
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentSlideIndex((prev) =>
                      prev < items.length - 1 ? prev + 1 : 0
                    );
                  }}
                >
                  <HugeiconsIcon icon={ArrowRight01Icon} className='h-4 w-4' />
                </Button>

                <Button
                  variant='ghost'
                  size='icon'
                  className='bg-muted/30 hover:bg-destructive/10 hover:text-destructive ml-1 h-7 w-7 rounded-full transition-colors'
                  onClick={(e) => {
                    e.stopPropagation();
                    setItemToDelete({
                      itemId: item.id,
                      index: currentSlideIndex,
                    });
                  }}
                  disabled={isDeletingItem}
                  title={tUI("Delete this version")}
                >
                  <HugeiconsIcon icon={Delete02Icon} className='h-3.5 w-3.5' />
                </Button>

                <div className='bg-border/50 mx-1 h-4 w-[1px]' />

                {/* Set as Active toggle */}
                {!item.isActive && (
                  <Button
                    variant='outline'
                    size='sm'
                    className='h-7 rounded-full border-violet-500/30 px-2 text-[10px] text-violet-500 hover:bg-violet-500 hover:text-white'
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSetAsActive(item.id);
                    }}
                    disabled={isUpdatingActive}
                  >
                    <LocalizedText text={"Set as main"} />
                  </Button>
                )}
                {item.isActive && (
                  <div className='flex items-center gap-1.5 rounded-full border border-violet-500/20 bg-violet-500/10 px-2 py-1'>
                    <HugeiconsIcon icon={Tick02Icon} className='h-3 w-3 text-violet-500' />
                    <span className='text-[10px] font-semibold text-violet-600 uppercase'>
                      <LocalizedText text={"main"} />
                    </span>
                  </div>
                )}
              </div>

              {/* Quick indicators (dots) */}
              <div className='flex items-center gap-1.5 px-2'>
                {items.map((_, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      "h-1.5 w-1.5 rounded-full transition-all duration-300",
                      idx === currentSlideIndex
                        ? "w-3 bg-violet-500"
                        : "bg-muted-foreground/30"
                    )}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className={cn("group ml-6 sm:ml-12", className)}>
      <div className='border-border bg-background overflow-hidden rounded-xl border shadow-sm transition-shadow duration-200 hover:shadow-md'>
        {/* Generation Header */}
        <div
          className='hover:bg-muted/50 flex cursor-pointer items-center justify-between p-2 transition-colors duration-150 sm:p-3'
          onClick={handleToggle}
        >
          <div className='flex min-w-0 flex-1 items-center gap-2 sm:gap-3'>
            <div
              className={cn(
                "flex-shrink-0 transition-transform duration-200",
                !isCollapsed && "rotate-90"
              )}
            >
              <HugeiconsIcon icon={ArrowRight01Icon} className='text-muted-foreground h-3 w-3 sm:h-4 sm:w-4' />
            </div>
            <div className='min-w-0 flex-1'>
              <div className='flex flex-wrap items-center justify-between gap-2'>
                <h3 className='text-foreground truncate text-xs font-medium sm:text-sm'>
                  {generation.title}
                </h3>
                <div className='flex flex-row items-center gap-2'>
                  {/* Inpaint (wand) icon — only for image generations */}
                  {generation.items.some((it) =>
                    it.type?.startsWith("image/")
                  ) && (
                    <Button
                      variant='ghost'
                      size='sm'
                      className={cn(
                        "mr-0.5 h-8 w-8 p-0 transition-colors",
                        inpaintMode
                          ? "bg-violet-500/10 text-violet-500"
                          : "text-muted-foreground hover:text-violet-500"
                      )}
                      onClick={(e) => {
                        e.stopPropagation();
                        const next = !inpaintMode;
                        setInpaintMode(next);
                        if (!next) {
                          // Exiting inpaint mode — clear selection
                          setInpaintItem(null);
                          setInpaintPrompt("");
                        }
                      }}
                      title={
                        inpaintMode
                          ? "Exit inpaint mode"
                          : "Inpaint — edit a region"
                      }
                    >
                      <HugeiconsIcon icon={MagicWand01Icon} className='h-4 w-4' />
                    </Button>
                  )}

                  <Button
                    variant='ghost'
                    size='sm'
                    className='mr-1 h-8 w-8 p-0'
                    onClick={(e) => {
                      e.stopPropagation();
                      // Prefer an explicit item from the generation items.
                      const repItem =
                        generation.items?.[0] || generation.items?.slice(-1)[0];
                      if (!repItem) return;
                      handleDownload({
                        filePath: repItem.url || repItem.filePath,
                        name: repItem.name,
                      });
                    }}
                    title={tUI("Download file")}
                  >
                    <HugeiconsIcon icon={Download01Icon} className='h-4 w-4' />
                  </Button>
                  {onDelete && generation.items.length > 1 && (
                    <Button
                      variant='ghost'
                      size='sm'
                      className='text-muted-foreground hover:text-destructive h-8 w-8 p-0'
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowDeleteConfirm(true);
                      }}
                      title={tUI("Delete")}
                    >
                      <HugeiconsIcon icon={Delete02Icon} className='h-4 w-4' />
                    </Button>
                  )}
                  {generation.isLatest && (
                    <Badge className='flex-shrink-0 border-green-500/20 bg-green-500/10 px-1.5 py-0.5 text-xs text-green-600'>
                      <LocalizedText text={"Latest"} />
                    </Badge>
                  )}
                  <p className='text-muted-foreground line-clamp-1 hidden truncate text-xs lg:flex'>
                    {formatTimestamp(generation.timestamp)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Generation Items - Collapsible content */}
        <div
          className={cn(
            "border-border bg-muted/20 overflow-hidden border-t transition-all duration-300 ease-in-out",
            isCollapsed ? "max-h-0 opacity-0" : "max-h-fit opacity-100"
          )}
        >
          <div className='relative space-y-1 overflow-y-auto p-2'>
            {renderGenerationContent()}
          </div>
        </div>
      </div>
      {onDelete && (
        <>
          <DeleteConfirmation
            open={showDeleteConfirm}
            onOpenChange={setShowDeleteConfirm}
            onConfirm={onDelete}
            message='Are you sure you want to delete this? This will delete both the user prompt and AI response, along with all versions after this.'
          />
          <DeleteConfirmation
            open={!!itemToDelete}
            onOpenChange={(open) => !open && setItemToDelete(null)}
            onConfirm={handleDeleteItem}
            message='Are you sure you want to delete this specific version? This action cannot be undone and will remove the image from storage.'
          />
        </>
      )}
    </div>
  );
}

export type { GenerationItem, GenerationGroup };
