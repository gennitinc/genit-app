"use client";

import { hostHref } from "@/lib/domains";
import { Skeleton } from "../ui/skeleton";
import { LocalizedText } from "@/components/localized-text";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { useUserContext } from "@/context/AuthenticatedContext";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { CommunityContent } from "@/types/inspire";
import GridLoading from "@/utils/girdLoading";
import { communityApi } from "@/utils/inspire-api";
import { HugeiconsIcon } from "@hugeicons/react";
import { UserGroupIcon, FavouriteIcon, UserIcon, RefreshIcon, ArrowUp01Icon, ArrowDown01Icon, ViewIcon, Tick02Icon, Copy01Icon, Download01Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Socket, io } from "socket.io-client";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { translateUI } from "@/lib/i18n";

export interface VideoGenerationParamsCallback {
  // Common
  setPrompt: (prompt: string) => void;
  setAspectRatio?: (aspectRatio: string) => void;
  setResolution?: (resolution: string) => void;
  setModel?: (model: any) => void;

  // Video specific
  setPresenter?: (presenter: any) => void;
  setVoice?: (voice: any) => void;
  setDuration?: (duration: number) => void;
  setStartFrame?: (file: File | null) => void;
  setEndFrame?: (file: File | null) => void;
  setReferenceImages?: (images: File[]) => void;

  // Switch to preview tab
  onTabChange: (
    tab: "preview" | "community" | "templates" | "tutorial"
  ) => void;
}

interface VideoCommunityTabProps {
  onPromptSelect: (prompt: string) => void;
  onTabChange: (
    tab: "preview" | "community" | "templates" | "tutorial"
  ) => void;
  onParamsRestore?: VideoGenerationParamsCallback;
}

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(query);
    if (media.matches !== matches) {
      setMatches(media.matches);
    }
    const listener = () => setMatches(media.matches);
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, [matches, query]);

  return matches;
}

export function VideoCommunityTab({
  onPromptSelect,
  onTabChange,
  onParamsRestore,
}: VideoCommunityTabProps) {
  const { user } = useUserContext();
  const router = useRouter();
  const [videos, setVideos] = useState<CommunityContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVideo, setSelectedVideo] = useState<CommunityContent | null>(
    null
  );
  const [likedVideos, setLikedVideos] = useState<Set<string>>(new Set());
  const [likingVideoId, setLikingVideoId] = useState<string | null>(null);
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const socketRef = useRef<Socket | null>(null);
  const [isCommunityPage, setIsCommunityPage] = useState(false);

  const pathname = usePathname();

  // Initialize socket connection
  useEffect(() => {
    const socket = io(
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000",
      {
        transports: ["websocket", "polling"],
      }
    );

    socketRef.current = socket;

    socket.on("connect", () => {});

    socket.on(
      "community:like-updated",
      (data: { contentId: string; likes: number; liked: boolean }) => {
        setVideos((prev) =>
          prev.map((vid) =>
            vid.id === data.contentId
              ? { ...vid, likes: data.likes, isLiked: data.liked }
              : vid
          )
        );
      }
    );

    return () => {
      socket.disconnect();
    };
  }, []);

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        setLoading(true);
        const response = await communityApi.getContent({
          type: "video",
          limit: 30,
          sort: "recent",
        });
        if (response.success && response.data) {
          const fetchedVideos = response.data.content || [];
          setVideos(fetchedVideos);

          // Initialize liked videos set from API response
          const liked = new Set<string>();
          fetchedVideos.forEach((vid) => {
            if (vid.isLiked) {
              liked.add(vid.id);
            }
          });
          setLikedVideos(liked);
        } else {
          console.error("Failed to fetch videos:", response);
          setVideos([]);
        }
      } catch (error) {
        console.error("Error fetching community videos:", error);
        toast({
          title: translateUI("Error"),
          description: translateUI("Failed to load community videos. Please try again."),
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    if (pathname === "/community" || pathname === "/chat") {
      setIsCommunityPage(true);
    } else {
      setIsCommunityPage(false);
    }

    fetchVideos();
  }, []);

  const handleRecreate = async (video: CommunityContent) => {
    // Check if user is authenticated
    if (!user) {
      router.push(hostHref("/signin"));
      return;
    }

    try {
      if (onParamsRestore) {
        // Restore prompt
        onParamsRestore.setPrompt(video.prompt);

        // Restore aspect ratio
        if (video.aspectRatio && onParamsRestore.setAspectRatio) {
          onParamsRestore.setAspectRatio(video.aspectRatio);
        }

        // Restore resolution
        if (video.resolution && onParamsRestore.setResolution) {
          onParamsRestore.setResolution(video.resolution);
        }

        // Restore duration
        if (video.duration && onParamsRestore.setDuration) {
          onParamsRestore.setDuration(parseInt(video.duration) || 8);
        }

        // Restore presenter if available
        if (video.presenterId && onParamsRestore.setPresenter) {
          // Presenter will be set by fetching the presenter object
          // The presenterId is available for the parent to fetch and set
        }

        // Restore voice if available
        if (video.voiceId && onParamsRestore.setVoice) {
          // Voice will be set by fetching the voice object
          // The voiceId is available for the parent to fetch and set
        }

        // Restore start frame and end frame if available
        if (video.startFrameUrl && onParamsRestore.setStartFrame) {
          // Download and set start frame
          try {
            const response = await fetch(video.startFrameUrl);
            const blob = await response.blob();
            const file = new File([blob], "start-frame.jpg", {
              type: blob.type,
            });
            onParamsRestore.setStartFrame(file);
          } catch (error) {
            console.error("Failed to load start frame:", error);
          }
        }

        if (video.endFrameUrl && onParamsRestore.setEndFrame) {
          // Download and set end frame
          try {
            const response = await fetch(video.endFrameUrl);
            const blob = await response.blob();
            const file = new File([blob], "end-frame.jpg", { type: blob.type });
            onParamsRestore.setEndFrame(file);
          } catch (error) {
            console.error("Failed to load end frame:", error);
          }
        }

        // Restore reference images if available
        if (
          video.referenceImageUrls &&
          video.referenceImageUrls.length > 0 &&
          onParamsRestore.setReferenceImages
        ) {
          try {
            const imageFiles = await Promise.all(
              video.referenceImageUrls.map(async (url, index) => {
                const response = await fetch(url);
                const blob = await response.blob();
                return new File([blob], `reference-${index}.jpg`, {
                  type: blob.type,
                });
              })
            );
            onParamsRestore.setReferenceImages(imageFiles);
          } catch (error) {
            console.error("Failed to load reference images:", error);
          }
        }

        // Switch to preview tab
        onParamsRestore.onTabChange("preview");

        toast({
          title: translateUI("Settings restored"),
          description:
            translateUI("All generation parameters have been loaded. Click Generate to create your version."),
        });
      } else {
        // Store recreate data in localStorage for navigation
        const recreateData = {
          type: "video",
          prompt: video.prompt,
          aspectRatio: video.aspectRatio,
          resolution: video.resolution,
          duration: video.duration,
          presenterId: video.presenterId,
          voiceId: video.voiceId,
          startFrameUrl: video.startFrameUrl,
          endFrameUrl: video.endFrameUrl,
          referenceImageUrls: video.referenceImageUrls || [],
        };
        localStorage.setItem("recreateData", JSON.stringify(recreateData));

        // Navigate to create page
        onPromptSelect(video.prompt);
        onTabChange("preview");
        toast({
          title: translateUI("Settings saved"),
          description: translateUI("All parameters will be restored on the create page"),
        });
      }
    } catch (error) {
      // Still allow recreating even if there's an error
      onPromptSelect(video.prompt);
      onTabChange("preview");
    }
  };

  const handleLike = async (e: React.MouseEvent, videoId: string) => {
    e.stopPropagation();

    // Check if user is authenticated
    if (!user) {
      router.push(hostHref("/signin"));
      return;
    }

    try {
      setLikingVideoId(videoId);
      const response = await communityApi.toggleLike(videoId);
      if (response.success && response.data) {
        const isLiked = response.data.liked || false;
        const likes = response.data.likes || 0;

        setVideos((prev) =>
          prev.map((vid) =>
            vid.id === videoId ? { ...vid, likes, isLiked: isLiked } : vid
          )
        );

        if (selectedVideo?.id === videoId) {
          setSelectedVideo((prev) =>
            prev ? { ...prev, likes, isLiked: isLiked } : null
          );
        }

        if (isLiked) {
          setLikedVideos((prev) => new Set(prev).add(videoId));
        } else {
          setLikedVideos((prev) => {
            const newSet = new Set(prev);
            newSet.delete(videoId);
            return newSet;
          });
        }
      }
    } catch (error) {
      console.error("Error toggling like:", error);
      toast({
        title: translateUI("Error"),
        description: translateUI("Failed to update like. Please try again."),
        variant: "destructive",
      });
    } finally {
      setLikingVideoId(null);
    }
  };

  const handleVideoClick = async (video: CommunityContent) => {
    try {
      // Fetch full details
      const response = await communityApi.getById(video.id);
      if (response.success && response.data) {
        setSelectedVideo(response.data);
      } else {
        setSelectedVideo(video);
      }
    } catch (error) {
      // Fallback to basic video data
      setSelectedVideo(video);
    }
  };

  if (loading) {
    return <GridLoading />;
  }

  if (videos.length === 0 && !loading) {
    return (
      <section className=''>
        <div className='flex min-h-[60vh] flex-col items-center justify-center text-center'>
          <div className='mb-4 flex h-16 w-16 items-center justify-center rounded-xl bg-neutral-100 dark:bg-neutral-800'>
            <HugeiconsIcon icon={UserGroupIcon} className='h-8 w-8 text-neutral-400 dark:text-neutral-500' />
          </div>
          <h3 className='mb-2 text-lg font-semibold text-neutral-900 dark:text-white'>
            <LocalizedText text={"No community videos yet"} />
          </h3>
          <p className='mb-6 max-w-sm text-sm text-neutral-500 dark:text-neutral-400'>
            <LocalizedText
              text={"Generate a video and publish it to share with others"}
            />
          </p>
          <div className='flex flex-col gap-3 sm:flex-row'>
            <button
              type='button'
              onClick={() => onTabChange("preview")}
              className='rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200'
            >
              <LocalizedText text={"Create Video"} />
            </button>
            <button
              type='button'
              onClick={() => onTabChange("templates")}
              className='rounded-lg bg-neutral-100 px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700'
            >
              <LocalizedText text={"Browse Templates"} />
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className='p-4 px-0'>
        <div
          className={cn(
            "columns-2 gap-4 lg:columns-4",
            isCommunityPage ? "md:columns-3 lg:columns-4" : ""
          )}
        >
          {videos.map((video, index) => (
            <VideoCard
              key={video.id}
              video={video}
              index={index}
              onRecreate={() => handleRecreate(video)}
              onClick={() => handleVideoClick(video)}
              onView={() => handleVideoClick(video)}
              onLike={handleLike}
              isLiked={likedVideos.has(video.id) || video.isLiked}
              isLiking={likingVideoId === video.id}
            />
          ))}
        </div>
      </section>

      {/* Desktop Dialog */}
      {isDesktop ? (
        <Dialog
          open={!!selectedVideo}
          onOpenChange={() => setSelectedVideo(null)}
        >
          <DialogContent className='flex max-h-[90vh] max-w-2xl flex-col overflow-hidden p-0'>
            {selectedVideo && (
              <VideoDetailContent
                video={selectedVideo}
                onRecreate={() => {
                  handleRecreate(selectedVideo);
                  setSelectedVideo(null);
                }}
                onClose={() => setSelectedVideo(null)}
                onLike={handleLike}
                isLiked={
                  likedVideos.has(selectedVideo.id) || selectedVideo.isLiked
                }
                isLiking={likingVideoId === selectedVideo.id}
              />
            )}
          </DialogContent>
        </Dialog>
      ) : (
        /* Mobile/Tablet Drawer */
        <Drawer
          open={!!selectedVideo}
          onOpenChange={() => setSelectedVideo(null)}
        >
          <DrawerContent className='flex max-h-[85vh] flex-col overflow-hidden'>
            {selectedVideo && (
              <VideoDetailContent
                video={selectedVideo}
                onRecreate={() => {
                  handleRecreate(selectedVideo);
                  setSelectedVideo(null);
                }}
                onClose={() => setSelectedVideo(null)}
                onLike={handleLike}
                isLiked={
                  likedVideos.has(selectedVideo.id) || selectedVideo.isLiked
                }
                isLiking={likingVideoId === selectedVideo.id}
              />
            )}
          </DrawerContent>
        </Drawer>
      )}
    </>
  );
}

function VideoCard({
  video,
  index,
  onRecreate,
  onClick,
  onView,
  onLike,
  isLiked,
  isLiking,
}: {
  video: CommunityContent;
  index: number;
  onRecreate: () => void;
  onClick: () => void;
  onView: () => void;
  onLike?: (e: React.MouseEvent, videoId: string) => void;
  isLiked?: boolean;
  isLiking?: boolean;
}) {
  const { t } = useLanguage();
  const videoRef = useRef<HTMLVideoElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isPlayingRef = useRef(false);
  const [isPaused, setIsPaused] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const isDesktop = useMediaQuery("(min-width: 768px)");

  // Auto-play preview (muted) when entering viewport - All devices for 2 seconds
  useEffect(() => {
    const videoElement = videoRef.current;
    if (!videoElement || !video.videoUrl) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !isPlayingRef.current && !isHovered) {
            // Auto-play preview for 2 seconds (muted) on all devices
            videoElement.currentTime = 0;
            videoElement.muted = true; // Keep muted for preview
            isPlayingRef.current = true;
            setIsPaused(false);
            videoElement
              .play()
              .then(() => {
                // Pause after 2 seconds
                timeoutRef.current = setTimeout(() => {
                  videoElement.pause();
                  videoElement.currentTime = 0; // Reset to beginning
                  isPlayingRef.current = false;
                  setIsPaused(true);
                }, 2000);
              })
              .catch((error) => {
                console.error("Error auto-playing video:", error);
                isPlayingRef.current = false;
                setIsPaused(true);
              });
          } else if (!entry.isIntersecting && !isHovered) {
            // Video is out of viewport, pause and reset
            videoElement.pause();
            videoElement.currentTime = 0;
            videoElement.muted = true; // Reset to muted
            isPlayingRef.current = false;
            setIsPaused(true);
            if (timeoutRef.current) {
              clearTimeout(timeoutRef.current);
              timeoutRef.current = null;
            }
          }
        });
      },
      { threshold: 0.1 }
    );

    observer.observe(videoElement);

    return () => {
      observer.disconnect();
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [video.videoUrl, isHovered]);

  // Handle hover to play (desktop only, with sound)
  const handleMouseEnter = () => {
    if (video.videoUrl && videoRef.current && isDesktop) {
      setIsHovered(true);
      isPlayingRef.current = true;
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      videoRef.current.currentTime = 0;
      videoRef.current.muted = false; // Unmute on hover
      videoRef.current.play().catch((error) => {
        console.error("Error playing video on hover:", error);
      });
      setIsPaused(false);
    }
  };

  const handleMouseLeave = () => {
    if (video.videoUrl && videoRef.current && isDesktop) {
      setIsHovered(false);
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
      videoRef.current.muted = true; // Mute again when leaving
      isPlayingRef.current = false;
      setIsPaused(true);
    }
  };

  // Handle play icon click (mobile only, with sound)
  const handlePlayClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (video.videoUrl && videoRef.current && !isDesktop) {
      videoRef.current.currentTime = 0;
      videoRef.current.muted = false; // Unmute on click
      videoRef.current.play().catch((error) => {
        console.error("Error playing video on click:", error);
      });
      setIsPaused(false);
    }
  };

  // Use aspectRatio from API or randomize for masonry effect
  const aspectRatios = ["1/1", "3/4", "4/5", "9/16", "16/9"];
  const aspectRatio =
    video.aspectRatio?.replace(":", "/") ||
    aspectRatios[index % aspectRatios.length];

  return (
    <div
      onClick={onClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className='group relative mb-4 cursor-pointer break-inside-avoid overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800'
    >
      <div
        className='relative'
        onClick={(e) => {
          e.stopPropagation();
          onView();
        }}
      >
        {video.videoUrl ? (
          <div
            onClick={(e) => {
              e.stopPropagation();
              if (isPaused) {
                handlePlayClick(e as any);
              } else {
                if (videoRef.current) {
                  videoRef.current.pause();
                  setIsPaused(true);
                }
              }
            }}
          >
            <video
              ref={videoRef}
              src={video.videoUrl}
              poster={video.thumbnailUrl}
              muted
              playsInline
              preload='metadata'
              className='w-full object-cover'
              style={{ aspectRatio }}
            />
          </div>
        ) : (
          <img
            src={video.thumbnailUrl}
            alt={video.prompt}
            className='w-full object-cover'
            style={{ aspectRatio }}
          />
        )}
        <div className='absolute inset-0 bg-black/40 opacity-0 transition-opacity group-hover:opacity-100' />

        {/* Likes count and heart icon - Top right, centered together */}
        <div className='absolute top-3 right-3 z-10 flex items-center gap-1.5'>
          {video.likes > 0 && (
            <span className='text-xs font-medium text-white'>
              {video.likes}
            </span>
          )}
          <button
            type='button'
            onClick={(e) => {
              e.stopPropagation();
              onLike?.(e, video.id);
            }}
            disabled={!onLike || isLiking}
            className='flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm transition-all hover:bg-black/70 disabled:cursor-not-allowed disabled:opacity-50'
            title={isLiked ? "Unlike" : "Like"}
          >
            <HugeiconsIcon icon={FavouriteIcon}
              className={`h-4 w-4 transition-all ${
                isLiked ? "fill-red-500 text-red-500" : "fill-none text-white"
              }`}
            />
          </button>
        </div>

        {video && (
          <div className='absolute top-3 left-3 z-10 flex items-center gap-1.5'>
            <span>
              {video.duration}
              <LocalizedText text={"s"} />
            </span>
          </div>
        )}
      </div>
      <div className='absolute right-0 bottom-0 left-0 p-3 opacity-0 transition-opacity group-hover:opacity-100'>
        <div className='mb-2 hidden'>
          <p className='line-clamp-2 text-sm font-medium text-white'>
            {video.prompt}
          </p>
        </div>
        <div className='hidden gap-2 md:flex lg:flex-col'>
          <Link
            href={`/creator/${video.author.name}`}
            onClick={(e) => e.stopPropagation()}
            className='flex w-fit items-center gap-2 transition-opacity hover:opacity-80'
          >
            {video.author.avatar ? (
              <img
                src={video.author.avatar}
                alt={video.author.name}
                className='h-5 w-5 rounded-full object-cover'
              />
            ) : (
              <div className='flex h-5 w-5 items-center justify-center rounded-full bg-neutral-200 dark:bg-neutral-700'>
                <HugeiconsIcon icon={UserIcon} className='h-3 w-3 text-neutral-600 dark:text-neutral-400' />
              </div>
            )}
            <span className='text-xs font-medium text-white/80'>
              {video.author.name}
            </span>
            {video.author.isVerified && (
              <svg
                viewBox='0 0 22 22'
                aria-label={t("Verified account")}
                role='img'
                className='h-3.5 w-3.5 flex-shrink-0'
                data-testid='icon-verified'
                fill='#3b82f6'
              >
                <g>
                  <path d='M20.396 11c-.018-.646-.215-1.275-.57-1.816-.354-.54-.852-.972-1.438-1.246.223-.607.27-1.264.14-1.897-.131-.634-.437-1.218-.882-1.687-.47-.445-1.053-.75-1.687-.882-.633-.13-1.29-.083-1.897.14-.273-.587-.704-1.086-1.245-1.44S11.647 1.62 11 1.604c-.646.017-1.273.213-1.813.568s-.969.854-1.24 1.44c-.608-.223-1.267-.272-1.902-.14-.635.13-1.22.436-1.69.882-.445.47-.749 1.055-.878 1.688-.13.633-.08 1.29.144 1.896-.587.274-1.087.705-1.443 1.245-.356.54-.555 1.17-.574 1.817.02.647.218 1.276.574 1.817.356.54.856.972 1.443 1.245-.224.606-.274 1.263-.144 1.896.13.634.433 1.218.877 1.688.47.443 1.054.747 1.687.878.633.132 1.29.084 1.897-.136.274.586.705 1.084 1.246 1.439.54.354 1.17.551 1.816.569.647-.016 1.276-.213 1.817-.567s.972-.854 1.245-1.44c.604.239 1.266.296 1.903.164.636-.132 1.22-.447 1.68-.907.46-.46.776-1.044.908-1.681s.075-1.299-.165-1.903c.586-.274 1.084-.705 1.439-1.246.354-.54.551-1.17.569-1.816zM9.662 14.85l-3.429-3.428 1.293-1.302 2.072 2.072 4.4-4.794 1.347 1.246z' />
                </g>
              </svg>
            )}
          </Link>
          <button
            type='button'
            onClick={(e) => {
              e.stopPropagation();
              onRecreate();
            }}
            className='flex w-fit items-center gap-1 rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-cyan-600'
          >
            <HugeiconsIcon icon={RefreshIcon} className='h-3 w-3' />
            <span className='hidden md:block'>
              <LocalizedText text={"Recreate"} />
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

function VideoDetailContent({
  video,
  onRecreate,
  onClose,
  onLike,
  isLiked,
  isLiking,
}: {
  video: CommunityContent;
  onRecreate: () => void;
  onClose: () => void;
  onLike?: (e: React.MouseEvent, videoId: string) => void;
  isLiked?: boolean;
  isLiking?: boolean;
}) {
  const { t: tUI } = useLanguage();
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const [copied, setCopied] = useState(false);
  const [showFullPrompt, setShowFullPrompt] = useState(false);
  const videoDetailRef = useRef<HTMLVideoElement>(null);

  // Auto-play video in drawer/dialog when it opens
  useEffect(() => {
    const videoElement = videoDetailRef.current;
    if (!videoElement || !video.videoUrl) return;

    // Auto-play when dialog/drawer opens (unmuted, with controls)
    videoElement.currentTime = 0;
    videoElement.muted = false; // Unmute for dialog playback
    videoElement.play().catch((error) => {
      console.error("Error auto-playing video in dialog:", error);
    });

    return () => {
      // Cleanup: pause video when dialog closes
      if (videoElement) {
        videoElement.pause();
        videoElement.currentTime = 0;
      }
    };
  }, [video.videoUrl]);

  return (
    <div className='flex h-full max-h-[90vh] flex-col overflow-hidden'>
      <div className='min-h-0 flex-1 overflow-y-auto'>
        {/* Video Preview */}
        <div className='relative w-full bg-neutral-100 dark:bg-neutral-800'>
          {video.videoUrl ? (
            <video
              ref={videoDetailRef}
              src={video.videoUrl}
              poster={video.thumbnailUrl}
              controls
              playsInline
              preload='auto'
              autoPlay
              className='h-auto w-full object-contain'
            />
          ) : (
            <img
              src={video.thumbnailUrl}
              alt={video.prompt}
              className='h-auto w-full object-contain'
            />
          )}
        </div>

        <div className='space-y-4 px-6'>
          {/* Prompt */}
          <div>
            <h3 className='mb-1 text-sm font-medium text-neutral-500 dark:text-neutral-400'>
              <LocalizedText text={"Prompt"} />
            </h3>
            <div>
              <p
                className={`text-sm text-neutral-900 dark:text-white ${
                  !showFullPrompt ? "line-clamp-2" : ""
                }`}
              >
                {video.prompt}
              </p>
              {(video.prompt.split("\n").length > 2 ||
                (video.prompt.length > 200 && !showFullPrompt)) && (
                <button
                  type='button'
                  onClick={() => setShowFullPrompt(!showFullPrompt)}
                  className='mt-1 flex items-center gap-1 text-xs font-medium text-neutral-500 transition-colors hover:text-neutral-700 dark:text-neutral-400 dark:hover:text-neutral-300'
                >
                  {showFullPrompt ? (
                    <>
                      <LocalizedText text={"View less"} />
                      <HugeiconsIcon icon={ArrowUp01Icon} className='h-3 w-3' />
                    </>
                  ) : (
                    <>
                      <LocalizedText text={"View more"} />
                      <HugeiconsIcon icon={ArrowDown01Icon} className='h-3 w-3' />
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Creator Info */}
          <Link
            href={`/creator/${video.author.name}`}
            className='flex items-center gap-3 rounded-lg bg-neutral-50 p-3 transition-colors hover:bg-neutral-100 dark:bg-neutral-900 dark:hover:bg-neutral-800'
          >
            {video.author.avatar ? (
              <img
                src={video.author.avatar}
                alt={video.author.name}
                className='h-10 w-10 rounded-full object-cover'
              />
            ) : (
              <div className='flex h-10 w-10 items-center justify-center rounded-full bg-neutral-200 dark:bg-neutral-700'>
                <HugeiconsIcon icon={UserIcon} className='h-5 w-5 text-neutral-600 dark:text-neutral-400' />
              </div>
            )}
            <div className='flex-1'>
              <div className='flex items-center gap-1.5'>
                <p className='text-sm font-medium text-neutral-900 dark:text-white'>
                  {video.author.name}
                </p>
                {video.author.isVerified && (
                  <svg
                    viewBox='0 0 22 22'
                    aria-label={tUI("Verified account")}
                    role='img'
                    className='h-4 w-4 flex-shrink-0'
                    data-testid='icon-verified'
                    fill='#3b82f6'
                  >
                    <g>
                      <path d='M20.396 11c-.018-.646-.215-1.275-.57-1.816-.354-.54-.852-.972-1.438-1.246.223-.607.27-1.264.14-1.897-.131-.634-.437-1.218-.882-1.687-.47-.445-1.053-.75-1.687-.882-.633-.13-1.29-.083-1.897.14-.273-.587-.704-1.086-1.245-1.44S11.647 1.62 11 1.604c-.646.017-1.273.213-1.813.568s-.969.854-1.24 1.44c-.608-.223-1.267-.272-1.902-.14-.635.13-1.22.436-1.69.882-.445.47-.749 1.055-.878 1.688-.13.633-.08 1.29.144 1.896-.587.274-1.087.705-1.443 1.245-.356.54-.555 1.17-.574 1.817.02.647.218 1.276.574 1.817.356.54.856.972 1.443 1.245-.224.606-.274 1.263-.144 1.896.13.634.433 1.218.877 1.688.47.443 1.054.747 1.687.878.633.132 1.29.084 1.897-.136.274.586.705 1.084 1.246 1.439.54.354 1.17.551 1.816.569.647-.016 1.276-.213 1.817-.567s.972-.854 1.245-1.44c.604.239 1.266.296 1.903.164.636-.132 1.22-.447 1.68-.907.46-.46.776-1.044.908-1.681s.075-1.299-.165-1.903c.586-.274 1.084-.705 1.439-1.246.354-.54.551-1.17.569-1.816zM9.662 14.85l-3.429-3.428 1.293-1.302 2.072 2.072 4.4-4.794 1.347 1.246z' />
                    </g>
                  </svg>
                )}
              </div>
              <p className='text-xs text-neutral-500 dark:text-neutral-400'>
                <LocalizedText text={"Creator"} />
              </p>
            </div>
          </Link>

          {/* Stats */}
          <div className='m-2 flex items-center gap-4'>
            <div className='flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-400'>
              <HugeiconsIcon icon={FavouriteIcon} className='h-4 w-4' />
              <span>
                {video.likes} <LocalizedText text={"likes"} />
              </span>
            </div>
            <div className='flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-400'>
              <HugeiconsIcon icon={ViewIcon} className='h-4 w-4' />
              <span>
                {video.views} <LocalizedText text={"views"} />
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Actions - Fixed at bottom */}
      <div className='shrink-0 border-t bg-neutral-50 px-6 py-4 dark:bg-neutral-900'>
        <div className='flex gap-2'>
          <button
            type='button'
            onClick={onRecreate}
            className='flex flex-1 items-center justify-center gap-2 rounded-lg bg-cyan-500 px-4 py-2.5 font-medium text-white transition-colors hover:bg-cyan-600'
          >
            <HugeiconsIcon icon={RefreshIcon} className='h-4 w-4' />
            <LocalizedText text={"Recreate"} />
          </button>
          <button
            type='button'
            onClick={() => {
              navigator.clipboard.writeText(video.prompt);
              setCopied(true);
              toast({
                title: translateUI("Prompt copied"),
                description: translateUI("Copied to clipboard"),
              });
              setTimeout(() => setCopied(false), 2000);
            }}
            className='rounded-lg bg-neutral-100 px-4 py-2.5 text-neutral-900 transition-colors hover:bg-neutral-200 dark:bg-neutral-800 dark:text-white dark:hover:bg-neutral-700'
          >
            {copied ? (
              <HugeiconsIcon icon={Tick02Icon} className='h-4 w-4 text-green-500' />
            ) : (
              <HugeiconsIcon icon={Copy01Icon} className='h-4 w-4' />
            )}
          </button>
          <button
            type='button'
            onClick={async () => {
              try {
                const url =
                  video.videoUrl || video.mediaUrl || video.thumbnailUrl;
                if (!url) {
                  toast({
                    title: translateUI("Error"),
                    description: translateUI("No media available to download"),
                    variant: "destructive",
                  });
                  return;
                }
                const response = await fetch(url);
                const blob = await response.blob();
                const downloadUrl = window.URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.href = downloadUrl;
                link.download = `genit-${video.id}.${video.videoUrl ? "mp4" : "jpg"}`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                window.URL.revokeObjectURL(downloadUrl);
                toast({
                  title: translateUI("Download started"),
                  description: translateUI("Your download has started"),
                });
              } catch (error) {
                console.error("Error downloading:", error);
                toast({
                  title: translateUI("Error"),
                  description: translateUI("Failed to download media"),
                  variant: "destructive",
                });
              }
            }}
            className='rounded-lg bg-neutral-100 px-4 py-2.5 text-neutral-900 transition-colors hover:bg-neutral-200 dark:bg-neutral-800 dark:text-white dark:hover:bg-neutral-700'
          >
            <HugeiconsIcon icon={Download01Icon} className='h-4 w-4' />
          </button>
        </div>
      </div>
    </div>
  );
}
