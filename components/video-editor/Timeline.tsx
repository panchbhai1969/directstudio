import React, { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { thumbnailBatchProcessor, thumbnailCache, ThumbnailData } from "@/lib/thumbnailExtractor";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select as SelectShadCN,
  SelectContent as SelectContentShadCN,
  SelectGroup as SelectGroupShadCN,
  SelectItem as SelectItemShadCN,
  SelectTrigger as SelectTriggerShadCN,
  SelectValue as SelectValueShadCN,
} from "@/components/ui/select";
import { AiFillPauseCircle, AiFillPlayCircle, AiOutlineFullscreen } from "react-icons/ai";
import { ZoomInIcon, VolumeIcon, VolumeXIcon, Volume2Icon, Loader2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useExportPayment } from "@/hooks/useExportPayment";
import { ExportPaymentModal } from "@/components/payment/ExportPaymentModal";

// Import types from videoSegments types file
import { Segment, MovieSegment, ImageSegment, WebGLCanvasHandle } from "@/types/videoSegemnts";




interface TimelineProps {
  // State variables
  downloadDialog: boolean;
  setDownloadDialog: (value: boolean) => void;
  isPlaying: boolean;
  setEditTranscription: (value: boolean) => void;
  movieSegments: MovieSegment[];
  isProcessing: boolean;
  loadingFromServerMessage: string;
  videoSrc: string | null;
  currentTime: number;
  projectHash?: string;
  canvasWidth: number;
  setCanvasWidth: (value: number) => void;
  canvasHeight: number;
  setCanvasHeight: (value: number) => void;
  canvasMultiplier: number;
  setCanvasMultiplier: (value: number) => void;
  backgroundAudioVolumeMultiplier: number;
  setBackgroundAudioVolumeMultiplier: (value: number) => void;
  musicAudioVolumeMultiplier: number;
  setMusicAudioVolumeMultiplier: (value: number) => void;
  zoom: number;
  setZoom: (value: number) => void;
  selectedSegmentId: number | null;
  imageSegments: ImageSegment[];
  duration: number;
  markerLeft: number;
  baseWidth: number;
  
  // Refs
  WebGLCanvasRef: React.RefObject<WebGLCanvasHandle>;
  trackWrapperRef: React.RefObject<HTMLDivElement>;
  
  // Functions
  handlePlayPause: () => void;
  formatTime: (time: number) => string;
  generateTimeMarkings: () => { markings: number[]; majorInterval: number };
  getCompressedTotal: () => number;
  handleMouseMove: (e: React.MouseEvent) => void;
  handleMouseUpMarker: () => void;
  handleSegmentClick: (id: number, skipSeek?: boolean) => void;
  handleSegmentDragStart: (id: number, index: number) => void;
  handleSegmentDragOver: (index: number) => void;
  handleSegmentDragEnd: () => void;
  handleSplitSegment: () => void;
  handleDeleteSegment: () => void;
  handleUndo: () => void;
  handleRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  handleMouseDownMarker: (e: React.MouseEvent) => void;
  setCurrentImageSegmentUnit: (segment: ImageSegment) => void;
  setCurrentGeneratedImage: (src: string) => void;
  setTransition: (value: string | undefined) => void;
  setMotionDirection: (value: string | undefined) => void;
  setImagePositionX: (value: number) => void;
  setImagePositionY: (value: number) => void;
  setCurrentImageWidth: (value: number) => void;
  setCurrentImageHeight: (value: number) => void;
  setCurrentImageRemoveBackground: (value: boolean) => void;
  setEditMode: (value: boolean) => void;
  seTtextForGeneration: (value: string) => void;
  setOpen: (value: boolean) => void;
  setCurrentTime: (value: number) => void;
  currentTimeReferrence: { current: number };
}

export default function Timeline(props: TimelineProps) {
  const [hoverPosition, setHoverPosition] = React.useState<number | null>(null);
  const [segmentThumbnails, setSegmentThumbnails] = useState<Map<number, ThumbnailData[]>>(new Map());
  const [loadingThumbnails, setLoadingThumbnails] = useState<Set<number>>(new Set());
  const markerRef = React.useRef<HTMLDivElement>(null);
  
  // Payment state
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paidProjects, setPaidProjects] = useState<Set<string>>(new Set());
  const [isCheckingPayment, setIsCheckingPayment] = useState(false);
  const { checkPaymentStatus } = useExportPayment();
  
  const {
    downloadDialog,
    setDownloadDialog,
    isPlaying,
    setEditTranscription,
    movieSegments,
    isProcessing,
    loadingFromServerMessage,
    videoSrc,
    currentTime,
    canvasWidth,
    setCanvasWidth,
    canvasHeight,
    setCanvasHeight,
    canvasMultiplier,
    setCanvasMultiplier,
    backgroundAudioVolumeMultiplier,
    setBackgroundAudioVolumeMultiplier,
    musicAudioVolumeMultiplier,
    setMusicAudioVolumeMultiplier,
    zoom,
    setZoom,
    selectedSegmentId,
    imageSegments,
    duration,
    markerLeft,
    baseWidth,
    WebGLCanvasRef,
    trackWrapperRef,
    handlePlayPause,
    formatTime,
    generateTimeMarkings,
    getCompressedTotal,
    handleMouseMove,
    handleMouseUpMarker,
    handleSegmentClick,
    handleSegmentDragStart,
    handleSegmentDragOver,
    handleSegmentDragEnd,
    handleSplitSegment,
    handleDeleteSegment,
    handleUndo,
    handleRedo,
    canUndo,
    canRedo,
    handleMouseDownMarker,
    setCurrentImageSegmentUnit,
    setCurrentGeneratedImage,
    setTransition,
    setMotionDirection,
    setImagePositionX,
    setImagePositionY,
    setCurrentImageWidth,
    setCurrentImageHeight,
    setCurrentImageRemoveBackground,
    setEditMode,
    seTtextForGeneration,
    setOpen,
    setCurrentTime,
    currentTimeReferrence
  } = props;

  // Extract thumbnails for visible segments
  const extractThumbnailsForSegment = useCallback(async (segment: Segment) => {
    // Skip if already loading or loaded
    if (loadingThumbnails.has(segment.id) || segmentThumbnails.has(segment.id)) {
      return;
    }

    // Check cache first
    const cached = thumbnailCache.get(segment.src, segment.start, segment.end);
    if (cached) {
      setSegmentThumbnails(prev => new Map(prev).set(segment.id, cached));
      return;
    }

    // Mark as loading
    setLoadingThumbnails(prev => new Set(prev).add(segment.id));

    try {
      // Use batch processor for better performance
      const thumbnails = await thumbnailBatchProcessor.extractThumbnails(
        segment.src,
        segment.start,
        segment.end
      );

      // Cache and set thumbnails
      thumbnailCache.set(segment.src, segment.start, segment.end, thumbnails);
      setSegmentThumbnails(prev => new Map(prev).set(segment.id, thumbnails));
    } catch (error) {
      console.error('Failed to extract thumbnails for segment', segment.id, error);
    } finally {
      setLoadingThumbnails(prev => {
        const newSet = new Set(prev);
        newSet.delete(segment.id);
        return newSet;
      });
    }
  }, [loadingThumbnails, segmentThumbnails]);

  // Extract thumbnails when movieSegments change
  useEffect(() => {
    // Extract thumbnails for all movieSegments
    movieSegments.forEach((segment, index) => {
      // Convert MovieSegment to Segment format for thumbnail extraction
      const compatSegment: Segment = {
        id: index,
        start: segment.videoStart,
        end: segment.videoEnd,
        src: segment.src,
        offset: 0,
        timelineStart: segment.startTimeline,
        timelineEnd: segment.endTimeline,
        timelineOffset: 0
      };
      extractThumbnailsForSegment(compatSegment);
    });
  }, [movieSegments, extractThumbnailsForSegment]);

    return (
        <div className="flex items-center justify-center">


            <div className="items-center justify-center">
                {/* Playback & timeline controls */}
                {true && (
                    <div className="flex flex-col gap-3 items-center mx-auto max-w-6xl sm:px-6 lg:px-8 py-5">



                        {/* Split, Undo/Redo, Download */}
                        <div className="flex  gap-3 items-center">


                            {/* <Button
                            onClick={() => { if (canvasRef.current && videoRef.current) { downloadVideoWithAudio(canvasRef as React.RefObject<HTMLCanvasElement>, videoRef as React.RefObject<HTMLVideoElement>) } }}
                            disabled={!videoSrc || isProcessing}
                            className="bg-blue-600 text-white rounded disabled:bg-gray-300"
                        >
                            {isProcessing ? "Encoding..." : "Download"}
                        </Button> */}
                            {!isPlaying ? (
                                <AlertDialog open={downloadDialog} onOpenChange={setDownloadDialog}>
                                    <AlertDialogTrigger asChild>
                                        <Button 
                                            variant="outline" 
                                            className="rounded" 
                                            title="Pause video to export"
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <span className="text-sm">📂 Export</span>
                                        </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent className="shadow-xl rounded-lg p-6 bg-background">
                                        <AlertDialogHeader>
                                            <AlertDialogTitle className="text-xl font-bold">
                                                Ready to Export Your Video? 🎬
                                            </AlertDialogTitle>
                                            <AlertDialogDescription className="mt-4 space-y-4">
                                                {/* Export Information */}
                                                <div className="bg-muted/50 p-4 rounded-lg space-y-2">
                                                    <h4 className="font-semibold text-primary">Export Details:</h4>
                                                    <ul className="space-y-1 text-sm">
                                                        <li>📹 Video Duration: {movieSegments.length > 0 ? formatTime(movieSegments[movieSegments.length - 1].endTimeline) : '0:00'}</li>
                                                        <li>📐 Resolution: {canvasWidth} × {canvasHeight}</li>
                                                        {/* <li>🎞️ Segments: {movieSegments.length}</li> */}
                                                    </ul>
                                                </div>

                                                {/* Important Notice */}
                                                <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 p-3 rounded-lg">
                                                    <p className="text-sm font-medium text-amber-900 dark:text-amber-200">
                                                        ⚠️ Important: Keep this tab active during export
                                                    </p>
                                                    <p className="text-xs text-amber-800 dark:text-amber-300 mt-1">
                                                        The export process requires this tab to remain open and active. Don't switch tabs or minimize the browser.
                                                    </p>
                                                </div>

                                                {/* Export Button */}
                                                <Button
                                                    onClick={async () => {
                                                        try {
                                                            setIsCheckingPayment(true);
                                                            
                                                            // Use the project hash from props (same as cursor data)
                                                            if (!props.projectHash) {
                                                                toast({
                                                                    title: "Error",
                                                                    description: "Project not properly loaded. Please reload the video.",
                                                                    variant: "destructive",
                                                                });
                                                                setIsCheckingPayment(false);
                                                                return;
                                                            }
                                                            
                                                            const hash = props.projectHash;
                                                            
                                                            // Check if already paid (cached)
                                                            if (paidProjects.has(hash)) {
                                                                // Already paid, proceed with export
                                                                setDownloadDialog(false);
                                                                setEditTranscription(false);
                                                                WebGLCanvasRef.current?.processVideo();
                                                                setIsCheckingPayment(false);
                                                                return;
                                                            }
                                                            
                                                            // Check payment status from server
                                                            const { paid } = await checkPaymentStatus(hash);
                                                            
                                                            if (!paid) {
                                                                // Show payment modal
                                                                setShowPaymentModal(true);
                                                                setDownloadDialog(false);
                                                            } else {
                                                                // Cache as paid and proceed with export
                                                                setPaidProjects(prev => new Set(prev).add(hash));
                                                                setDownloadDialog(false);
                                                                setEditTranscription(false);
                                                                WebGLCanvasRef.current?.processVideo();
                                                            }
                                                        } catch (error) {
                                                            console.error('Export error:', error);
                                                            toast({
                                                                title: "Export Error",
                                                                description: "Failed to start export. Please try again.",
                                                                variant: "destructive",
                                                            });
                                                        } finally {
                                                            setIsCheckingPayment(false);
                                                        }
                                                    }}
                                                    disabled={movieSegments.length == 0 || isCheckingPayment}
                                                    className="w-full rounded shadow-md disabled:bg-muted transition-all hover:shadow-lg"
                                                    size="lg"
                                                >
                                                    {isCheckingPayment ? (
                                                        <>
                                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                            Checking export status...
                                                        </>
                                                    ) : isProcessing ? (
                                                        <>
                                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                            {loadingFromServerMessage}
                                                        </>
                                                    ) : (
                                                        <>
                                                            🚀 Start Export Without Watermark
                                                        </>
                                                    )}
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="secondary"
                                                    disabled={movieSegments.length == 0 || isProcessing}
                                                    className="w-full rounded border border-dashed border-muted-foreground/40 shadow-sm disabled:opacity-60"
                                                    onClick={() => {
                                                        setDownloadDialog(false);
                                                        setEditTranscription(false);
                                                        setShowPaymentModal(false);
                                                        WebGLCanvasRef.current?.processVideo();
                                                        toast({
                                                            title: "Export started",
                                                            description: "We'll export with a watermark since payment is skipped.",
                                                        });
                                                    }}
                                                >
                                                    🎛️ Export with Watermark (Free)
                                                </Button>

                                                {/* Progress indicator when checking */}
                                                {isCheckingPayment && (
                                                    <div className="text-center text-sm text-muted-foreground">
                                                        <p>Verifying export permissions...</p>
                                                        <p className="text-xs mt-1">This may take a few seconds</p>
                                                    </div>
                                                )}
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter className="mt-4">
                                            <AlertDialogCancel className="mr-2">Close</AlertDialogCancel>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            ) :

                                (<Button disabled variant="ghost" className="bg-gray-400">📂 Export</Button>)

                            }

                            <Button
                                disabled={!videoSrc || isProcessing}
                                variant="outline"
                                className="hidden"
                                onClick={() => WebGLCanvasRef.current && WebGLCanvasRef.current.setShowDownloadBox(true)}>
                                Latest Exports
                            </Button>

                            <Button
                                disabled={movieSegments.length == 0 || selectedSegmentId === null}
                                variant="outline"
                                className="text-sm"
                                onClick={handleSplitSegment}
                                title="Split segment at current time">
                                ✂️ Split
                            </Button>

                            <Button
                                disabled={movieSegments.length <= 1 || selectedSegmentId === null}
                                variant="outline"
                                className="text-sm"
                                onClick={handleDeleteSegment}
                                title="Delete selected segment">
                                🗑️ Delete
                            </Button>

                            <Button
                                disabled={!canUndo}
                                variant="outline"
                                className="text-sm"
                                onClick={handleUndo}
                                title="Undo last action (Ctrl+Z)">
                                ↶ Undo
                            </Button>

                            <Button
                                disabled={!canRedo}
                                variant="outline"
                                className="text-sm"
                                onClick={handleRedo}
                                title="Redo last action (Ctrl+Y)">
                                ↷ Redo
                            </Button>

                            <Button
                                variant="outline"
                                className="text-sm"
                                disabled={movieSegments.length == 0}
                                onClick={() => WebGLCanvasRef.current && WebGLCanvasRef.current.toggleFullScreen()}>
                                <AiOutlineFullscreen className="" /> HD Preview
                            </Button>





                            {/* Play/Pause */}
                            <div className="flex items-center gap-3">
                                {isPlaying ? (
                                    <Button
                                        onClick={() => {
                                            setEditTranscription(false);
                                            handlePlayPause();
                                        }}
                                        variant="destructive"
                                        className="flex items-center gap-2 text-3xl"
                                        disabled={movieSegments.length == 0}
                                        title="Pause Video"
                                    >
                                        <AiFillPauseCircle />
                                        <span className="text-sm">Pause Video {formatTime(currentTime)} / {formatTime(movieSegments[movieSegments.length - 1].endTimeline)}</span>
                                    </Button>
                                ) : (
                                    <Button
                                        onClick={() => {
                                            setEditTranscription(false);
                                            handlePlayPause();
                                        }}
                                        variant="secondary"
                                        disabled={movieSegments.length == 0}
                                        className="flex items-center gap-2 text-3xl"
                                        title="Play Video"
                                    >
                                        <AiFillPlayCircle />
                                        {movieSegments.length > 0 && <span className="text-sm">Play Video {formatTime(currentTime)} / {formatTime(movieSegments[movieSegments.length - 1].endTimeline)}</span>}
                                    </Button>
                                )}
                                {/* <span className="font-medium text-sm">
                                
                            </span> */}
                            </div>







                            {/* <Popover>
                                <PopoverTrigger asChild>
                                    <Button variant="outline">Video Size Controls</Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-80">
                                    <div className="grid gap-4">
                                        <div className="space-y-2">
                                            <h4 className="font-medium leading-none">Dimensions</h4>
                                            <p className="text-sm text-muted-foreground">
                                                Set the dimensions for the layer.
                                            </p>
                                        </div>
                                        <div className="grid gap-2">




                                            <div className="grid grid-cols-1 items-center gap-4 w-full">

                                                
                                                {true && (

                                                    <div className="flex flex-col gap-2 mt-2 w-full">
                                                       
                                                        <div className="flex items-center gap-2 w-full">
                                                            <SelectShadCN onValueChange={(value) => {
                                                                const [width, height] = value.split(':').map(Number);
                                                                if (width && height) {
                                                                    setCanvasWidth(width);
                                                                    setCanvasHeight(height);
                                                                }
                                                               
                                                                WebGLCanvasRef.current?.renderOnce()

                                                            }}>
                                                                <SelectTriggerShadCN className="text-sm w-full border rounded-md px-2 py-1">
                                                                    <SelectValueShadCN placeholder="Select aspect ratio" />
                                                                </SelectTriggerShadCN>
                                                                <SelectContentShadCN>
                                                                    <SelectGroupShadCN>
                                                                        <SelectItemShadCN value="1920:1080">16:9 (Landscape)</SelectItemShadCN>
                                                                        <SelectItemShadCN value="1440:1080">4:3 (Standard)</SelectItemShadCN>
                                                                        <SelectItemShadCN value="1080:1080">1:1 (Square)</SelectItemShadCN>
                                                                        <SelectItemShadCN value="1080:1920">9:16 (Portrait)</SelectItemShadCN>
                                                                        <SelectItemShadCN value="2560:1080">21:9 (Ultrawide)</SelectItemShadCN>
                                                                    </SelectGroupShadCN>
                                                                </SelectContentShadCN>
                                                            </SelectShadCN>
                                                        </div>
                                                        <div className="flex items-center gap-2 w-full">
                                                            <span className="text-sm font-medium">Width:</span>
                                                            <Input
                                                                type="number"
                                                                value={canvasWidth}
                                                                onChange={(e) => setCanvasWidth(parseInt(e.target.value) || 0)}
                                                                className="w-full text-sm"
                                                                min="100"
                                                                step="10"
                                                            />
                                                            <span className="text-xs text-gray-600">px</span>
                                                        </div>
                                                        <div className="flex items-center gap-2 w-full">
                                                            <span className="text-sm font-medium">Height:</span>
                                                            <Input
                                                                type="number"
                                                                value={canvasHeight}
                                                                onChange={(e) => setCanvasHeight(parseInt(e.target.value) || 0)}
                                                                className="w-full text-sm"
                                                                min="100"
                                                                step="10"
                                                            />
                                                            <span className="text-xs text-gray-600">px</span>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </PopoverContent>
                            </Popover> */}

                            <div >
                                {/* Canvas Size Slider */}
                                <div className="flex items-center gap-2 w-[15rem]">
                                    |
                                    <span className="text-sm font-medium flex items-center gap-2"> Preview <ZoomInIcon /></span>
                                    <Slider
                                        min={0.5}
                                        max={2}
                                        step={0.1}
                                        value={[canvasMultiplier]}
                                        onValueChange={(value) => {
                                            setCanvasMultiplier(value[0]);
                                            WebGLCanvasRef.current?.renderOnce()
                                        }}
                                        className="w-full"
                                    />
                                    <span className="text-xs ">{canvasMultiplier.toFixed(1)}x</span>
                                </div>
                            </div>

                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button variant="outline" className="flex items-center gap-2">
                                        <VolumeIcon className="h-4 w-4" />
                                        <span className="text-sm">Volume</span>
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-80 p-4">
                                    <div className="space-y-4">
                                        <h4 className="font-medium">Sound Controls</h4>


                                        <div className="space-y-2">
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm">Background Audio</span>
                                                <span className="text-xs text-muted-foreground">{backgroundAudioVolumeMultiplier * 100}%</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <VolumeXIcon className="h-4 w-4 text-muted-foreground" />
                                                <Slider
                                                    min={0}
                                                    max={3}
                                                    step={0.1}
                                                    value={[backgroundAudioVolumeMultiplier]}
                                                    onValueChange={(value) => setBackgroundAudioVolumeMultiplier(value[0])}
                                                    className="flex-1"
                                                />
                                                <Volume2Icon className="h-4 w-4 text-muted-foreground" />
                                            </div>
                                        </div>



                                        <div className="space-y-2">
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm">Music</span>
                                                <span className="text-xs text-muted-foreground">{musicAudioVolumeMultiplier * 100}%</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <VolumeXIcon className="h-4 w-4 text-muted-foreground" />
                                                <Slider
                                                    min={0}
                                                    max={3}
                                                    step={0.1}
                                                    value={[musicAudioVolumeMultiplier]}
                                                    onValueChange={(value) => setMusicAudioVolumeMultiplier(value[0])}
                                                    className="flex-1"
                                                />
                                                <Volume2Icon className="h-4 w-4 text-muted-foreground" />
                                            </div>
                                        </div>

                                    </div>
                                </PopoverContent>
                            </Popover>



                        </div>
                    </div>
                )}

                {/* Timeline */}
                {true && (
                    <div className=" ">
                        <div className="grid grid-cols-10 gap-y-6 sm:grid-cols-10 sm:grid-rows-2 sm:gap-x-6 lg:gap-8">
                            {/* Left sidebar */}
                            <div className="group relative overflow-hidden col-span-1 rounded-lg sm:row-span-1 sm:aspect-square">
                                <div className="text-sm font-medium mb-1">Track </div>
                                <div className="text-sm text-gray-600 mb-2"></div>
                                <div className="flex items-center ">
                                    <span className="text-sm mr-2 flex items-center">
                                        <ZoomInIcon /> </span>

                                    <Slider
                                        min={1}
                                        max={5}
                                        step={0.1}
                                        value={[zoom]}
                                        onValueChange={(value) => setZoom(value[0])}
                                        className="w-full"
                                    />
                                </div>


                            </div>



                            {/* Main track area */}

                            <div
                                className="group relative col-span-9 overflow-hidden rounded-lg sm:row-span-2 sm:aspect-square overflow-x-auto overflow-y-hidden"
                                ref={trackWrapperRef}
                                onMouseMove={(e) => {
                                    handleMouseMove(e);
                                    
                                    // Calculate hover position for visual feedback
                                    if (!isPlaying) {
                                        const rect = trackWrapperRef.current?.getBoundingClientRect();
                                        if (rect) {
                                            const hoverX = e.clientX - rect.left + (trackWrapperRef.current?.scrollLeft || 0);
                                            setHoverPosition(hoverX);
                                        }
                                    }
                                }}
                                onMouseLeave={() => setHoverPosition(null)}
                                onMouseUp={handleMouseUpMarker}
                                onClick={(e) => {
                                    // Prevent seeking if clicking on a segment or marker
                                    const target = e.target as HTMLElement;
                                    if (target.closest('.segment-card') || target.closest('.timeline-marker')) {
                                        return;
                                    }
                                    
                                    const wasPlaying = isPlaying;
                                    
                                    if (wasPlaying) {
                                        handlePlayPause();
                                    }
                                    
                                    // Calculate time from click position
                                    const rect = trackWrapperRef.current?.getBoundingClientRect();
                                    if (!rect) return;
                                    
                                    const clickX = e.clientX - rect.left + (trackWrapperRef.current?.scrollLeft || 0);
                                    const scaledWidth = baseWidth * zoom;
                                    const ratio = Math.max(0, Math.min(clickX / scaledWidth, 1));
                                    const compTotal = getCompressedTotal();
                                    const newTime = ratio * compTotal;
                                    
                                    // Update time
                                    setCurrentTime(newTime);
                                    currentTimeReferrence.current = newTime;
                                    
                                    // Always seek the WebGLCanvas/video to the new time
                                    if (WebGLCanvasRef.current && WebGLCanvasRef.current.seekToTime) {
                                        WebGLCanvasRef.current.seekToTime(newTime);
                                    }
                                    
                                    // Find and select the segment at this time
                                    const targetSegmentIndex = movieSegments.findIndex(seg =>
                                        newTime >= seg.startTimeline &&
                                        newTime < seg.endTimeline
                                    );

                                    if (targetSegmentIndex !== -1) {
                                        // Select the segment but skip seeking since we already did it
                                        handleSegmentClick(targetSegmentIndex, true);
                                    }
                                    
                                    if (wasPlaying) {
                                        setTimeout(() => handlePlayPause(), 50);
                                    }
                                }}
                                style={{ cursor: isPlaying ? 'default' : 'pointer' }}
                            >

                                <div key={`${zoom}`} className="relative w-full h-6 mt-9">
                                    {(() => {
                                        const { markings, majorInterval } = generateTimeMarkings();
                                        return markings.map((time) => {
                                            const ratio = time / (movieSegments.length > 0 ? movieSegments[movieSegments.length - 1].endTimeline : 60);
                                            const left = ratio * (baseWidth * zoom);
                                            const isMajorTick = time % majorInterval === 0;

                                            return (
                                                <div
                                                    key={time}
                                                    className="absolute"
                                                    style={{
                                                        left,
                                                        height: isMajorTick ? "0.75rem" : "0.5rem",
                                                        width: "1px",
                                                        backgroundColor: "black",
                                                    }}
                                                >
                                                    {isMajorTick && (
                                                        <span
                                                            className="absolute text-xs"
                                                            style={{
                                                                top: "-1rem",
                                                                left: "50%",
                                                                transform: "translateX(-50%)",

                                                                background: "none",
                                                            }}
                                                        >
                                                            {time === 0 ? '\u00A0\u00A0\u00A0\u00A0\u00A0' : ''}{time}s
                                                        </span>
                                                    )}
                                                </div>
                                            );
                                        });
                                    })()}
                                </div>



                                {(() => {
                                    let offset = 0; // compressed offset
                                    return movieSegments.map((seg, index) => {
                                        const length = seg.endTimeline - seg.startTimeline;
                                        const segLeft = offset;
                                        const segWidth = length;
                                        offset += length;

                                        const cTotal = getCompressedTotal();
                                        const ratioLeft = segLeft / cTotal;
                                        const ratioWidth = segWidth / cTotal;

                                        const pixelLeft = ratioLeft * (baseWidth * zoom);
                                        const pixelWidth = ratioWidth * (baseWidth * zoom);

                                        const isSelected = index === selectedSegmentId;
                                        return (
                                            <Card
                                                key={index}
                                                className={`segment-card absolute top-0 h-28 mt-16 rounded-2xl cursor-pointer flex items-center px-2 shadow-lg border  mr-2 ${isSelected ? 'border-2 border-indigo-500' : 'border-dashed border border-indigo-300 bg-pastel-light dark:bg-pastel-dark'}`}
                                                style={{
                                                    left: pixelLeft,
                                                    width: pixelWidth,
                                                }}
                                                onClick={() => handleSegmentClick(index)}
                                                title="Click to select segment"
                                                // draggable
                                                onDragStart={() => handleSegmentDragStart(index, index)}
                                                onDragOver={(e) => {
                                                    e.preventDefault();
                                                    handleSegmentDragOver(index);
                                                }}
                                                onDragEnd={handleSegmentDragEnd}
                                            >
                                                <div className="flex flex-col justify-between h-full w-full relative">
                                                    {/* Thumbnails container */}
                                                    <div className="absolute inset-0 flex items-center justify-start px-1 gap-1 overflow-hidden">
                                                        {segmentThumbnails.get(index)?.map((thumb, idx) => {
                                                            // Calculate position based on actual video time
                                                            const relativeTime = thumb.time - seg.videoStart;
                                                            const segDuration = seg.videoEnd - seg.videoStart;
                                                            const leftPercent = (relativeTime / segDuration) * 100;

                                                            return (
                                                                <div
                                                                    key={idx}
                                                                    className="absolute"
                                                                    style={{
                                                                        left: `${leftPercent}%`,
                                                                        transform: 'translateX(-50%)'
                                                                    }}
                                                                >
                                                                    <img
                                                                        src={thumb.dataUrl}
                                                                        alt={`Frame at ${thumb.time.toFixed(1)}s`}
                                                                        className="h-20 w-auto rounded-sm object-cover border border-gray-300 dark:border-gray-600 shadow-sm"
                                                                        style={{ opacity: 0.85 }}
                                                                    />
                                                                </div>
                                                            );
                                                        }) || (
                                                            loadingThumbnails.has(index) ? (
                                                                <div className="flex items-center justify-center w-full text-xs text-gray-500">
                                                                    Loading previews...
                                                                </div>
                                                            ) : null
                                                        )}
                                                    </div>
                                                    {/* Timing info overlay */}
                                                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/50 to-transparent p-1">
                                                        <small className="text-xs text-white font-medium drop-shadow-md">
                                                            {seg.videoStart.toFixed(1)}s - {seg.videoEnd.toFixed(1)}s
                                                        </small>
                                                    </div>
                                                </div>
                                            </Card>
                                        );
                                    });
                                })()}

                                <div hidden className="relative mt-36">
                                    {/* Timeline-2: Image Segments */}
                                    <div className="bg-white">
                                        <div className="mt-2 grid grid-cols-10 gap-y-6 sm:grid-cols-10 sm:gap-x-6 lg:gap-8">
                                            {/* Image segment row */}
                                            <div className="group relative col-span-9 rounded-lg sm:row-span-2 sm:aspect-square">
                                                {(() => {
                                                    const sortedSegments = [...imageSegments].sort((a, b) => a.start - b.start);
                                                    const result = [];
                                                    const cTotal = getCompressedTotal(); // From existing logic

                                                    sortedSegments.forEach((seg, index) => {
                                                        const prevEnd = index === 0 ? 0 : sortedSegments[index - 1].end;
                                                        const gapStart = prevEnd;
                                                        const gapEnd = seg.start;

                                                        // Add gap if it exists
                                                        if (gapEnd > gapStart) {
                                                            const gapLength = gapEnd - gapStart;
                                                            const gapRatioLeft = gapStart / cTotal;
                                                            const gapRatioWidth = gapLength / cTotal;

                                                            result.push(
                                                                <div
                                                                    key={`gap-${gapStart}`}
                                                                    className="absolute top-0 h-28 bg-background rounded-3xl border border-dashed border-border"
                                                                    style={{
                                                                        left: gapRatioLeft * (baseWidth * zoom),
                                                                        width: gapRatioWidth * (baseWidth * zoom),
                                                                    }}
                                                                    title={`Gap: ${gapStart.toFixed(2)}s - ${gapEnd.toFixed(2)}s`}
                                                                />
                                                            );
                                                        }

                                                        // Add the current segment
                                                        const segLength = seg.end - seg.start;
                                                        const segRatioLeft = seg.start / cTotal;
                                                        const segRatioWidth = segLength / cTotal;

                                                        result.push(
                                                            <div
                                                                key={seg.id}
                                                                className="absolute top-0 h-28 bg-background rounded-3xl flex items-center px-2 border border-border shadow"
                                                                onClick={() => {
                                                                    setCurrentImageSegmentUnit(seg)
                                                                    setCurrentGeneratedImage(seg.imgsrc)
                                                                    setTransition(seg.transition)
                                                                    setMotionDirection(seg.direction)
                                                                    setImagePositionX(seg.positionX || 0)
                                                                    setImagePositionY(seg.positionY || 0)
                                                                    setCurrentImageWidth(seg.imageWidth || 5)
                                                                    setCurrentImageHeight(seg.imageHeight || 5)
                                                                    setCurrentImageRemoveBackground(seg.removeBackground || false)
                                                                    setEditMode(true)
                                                                    console.log("**********")
                                                                    console.log(seg)
                                                                    seTtextForGeneration("")
                                                                    setOpen(true)
                                                                }} // Wrap in an anonymous function
                                                                style={{
                                                                    left: segRatioLeft * (baseWidth * zoom),
                                                                    width: segRatioWidth * (baseWidth * zoom),
                                                                }}
                                                                title={`${seg.start.toFixed(2)}s - ${seg.end.toFixed(2)}s`}
                                                            >
                                                                <img
                                                                    src={seg.imgsrc}
                                                                    alt="Generated"
                                                                    className="h-full object-contain"
                                                                />
                                                            </div>
                                                        );
                                                    });

                                                    // Handle the gap after the last segment, if any
                                                    const lastEnd = sortedSegments.length > 0 ? sortedSegments[sortedSegments.length - 1].end : 0;
                                                    if (lastEnd < duration) {
                                                        const lastGapLength = duration - lastEnd;
                                                        const lastGapRatioLeft = lastEnd / cTotal;
                                                        const lastGapRatioWidth = lastGapLength / cTotal;

                                                        result.push(
                                                            <div
                                                                key={`gap-last`}
                                                                className="absolute top-0 h-28 bg-background rounded-3xl border border-dashed border-border"
                                                                style={{
                                                                    left: lastGapRatioLeft * (baseWidth * zoom),
                                                                    width: lastGapRatioWidth * (baseWidth * zoom),
                                                                }}
                                                                title={`Gap: ${lastEnd.toFixed(2)}s - ${duration.toFixed(2)}s`}
                                                            />
                                                        );
                                                    }

                                                    return result;
                                                })()}
                                            </div>
                                        </div>
                                    </div>
                                </div>




                                {/* Hover indicator */}
                                {hoverPosition !== null && !isPlaying && (
                                    <div
                                        className="absolute top-0 h-full w-0.5 bg-gray-400 opacity-40 pointer-events-none"
                                        style={{
                                            left: hoverPosition,
                                            transition: 'left 0.05s ease-out'
                                        }}
                                    />
                                )}
                                
                                {/* Marker (red line) */}
                                <div
                                    ref={markerRef}
                                    className={`timeline-marker absolute top-0 h-2/5 bottom-0 w-0.5 bg-red-500 cursor-col-resize z-10 ${!isPlaying ? 'transition-all duration-150 ease-out' : ''}`}
                                    style={{
                                        left: markerLeft,
                                        minWidth: "4px",
                                    }}
                                    onMouseDown={handleMouseDownMarker}
                                    onMouseOver={() => {
                                        if (isPlaying) {
                                            toast({
                                                title: "Pause the video first",
                                                description: "You cannot move the marker while the video is playing.",
                                                variant: "destructive",
                                            });
                                        }
                                    }}
                                />



                            </div>


                        </div>


                    </div>
                )}
            </div>
            
            {/* Payment Modal */}
            <ExportPaymentModal
                open={showPaymentModal}
                onClose={() => setShowPaymentModal(false)}
                projectHash={props.projectHash || ""}
                onSuccess={() => {
                    // Cache the successful payment
                    if (props.projectHash) {
                        setPaidProjects(prev => new Set(prev).add(props.projectHash!));
                    }
                    setShowPaymentModal(false);
                    setEditTranscription(false);
                    WebGLCanvasRef.current?.processVideo();
                }}
            />
        </div>
    )
}
