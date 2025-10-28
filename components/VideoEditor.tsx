"use client";

import React, {
    useState,
    useRef,
    useEffect,
    MouseEvent,
    useCallback,
    useMemo,
    ChangeEvent,
} from "react";
import { FFmpeg } from "@ffmpeg/ffmpeg";
import {
    AiFillPlayCircle,
    AiFillPauseCircle,

    AiOutlineFullscreen,
} from "react-icons/ai";
import { ArrowRightCircleIcon,  PhotoIcon } from "@heroicons/react/20/solid";



import { useAppContext } from "../context/ContextProvider";


import {
    Select as SelectShadCN,
    SelectContent as SelectContentShadCN,
    SelectGroup as SelectGroupShadCN,
    SelectItem as SelectItemShadCN,
    SelectLabel as SelectLabelShadCN,
    SelectTrigger as SelectTriggerShadCN,
    SelectValue as SelectValueShadCN,
} from "@/components/ui/select"





import { Button } from "./ui/button";

import {
    ResizableHandle,
    ResizablePanel,
    ResizablePanelGroup,
} from "@/components/ui/resizable"
import Sidebar from "@/components/Sidebar";

import { generateCinematicTransitions } from "@/lib/cursorUtils";

import { useSearchParams } from 'next/navigation';
import DrawerComp from "./DrawerComp";
import SidebarNoEditor from "@/components/SidebarNoEditor";
import { fetchWithProgressLib } from "@/lib/fetchWithProgress"
import WebGLCanvas from "./WebGLCanvas";
import SparkMD5 from 'spark-md5';
import { 
    Conversation, 
    CursorEvent, 
    DirectorNotes, 
    FileUrls, 
    MovieSegment, 
    Segment, 
    SegmentsSnapshot, 
    Sentence, 
    Slide, 
    SpeedLog, 
    SubtitleInfo, 
 
    WordInfo, 
    ZoomDirectorSegment ,
    ImageSegment,
    WebGLCanvasHandle,
    SubtitleConfig
} from "@/types/videoSegemnts";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";

import { Input } from "./ui/input";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import rehypeRaw from "rehype-raw";
import remarkGfm from "remark-gfm"; // Allows HTML inside Markdown
import ReactMarkdown from "react-markdown";
import { JSX } from "react";
import { useToast } from "@/hooks/use-toast"
import { useExportPayment } from "@/hooks/useExportPayment";
import { Card } from "./ui/card";

import { v4 as uuidv4 } from 'uuid';
import ThemeToggle from "./ThemeToggle";
import { Slider } from "./ui/slider";
import { Progress } from "./ui/progress";
import HelpButton from "./HelpButton";
import LoadingDialog from "./LoadingDialog";
import { processWordsToSentences, groupWordsIntoSegments } from "@/lib/editorSupport";


import { defaultDirectorNotes } from "@/lib/defaultVariables";
// import Razorpay from "razorpay";
import TranscriptionEditor from "./video-editor/editor/TranscriptionEditor";
import Files from "./video-editor/editor/Files";
import Background from "./video-editor/editor/Background";
import ZoomDirector from "./video-editor/editor/ZoomDirector";
import Cursor from "./video-editor/editor/Cursor";
import FaceCamera from "./video-editor/editor/FaceCamera";
import TranslateAudio from "./video-editor/editor/TranslateAudio";
import CreateDocs from "./video-editor/editor/CreateDocs";
import Music from "./video-editor/editor/Music";
import Timeline from "./video-editor/Timeline";
import VideoPlayer from "./video-editor/VideoPlayer";


export default function VideoEditor() {

    // ---------------- FFmpeg Setup ----------------

    const searchParams = useSearchParams();

    // ---------------- FFmpeg Setup ----------------
    const ffmpegRef = useRef<FFmpeg | null>(null);
    const [isLoaded, setIsLoaded] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);

    // ---------------- Image Generation Setup ----------------
    const [loading, setLoading] = useState<boolean>(false);
    const [editMode, setEditMode] = useState<boolean>(false);
    const [isImageUrl, setImageUrl] = useState<string | null>(null);
    const [motionDirection, setMotionDirection] = useState<string>("none");
    const [transition, setTransition] = useState<string>("none");


    // ---------------- Video State -----------------
    const [videoSrc, setVideoSrc] = useState<string | null>(null);
    const [videoSrcDev, setVideoSrcDev] = useState<string | null>(null);
    const [duration, setDuration] = useState<number>(0);
    const [currentTime, setCurrentTime] = useState<number>(0);
    const videoRef = useRef<HTMLVideoElement>(null);
    const videoRefDev = useRef<HTMLVideoElement>(null);
    const [isPlaying, setIsPlaying] = useState<boolean>(false);
    const [globalMediaRecorder, setGlobalMediaRecorder] = useState<MediaRecorder>();
    // State variables for subtitle management
    const [isSubtitlePreview, setIsSubtitlePreview] = useState<boolean>(false);
    const [isBurnSubtitles, setIsBurnSubtitles] = useState<boolean>(false);
    const [canvasWidth, setCanvasWidth] = useState<number>(1920);
    const [canvasHeight, setCanvasHeight] = useState<number>(1080);
    const [customSize, setCustomSize] = useState<boolean>(true);
    const [canvasWindowScale, setCanvasWindowScale] = useState<number>(0.27);
    const [downloadUrls, setDownloadUrls] = useState<string[]>([]);
    const [subtitleConfig, setSubtitleConfig] = useState<SubtitleConfig>({
        size: 3,
        wordsPerLine: 7,
        color: "#FFFFFF",
        backgroundColor: "#000000",
        backgroundOpacity: 0,
        outlineColor: "#000000",
        outlineWidth: 9,
        fontFamily: "Arial",
        fontWeight: "bold",
        alignment: "center"
    });
    const [projectHash, setProjectHash] = useState<string>("");
    const [isProjectPaid, setIsProjectPaid] = useState<boolean | null>(null);




    // Store the original file in memory
    const [originalFileRef, setOriginalFileRef] = useState<Uint8Array | null>(null);

    // App context
    const { sharedState, currentNavOption, setCurrentNavOption } = useAppContext();
    const { checkPaymentStatus } = useExportPayment();
    const checkPaymentStatusRef = useRef(checkPaymentStatus);
    useEffect(() => {
        checkPaymentStatusRef.current = checkPaymentStatus;
    }, [checkPaymentStatus]);

    const hideNativeControls = true; // Hide the built-in video controls

    // ---------------- Timeline & Segments ----------------
    const baseWidth = 600;
    const [zoom, setZoom] = useState<number>(3);
    const [zoomDirectorSegments, setZoomDirectorSegments] = useState<ZoomDirectorSegment[] | null>([]);
    const [applyZoomDirector, setApplyZoomDirector] = useState<boolean>(false);
    const [applyZoomDirectorPreview, setApplyZoomDirectorPreview] = useState<boolean>(false);
    const [selectedSegment, setSelectedSegment] = useState<Segment>();
    const [selectedSegmentId, setSelectedSegmentId] = useState<number | null>(
        null
    );

    // Story Builder
    const [storyBuilderConversation, setStoryBuilderConversation] = useState<Conversation[]>([
        {
            author: "AI",
            type: "text",
            value: "Hello, I am the story builder. I will help you create a story for your movie. Please provide me with the story of the movie.",
            timestamp: Date.now(),
            src: ""
        }
    ]);

    const [directorNotesValues, setDirectorNotesValues] = useState<DirectorNotes>(
        defaultDirectorNotes
    )


    // Undo/Redo
    const [undoStack, setUndoStack] = useState<SegmentsSnapshot[]>([]);
    const [redoStack, setRedoStack] = useState<SegmentsSnapshot[]>([]);

    // Dialog Box
    const [open, setOpen] = useState(false)
    const [subtitleIdForAddons, setSubtitleIdForAddons] = useState<number>(0)
    const [textForGeneration, seTtextForGeneration] = useState<string>("")
    const [currentGeneratedImage, setCurrentGeneratedImage] = useState<string>("")

    // Word Focus
    const [focusWordID, setFocusWordID] = useState<number>(0);
    const containerRef = useRef<HTMLDivElement | null>(null);
    const [selectedWordIDs, setSelectedWordIDs] = useState<Set<number>>(new Set());
    const [editSubtitleIndex, setEditSubtitleIndex] = useState<number>(-1);

    // List of Files
    const [files, setFiles] = useState<File[]>([]);
    const [faceFiles, setFaceFiles] = useState<File[]>([]);
    const [fileDurations, setFileDurations] = useState<number[]>([]);
    const [loadingFromServer, setLoadingFromServer] = useState(false);
    const [loadingFromServerMessage, setLoadingFromServerMessage] = useState("Loading...");
    const [loadingFromServerProgress, setLoadingFromServerProgress] = useState<number>(0);

    // Use Background Image/Video
    const [useBackground, setUseBackground] = useState<boolean>(false);
    const [scaleDownFactorBG, setScaleDownFactorBG] = useState<number>(0.8);
    const [BGImageCache, setBGImageCache] = useState<HTMLImageElement>();
    const [cursorImageCache, setcursorImageCache] = useState<HTMLImageElement>();
    const [cursorEvenData, setCursorEvenData] = useState<CursorEvent[] | null>(null);
    const [isFetchingCursorData, setIsFetchingCursorData] = useState<boolean>(false);
    const [cursorDataMessage, setCursorDataMessage] = useState<string>("");
    const [cursorDataStatus, setCursorDataStatus] = useState<"loading" | "success" | "error" | "warning" | null>(null);
    const [cursorDataProgress, setCursorDataProgress] = useState<number>(0);

    // SSML 
    const [SSMLText, setSSMLText] = useState("")

    // Summary
    const [markdownSummary, setMarkdownSummary] = useState("")
    const [markdownPreviewMode, setMarkdownPreviewMode] = useState(false);
    const [videoMap, setVideoMap] = useState<{ [key: string]: JSX.Element }>({});
    const [playCode, setPlayCode] = useState("");

    // SLides

    const slideCanvasRef = useRef<HTMLCanvasElement>(null);
    const slideImageRef = useRef<HTMLImageElement>(null);
    const [currentSlide, setCurrentSlide] = useState<number>(-1);
    const [currentSlideCaption, setCurrentSlideCaption] = useState<string>("")
    const [slides, setSlides] = useState<Slide[]>([]);
    const [sharableSlidesLink, setSharableSlidesLink] = useState<string>("")
    const [isSavingSlides, setIsSavingSlides] = useState<boolean>(false)
    const [slideTitle, setSlideTitle] = useState<string>("Presentation Title")


    // Movie Segments

    const [movieSegments, setMovieSegments] = useState<MovieSegment[]>([]);
    const currentTimeReferrence = useRef(0);
    const [movieTitle, setMovieTitle] = useState<string>("Movie Title")
    const [movieDescription, setMovieDescription] = useState<string>("Movie Description: ")
    const [backgroundAudioVolumeMultiplier, setBackgroundAudioVolumeMultiplier] = useState<number>(1)
    const [musicAudioVolumeMultiplier, setMusicAudioVolumeMultiplier] = useState<number>(1)
    
    useEffect(() => {
        if (!projectHash) {
            if (isProjectPaid !== false) {
                setIsProjectPaid(false);
            }
            return;
        }

        if (isProjectPaid !== null) {
            return;
        }

        let cancelled = false;

        (async () => {
            try {
                const { paid } = await checkPaymentStatusRef.current(projectHash);
                if (!cancelled) {
                    setIsProjectPaid(paid);
                }
            } catch (error) {
                console.error("Failed to verify export payment status:", error);
                if (!cancelled) {
                    setIsProjectPaid(false);
                }
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [projectHash, isProjectPaid]);

    useEffect(() => {


        if (!movieSegments || movieSegments.length < 1) {
            return
        }

        if (videos.length == 0 && movieSegments.length > 0 && (movieSegments[0].src.startsWith('blob') || movieSegments[0].src.startsWith('data'))) {
            const fileval = movieSegments[0].src
            const fileobj = new File([fileval], "video.mp4", { type: "video/mp4" });
            setVideos([fileobj])

            if (!videoRef.current) {
                const videoElement = document.createElement('video')
                videoElement.src = movieSegments[0].src
                videoRef.current = videoElement
            }
        }

        const allTranslatedSentences: Sentence[] = []
        allTranslatedSentences.push(...movieSegments.map((segment) => {
            return {
                text: segment.narration && segment.narration[0] ? segment.narration[0].text : "",
                start: segment.startTimeline,
                end: segment.endTimeline,
                type: "sentence" as const,
                text_hindi: segment.narration && segment.narration[0] ? segment.narration[0].text : "",
                characterName: segment.narration && segment.narration[0] ? segment.narration[0].actorName == "Narrator" ? "" : segment.narration[0].actorName : ""
            }
        }))
        setTranslatedSentences(allTranslatedSentences)

        replaceHttpSourceWithBlobMovieSegments()

        // if (movieSegments.length > 0) {
        //     saveMovieSegementToCloud()
        // }
    }, [movieSegments])



    const [loadedLocalSegments, setLoadedLocalSegments] = useState<number[]>([]);

    const replaceHttpSourceWithBlobMovieSegments = async () => {
        // Create a new array with updated src values
        const fetchAndReplaceWithBlob = async () => {
            const updatedSegments = [...movieSegments];
            let hasChanges = false;
            for (let i = 0; i < updatedSegments.length; i++) {
                const segment = updatedSegments[i];
                if (segment.src && (segment.src.startsWith('https://') || segment.src.startsWith("blob:")) && segment.screenRecording == false) {
                    try {
                        // Fetch the media from the URL
                        let response;
                        try {
                            response = await fetch(segment.src, {
                                headers: {
                                    'Cache-Control': 'no-cache'
                                }
                            });
                        } catch (error) {
                            console.error(`Failed to fetch segment from ${segment.src}:`, error);
                            continue; // Skip to the next segment
                        }
                        const blob = await response.blob();

                        // Create a blob URL
                        const reader = new FileReader();
                        reader.readAsDataURL(blob);

                        // Wait for the reader to finish
                        const base64String = await new Promise<string>((resolve) => {
                            reader.onloadend = () => {
                                // reader.result contains the base64 data URL
                                const base64 = reader.result as string;
                                resolve(base64);
                            };
                        });

                       
                        updatedSegments[i] = {
                            ...segment,
                            src: base64String.replace('data:image/png;', 'data:video/mp4;').replace('data:image/jpeg;', 'data:video/mp4;')
                        };

                        setLoadedLocalSegments((prevSegments) => {
                            return Array.from(new Set([...prevSegments, i]));
                        });
                        hasChanges = true;

                    } catch (error) {
                        console.error(`Failed to fetch media for segment ${i}:`, error);
                    }
                }

                if (segment.originalImageSrc && segment.originalImageSrc.startsWith('https://')) {
                    try {
                        const response = await fetch(segment.originalImageSrc, {
                            headers: {
                                'Cache-Control': 'no-cache'
                            }
                        });
                        const blob = await response.blob();
                        const reader = new FileReader();
                        reader.readAsDataURL(blob);

                        const base64String = await new Promise<string>((resolve) => {
                            reader.onloadend = () => {
                                // reader.result contains the base64 data URL
                                const base64 = reader.result as string;
                                resolve(base64);
                            };
                        });

                        updatedSegments[i] = {
                            ...segment,
                            originalImageSrc: base64String
                        };
                        hasChanges = true;
                    } catch (error) {
                        console.error(`Failed to fetch original image for segment ${i}:`, error);
                    }
                }

                if (segment.audioTracks && Array.isArray(segment.audioTracks)) {
                    const accum = []
                    for (let j = 0; j < segment.audioTracks.length; j++) {
                        const audioTrack = segment.audioTracks[j];
                        if (!updatedSegments[i] || !updatedSegments[i].audioTracks) {
                            continue;
                        }

                        if (audioTrack.src && audioTrack.src.startsWith('https://')) {
                            try {
                                const response = await fetch(audioTrack.src, {
                                    headers: {
                                        'Cache-Control': 'no-cache'
                                    }
                                });
                                const blob = await response.blob();
                                const reader = new FileReader();
                                reader.readAsDataURL(blob);

                                const base64String = await new Promise<string>((resolve) => {
                                    reader.onloadend = () => {
                                        // reader.result contains the base64 data URL
                                        const base64 = reader.result as string;
                                        resolve(base64);
                                    };
                                });
                                accum.push({
                                    ...audioTrack,
                                    src: base64String
                                })



                                hasChanges = true;
                            } catch (error) {
                                console.error(`Failed to fetch audio track ${j} for segment ${i}:`, error);
                            }
                        } else {
                            accum.push(audioTrack)
                        }



                    }
                    updatedSegments[i].audioTracks = accum
                }


            }





            // Update the movieSegments state only if changes were made
            if (hasChanges) {
                setMovieSegments(updatedSegments);

            }

            setLoadedLocalSegments(
                updatedSegments
                    .map((segment, index) => segment.src.startsWith('blob') || segment.src.startsWith('data') ? index : -1)
                    .filter(index => index !== -1)
            );
        };

        // Execute the fetch and replace operation
        fetchAndReplaceWithBlob();
    }


    useEffect(() => {
        if (files.length > 0) { fetchSlides() }
    }, [files])

    const fetchSlides = async () => {
        const md5Hash = await hashCalculator(files[0])
        try {
            const response = await fetch(`https://direct-studio-public.s3.us-east-1.amazonaws.com/slides/${md5Hash}/slides.json`);
            const data = await response.json();
            setSlideTitle(data.metadata.slideTitle);
            setSlides(data.data);
        } catch (error) {
            console.error('Failed to fetch slides:', error);
        }
    }

    const saveSlideAndShareLink = async () => {
        setIsSavingSlides(true)
        const md5Hash = await hashCalculator(files[0])

        const response = await fetch('/api/save-tutorial-slides', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ slides: slides, md5Hash, slideTitle })
        });

        const data = await response.json();
        if (data.success) {
            const baseUrl = window.location.origin;
            setSharableSlidesLink(baseUrl + "/slidesPresenter?id=" + md5Hash)
        } else {
            console.error('Failed to save slides:', data.error);
        }
        setIsSavingSlides(false)
    }
    const [currentSlideIndex, setCurrentSlideIndex] = useState<number>(-1);
    const [isEditingCaption, setIsEditingCaption] = useState<boolean>(false);
    const [editedCaption, setEditedCaption] = useState<string>("");

    const [slidePreparationProgressPercentage, setSlidePreparationProgressPercentage] = useState<string>("0%");
    const [slidePreparationProcessing, setSlidePreparationProcessing] = useState<boolean>(false);

    const processSlidesInBatches = async () => {
        setSlides([])
        if (!cursorEvenData) return; // Ensure cursorEvenData is available
        setSlidePreparationProcessing(true);
        const batchSize = 5;
        const filteredCursorEvents = cursorEvenData.filter(event => event.clickType === 'leftDown');
        const totalBatches = Math.ceil(filteredCursorEvents.length / batchSize);
        let processedSlides = 0;
        const latestSlides: Slide[] = []

        for (let i = 0; i < totalBatches; i++) {

            const batch = filteredCursorEvents.slice(i * batchSize, (i + 1) * batchSize);
            const slideData: {
                image: string; contextText: string; // Assuming slides are aligned with events
            }[] = [];

            for (const [index, event] of batch.entries()) {
                // Process each event here



                setCurrentTime(event.timestamp);
                currentTimeReferrence.current = event.timestamp;
                await new Promise(resolve => setTimeout(resolve, 2000));


                const startIndexWithPeriodFromNow = transcriptWords.length - transcriptWords.slice().reverse().findIndex(word => word.start < event.timestamp && word.text.includes('.'));
                const endIndexWithPeriodFromNow = transcriptWords.findIndex(word => word.text.includes('.') && word.start > event.timestamp);

                const relevant_sentence = transcriptWords.slice(startIndexWithPeriodFromNow, endIndexWithPeriodFromNow).filter(word => word.text.toLowerCase() !== 'silence').map(word => word.text).join(' ');

                const slideCanvas = await WebGLCanvasRef.current?.renderOnce();
                if (slideCanvas) {
                    const base64Image = slideCanvas.toDataURL('image/webp');
                        slideData.push({
                        image: base64Image,
                        contextText: relevant_sentence // Assuming slides are aligned with events
                    });
                }
            }

            slideData.forEach(async (slide, idx) => {
                try {
                    const response = await fetch('/api/generate-caption', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify(slide)
                    });
                    const data = await response.json();
                    if (data.success) {
                        const newSlide = {
                            index: i * batchSize + idx,
                            base64Image: slide.image,
                            caption: data.caption,
                            timestamp: batch[idx].timestamp
                        };
                        latestSlides.push(newSlide)
                        // setSlides(prevSlides => [...prevSlides, newSlide]);
                    } else {
                        console.error('Failed to generate caption:', data.error);
                        const newSlide = {
                            index: i * batchSize + idx,
                            base64Image: slide.image,
                            caption: " ",
                            timestamp: batch[idx].timestamp
                        };
                        latestSlides.push(newSlide)
                    }
                } catch (error) {
                    console.error('Error fetching caption:', error);
                }
            });

            processedSlides += batch.length;
            const progress = (processedSlides / filteredCursorEvents.length) * 100;
            setSlidePreparationProgressPercentage(`${progress.toFixed(2)}% (${i * batchSize + batch.length}/${filteredCursorEvents.length})`);

            const sortedSlides = latestSlides.sort((a, b) => a.timestamp - b.timestamp);
            setSlides(sortedSlides);

        }
        while (latestSlides.length < filteredCursorEvents.length) {
            await new Promise(resolve => setTimeout(resolve, 100)); // Wait for 100ms before checking again
        }
        const sortedSlides = latestSlides.sort((a, b) => a.timestamp - b.timestamp);
        // const sortedSlides = slides.sort((a, b) => a.timestamp - b.timestamp);
        setSlides(sortedSlides);
        setSlidePreparationProcessing(false);
        setSlidePreparationProgressPercentage("0%")
    };

    const handleNextSlide = async (currentIndex: number) => {
        if (cursorEvenData && currentIndex >= 0 && currentIndex < slides.length) {
            setCurrentSlideIndex(currentIndex)
            setCurrentSlideCaption("")
            const relevantSlide = slides[currentIndex];
            if (relevantSlide) {
                setCurrentSlideCaption(relevantSlide.caption);
                if (slideImageRef.current) {
                    slideImageRef.current.src = relevantSlide.base64Image;
                }
            }
        }
    }

    useEffect(() => {
        const randStr = Math.random().toString(36).substring(2, 15);
        if (!isPlaying) {
            // console.log(randStr, isPlaying)
            setPlayCode(randStr)
        }
    }, [isPlaying])



    const renderWithVideos = (text: string) => {
        // console.log(videoMap);
        const parts = text.split(/(\{\{video_\d+_\d+\}\})/);
        // console.log(parts)
        return parts.map((part, idx) => {
            const match = part.match(/\{\{video_(\d+)_(\d+)\}\}/);
            if (match) {
                const key = `video_${match[1]}_${match[2]}`;
                return (
                    <div key={idx}>
                        {videoMap[key]}
                    </div>
                );
            } else {
                return (
                    <ReactMarkdown key={idx} remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
                        {part}
                    </ReactMarkdown>
                );
            }
        });
    };



    // Zoom Director
    const [formData, setFormData] = useState<ZoomDirectorSegment>({
        motionDescription: "none",
        dirStartTime: 0,
        dirEndTime: 0,
        targetZoomLevel: 1,
        initialFocalPoint: { x: 0.5, y: 0.5 },
        newFocalPoint: { x: 0.5, y: 0.5 },
        startSegmentTime: 0,
    });
    const [selectedDirMotionDesc, setDirSelectedMotionDesc] = useState<string>("none")

    // Face Camera
    const [showFace, setShowFace] = useState<boolean>(false);
    const [useFaceVideoOffset, setUseFaceVideoOffset] = useState<boolean>(false);
    const videoFaceRef = useRef<HTMLVideoElement | null>(null);

    // Translation
    const [translatedSentences, setTranslatedSentences] = useState<Sentence[]>();
    const [translatedAudioUrl, setTranslatedAudioUrl] = useState<string | null>(null);
    const [useTranslatedAudio, setUseTranslatedAudio] = useState(false);
    const [translationLanguage, setTranslationLanguage] = useState<string>("en-US");
    const [translationLoader, settranslationLoader] = useState(false);
    const [generatedAudioLoader, setGeneratedAudioLoader] = useState(false);
    const [translationWithSLowDown, setTranslationWithSLowDown] = useState(true);
    const [speedLog, setSpeedLog] = useState<SpeedLog[] | null>(null);
    const [PrevieOriginalText, setPrevieOriginalText] = useState<boolean>(true);

    // Dialog Download
    const [downloadDialog, setDownloadDialog] = useState(false);

    // Gratitude
    const [showGratitude, setShowGratitude] = useState(false);

    // Credits
    const [credits, setCredits] = useState<number>(5);
    const [currency, setCurrency] = useState<string>("USD");
    const [balanceCredits, setBalanceCredits] = useState<number>(0);
    const [openBalanceDialog, setOpenBalanceDialog] = useState<boolean>(false);
    const [paymentStatus, setPaymentStatus] = useState<string>("")

    // Annotation

    const [annotationProgress, setAnnotationProgress] = useState<number>(0);
    const [isAnnotating, setIsAnnotating] = useState<boolean>(false);
    const [annotationStatus, setAnnotationStatus] = useState<string>("");
    const [currentBatchInfo, setCurrentBatchInfo] = useState<{ current: number; total: number; batchSize: number }>({ current: 0, total: 0, batchSize: 10 });
    const { toast } = useToast()
    const [cursorAnnotationIndex, setCursorAnnotationIndex] = useState<number>(-1);
    
    // Combined workflow states
    const [isProcessingAllSlides, setIsProcessingAllSlides] = useState<boolean>(false);
    const [processAllStatus, setProcessAllStatus] = useState<string>("");
    const [processAllPhase, setProcessAllPhase] = useState<"idle" | "annotating" | "processing">("idle");
    const [showAnnotation, setShowAnnotation] = useState<boolean>(false);
    const [showCursor, setShowCursor] = useState<boolean>(true);

    // PDF Export states
    const [isPDFExporterOpen, setIsPDFExporterOpen] = useState<boolean>(false);

    const findTheBox = (cursorEvent: CursorEvent, data: any, originalIndex: number, index: number) => {
        // Process the batch
        // console.log(cursorEvent, data, originalIndex, index)
        if (!cursorEvenData) return;
        setCursorAnnotationIndex(originalIndex);
        const { detections, original_image_size } = data.result[index];
        const cursorX = cursorEvent.position[0] * original_image_size[0];
        const cursorY = original_image_size[1] - cursorEvent.position[1] * original_image_size[1];

        // console.log(cursorX, cursorY, cursorEvent.position[0], cursorEvent.position[1], original_image_size)

        for (const detection of detections) {
            const [x1, y1, x2, y2] = detection.coordinates;
            if (cursorX >= x1 && cursorX <= x2 && cursorY >= y1 && cursorY <= y2) {
                cursorEvent.rectanglePosition = {
                    x: x1 / original_image_size[0],
                    y: y1 / original_image_size[1],
                    width: (x2 - x1) / original_image_size[0],
                    height: (y2 - y1) / original_image_size[1]
                };
                break;
            }
        }
        // console.log(cursorEvent)
        setCursorEvenData([...cursorEvenData]);
        setCursorAnnotationIndex(-1)
    }

    // Helper function to poll for job completion
    const pollForJobCompletion = async (jobId: string, maxAttempts = 60, delay = 2000): Promise<any> => {
        let attempts = 0;
        
        while (attempts < maxAttempts) {
            try {
                const response = await fetch('/api/annotate_images/polling', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ jobId }),
                });
                
                const data = await response.json();
                
                if (data.status === 'COMPLETED') {
                    return data.result;
                } else if (data.status === 'FAILED') {
                    throw new Error(data.error || 'Job failed');
                }
                
                // Wait before next poll with exponential backoff
                await new Promise(resolve => setTimeout(resolve, Math.min(delay * Math.pow(1.5, Math.floor(attempts / 10)), 5000)));
                attempts++;
            } catch (error) {
                console.error('Polling error:', error);
                throw error;
            }
        }
        
        throw new Error('Job timed out after maximum attempts');
    };

    const processAllAnnotations = async () => {
        if (!cursorEvenData || !videoRef.current) return;

        setIsAnnotating(true);
        setAnnotationProgress(0);
        setAnnotationStatus("Initializing...");

        const filteredCursorEvents = cursorEvenData.filter(event => event.clickType === 'leftDown');
        const totalEvents = filteredCursorEvents.length;
        setCurrentBatchInfo({ current: 0, total: Math.ceil(totalEvents / 10), batchSize: 10 });


        if (totalEvents === 0) {
            setIsAnnotating(false);
            return;
        }

        const videoElement = videoRef.current;
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');

        if (!context) {
            setIsAnnotating(false);
            return;
        }

        // Dynamic batch processing with 413 error handling
        let dynamicBatchSize = 10; // Start with 10 images
        const minBatchSize = 1;
        let processedCount = 0;

        // Process events with dynamic batching
        let currentIndex = 0;
        let batchNumber = 0;
        while (currentIndex < totalEvents) {
            batchNumber++;
            const batchStart = currentIndex;
            const batchEnd = Math.min(currentIndex + dynamicBatchSize, totalEvents);
            const currentBatchSize = batchEnd - batchStart;

            // Update batch info
            setCurrentBatchInfo({ 
                current: batchNumber, 
                total: Math.ceil(totalEvents / dynamicBatchSize), 
                batchSize: dynamicBatchSize 
            });
            setAnnotationStatus(`Capturing ${currentBatchSize} frames...`);

            // Collect all images in this batch
            const base64Images = [];
            const batchEventIndices = [];

            for (let i = batchStart; i < batchEnd; i++) {
                const cursorEvent = filteredCursorEvents[i];
                setAnnotationStatus(`Capturing frame ${i - batchStart + 1}/${currentBatchSize}...`);

                // Set video to the timestamp and wait for it to be ready
                await new Promise<void>((resolve) => {
                    videoElement.currentTime = cursorEvent.timestamp;
                    videoElement.onseeked = () => resolve();
                });

                // Capture the frame
                canvas.width = videoElement.videoWidth;
                canvas.height = videoElement.videoHeight;
                context.drawImage(videoElement, 0, 0, canvas.width, canvas.height);

                // Convert to base64 with quality adjustment if needed
                const quality = dynamicBatchSize <= 3 ? 0.6 : 0.8; // Lower quality for smaller batches
                const base64Image = canvas.toDataURL('image/jpeg', quality).split(',')[1];
                base64Images.push(base64Image);
                batchEventIndices.push(i);
            }

            const requestBody = JSON.stringify({
                image: base64Images
            });

            setAnnotationStatus(`Sending batch ${batchNumber} to server...`);
            const response = await fetch('/api/annotate_images', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: requestBody,
            });

            // Handle 413 Payload Too Large error
            if (response.status === 413) {
                // Reduce batch size and retry
                const newBatchSize = Math.max(Math.ceil(dynamicBatchSize / 2), minBatchSize);
                
                if (newBatchSize < dynamicBatchSize) {
                    toast({
                        title: "Adjusting batch size",
                        description: `Reducing batch size to ${newBatchSize} images due to payload limits`,
                    });
                    dynamicBatchSize = newBatchSize;
                    // Don't increment currentIndex, retry the same batch with smaller size
                    continue;
                } else {
                    // Already at minimum batch size, skip this batch
                    toast({
                        title: "Error",
                        description: "Image too large to process. Skipping...",
                        variant: "destructive"
                    });
                    currentIndex = batchEnd;
                    continue;
                }
            }

            if (!response.ok && response.status !== 413) {
                toast({
                    title: "Error",
                    description: `Failed to process batch: ${response.statusText}`,
                    variant: "destructive"
                });
                currentIndex = batchEnd;
                continue;
            }

            const initialData = await response.json();
            
            // Poll for job completion
            let data;
            if (initialData.jobId) {
                try {
                    setAnnotationStatus(`Processing batch ${batchNumber} on server...`);
                    data = await pollForJobCompletion(initialData.jobId);
                } catch (error) {
                    console.error('Annotation job failed:', error);
                    toast({
                        title: "Annotation Error",
                        description: `Batch failed. ${error instanceof Error ? error.message : 'Unknown error'}`,
                        variant: "destructive"
                    });
                    currentIndex = batchEnd; // Skip to next batch
                    continue;
                }
            } else {
                data = initialData; // Fallback for backwards compatibility
            }
            

            // Wrap data in expected format if it's an array from polling
            const formattedData = Array.isArray(data) ? { result: data } : data;

            // Process the results for each image in the batch
            setAnnotationStatus(`Analyzing results for batch ${batchNumber}...`);
            for (let i = 0; i < currentBatchSize; i++) {
                const index = batchStart + i;
                const cursorEvent = filteredCursorEvents[index];
                findTheBox(cursorEvent, formattedData, index, i);
            }

            // Update progress based on processed items
            processedCount += currentBatchSize;
            setAnnotationProgress(Math.round((processedCount / totalEvents) * 100));
            setAnnotationStatus(`Completed ${processedCount}/${totalEvents} clicks`);
            
            // Move to next batch
            currentIndex = batchEnd;
        }

        setIsAnnotating(false);
        setAnnotationStatus("");
        setCurrentBatchInfo({ current: 0, total: 0, batchSize: 10 });
        toast({
            title: "Annotation Complete",
            description: "All click events have been processed and annotated.",
        });
        setShowAnnotation(true)
    };

    // Combined function to process all slides with annotation
    const processAllSlidesWithAnnotation = async () => {
        if (!cursorEvenData) return;
        
        // Reset states
        setSlides([]);
        setIsProcessingAllSlides(true);
        setProcessAllPhase("annotating");
        
        try {
            // Phase 1: Annotation
            if (!showAnnotation) {
                await processAllAnnotations();
                
                // Wait a bit to ensure annotation is complete
                await new Promise(resolve => setTimeout(resolve, 500));
            }
            
            // Phase 2: Process Slides
            setProcessAllPhase("processing");
            await processSlidesInBatches();
            
            // Complete
            setProcessAllPhase("idle");
            setIsProcessingAllSlides(false);
            
            toast({
                title: "All Processing Complete",
                description: "Annotations and slides have been processed successfully.",
            });
        } catch (error) {
            console.error("Error in processAllSlidesWithAnnotation:", error);
            setProcessAllPhase("idle");
            setIsProcessingAllSlides(false);
            
            toast({
                title: "Processing Error",
                description: "An error occurred during processing. Please try again.",
                variant: "destructive"
            });
        }
    };

    const handleAnnotationClick = async (index: number) => {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        if (!cursorEvenData || !videoRef.current || !context) return;
        const filteredCursorEvenData = cursorEvenData.filter(w => w.clickType === 'leftDown')
        const cursorEvent = filteredCursorEvenData[index];
        const videoElement = videoRef.current;

        // Clear any existing event handler first
        videoElement.onseeked = null;
        
        videoElement.currentTime = cursorEvent.timestamp;

        // Use a promise to handle the seeked event once
        await new Promise<void>((resolve) => {
            videoElement.onseeked = () => {
                canvas.width = videoElement.videoWidth;
                canvas.height = videoElement.videoHeight;
                context.drawImage(videoElement, 0, 0, canvas.width, canvas.height);

                canvas.toBlob((blob) => {
                    const reader = new FileReader();
                    reader.onloadend = async () => {
                        const imageData = new Uint8Array(reader.result as ArrayBuffer);
                        // Continue with imageData
                        const formData = new FormData();
                        // Convert image to base64 and create a list with one element
                        // Convert the Uint8Array to a base64 string
                        const base64Image = btoa(
                            Array.from(imageData)
                                .map(byte => String.fromCharCode(byte))
                                .join('')
                        );
                        const imageList = [base64Image];

                        // Send the base64 image list in the request body
                        const requestBody = JSON.stringify({
                            image: imageList
                        });
                        setCursorAnnotationIndex(index)
                        const response = await fetch('/api/annotate_images', {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                            },
                            body: requestBody,
                        });

                        const initialData = await response.json();
                        
                        // Poll for job completion
                        let data;
                        if (initialData.jobId) {
                            try {
                                data = await pollForJobCompletion(initialData.jobId);
                            } catch (error) {
                                console.error('Single annotation job failed:', error);
                                toast({
                                    title: "Annotation Error",
                                    description: `Failed to annotate click event. ${error instanceof Error ? error.message : 'Unknown error'}`,
                                    variant: "destructive"
                                });
                                setCursorAnnotationIndex(-1);
                                resolve(); // Resolve promise on error
                                return;
                            }
                        } else {
                            data = initialData; // Fallback for backwards compatibility
                        }
                        
                        const { detections, original_image_size } = data.result ? data.result[0] : data[0];

                        const cursorX = cursorEvent.position[0] * original_image_size[0];
                        const cursorY = original_image_size[1] - cursorEvent.position[1] * original_image_size[1];


                        for (const detection of detections) {
                            const [x1, y1, x2, y2] = detection.coordinates;
                            if (cursorX >= x1 && cursorX <= x2 && cursorY >= y1 && cursorY <= y2) {
                                cursorEvent.rectanglePosition = {
                                    x: x1 / original_image_size[0],
                                    y: y1 / original_image_size[1],
                                    width: (x2 - x1) / original_image_size[0],
                                    height: (y2 - y1) / original_image_size[1]
                                };
                                break;
                            }
                        }
                        setCursorEvenData([...cursorEvenData]);
                        setCursorAnnotationIndex(-1)
                        resolve(); // Resolve promise when done
                    };
                    if (blob) {
                        reader.readAsArrayBuffer(blob);
                    }
                }, 'image/jpeg');
                
                // Clear handler after setting up the blob processing
                videoElement.onseeked = null;
            };
        });
    }

    const handleCursorFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setZoomDirectorSegments([])
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const result = e.target?.result;
                    if (result) {
                        const parsedJson = JSON.parse(result as string);
                        const normalizedData: CursorEvent[] = parsedJson.map((item: any) => ({
                            ...item,
                            clickType: item.clickType ?? "", // Add clickType if not present
                        }));
                        setCursorEvenData(normalizedData);
                        setZoomDirectorSegments(generateCinematicTransitions(normalizedData))
                        // processCursorData(parsedJson);
                    }
                } catch (error) {
                    console.error("Error parsing JSON:", error);
                    alert("Invalid JSON file format.");
                }
            };
            reader.readAsText(file);
        }
    };


    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        if (name === "motionDescription") {
            setDirSelectedMotionDesc(value);
            setFormData((prev) => ({
                ...prev,
                [name]: value, // Directly update motionDescription as a string
            }));
            // console.log(formData)
            return; // Exit early as motionDescription is already handled
        }
        if (name.startsWith("initialFocalPoint") || name.startsWith("newFocalPoint")) {
            const [key, field] = name.split(".");
            setFormData((prev) => ({
                ...prev,
                [key]: { ...prev[key as "initialFocalPoint" | "newFocalPoint"], [field]: parseFloat(value) },
            }));
        } else {
            setFormData((prev) => ({
                ...prev,
                [name]: name === "targetZoomLevel" ? parseFloat(value) : parseFloat(value),
            }));
        }
        // console.log(formData)
    };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // if (selectedDirMotionDesc == "none") return
        setZoomDirectorSegments((prev) => (prev ? [...prev, formData] : [formData]));
        setFormData({
            motionDescription: "none",
            dirStartTime: 0,
            dirEndTime: 0,
            targetZoomLevel: 1,
            initialFocalPoint: { x: 0.5, y: 0.5 },
            newFocalPoint: { x: 0.5, y: 0.5 },
            startSegmentTime: 0,
        });
    };

    // Canvas Video Player


    function pushSegmentsHistory(newSegments: Segment[]) {
        const snapshot = JSON.parse(JSON.stringify(newSegments));
        setUndoStack((prev) => [...prev, snapshot]);
        setRedoStack([]); // Clear on new edit
    }

    // ---------------- Initialize FFmpeg ----------------
    useEffect(() => {
        const ff = new FFmpeg();
        ff.on("log", ({ type, message }) => {
        });
        ffmpegRef.current = ff;
        ff.load()
            .then(() => {
                setIsLoaded(true);
            })
            .catch((err) => {
                console.error("Error loading FFmpeg:", err);
            });
    }, []);

    // ---------------- File Selection ----------------
    const [videos, setVideos] = useState<File[]>([]);
    const [currentVideoIndex, setCurrentVideoIndex] = useState<number>(0);

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;

        const newFiles = Array.from(e.target.files);
        setVideos([...videos, ...newFiles]);
        const file = newFiles[0];
        const url = URL.createObjectURL(file);
        setVideoSrcDev(url);
        const fileHash = await hashCalculator(file);
        setIsProjectPaid(null);
        setProjectHash(fileHash);

        if (newFiles.length === 1 && movieSegments.length === 0) {
            // First video: Initialize everything
            setFiles([...newFiles])

            setVideoSrc(url); // Main video source
            // setVideoSrcDev(url); // Preview video source

            // Reset everything
            setDuration(0);
            // setCurrentTime(0);
            setIsPlaying(false);
            setMovieSegments([]);
            // setSelectedSegmentId(null);
            setUndoStack([]);
            setRedoStack([]);



            // Store the file data for re-encode or audio extraction
            const buf = await file.arrayBuffer();
            setOriginalFileRef(new Uint8Array(buf));

            return;
        }
        setFiles([...files, ...newFiles]);
    };

    const [showFolderUploadDialog, setShowFolderUploadDialog] = useState(false);
    const [imageCache, setImageCache] = useState<{ [id: number]: HTMLImageElement }>({});
    const [noBGImageCache, setNoBGImageCache] = useState<{ [id: number]: HTMLImageElement }>({});
    const [imageSegments, setImageSegments] = useState<ImageSegment[]>([]);
    const [imagePositionX, setImagePositionX] = useState<number>(0.75);
    const [imagePositionY, setImagePositionY] = useState<number>(0.75);
    const [subtitlePositionX, setSubtitlePositionX] = useState<number>(0.5);
    const [subtitlePositionY, setSubtitlePositionY] = useState<number>(0.85);
    const [currentImageWidth, setCurrentImageWidth] = useState<number>(5);
    const [currentImageHeight, setCurrentImageHeight] = useState<number>(5);
    const [currentImageSegmentUnit, setCurrentImageSegmentUnit] = useState<ImageSegment>();
    const [currentImageSegmentScaleFactor, setCurrentImageSegmentScaleFactor] = useState<number>(3 / 6);
    const [currentImageRemoveBackground, setCurrentImageRemoveBackground] = useState<boolean>(true);


    const [boxPositionX, setBoxPositionX] = useState<number>(0.75);
    const [boxPositionY, setBoxPositionY] = useState<number>(0.75);
    const [boxZoom, setBoxZoom] = useState<number>(2);
    const [boxShow, setBoxShow] = useState<boolean>(false);
    const [dialogCreateStory, setDialogCreateStory] = useState<boolean>(false);

    interface FileUrls {
        videoUrl: string;
        jsonUrl: string;
        videoBlobUrl: string;
        jsonBlobUrl: string;
    }

    interface SignedUrlResponse {
        signedUrl: string;
        error?: string;
    }

    // Playing videos on canvas
    const handlePositionChange = (x: number, y: number) => {
        setImagePositionX(x)
        setImagePositionY(y)
        // console.log(`Dot Position - X: ${x}, Y: ${y}`);
    };

    const getSignedUrl = async (url: string): Promise<string> => {
        try {
            const response = await fetch('/api/download-url', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ url }),
            });

            const data: SignedUrlResponse = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to get signed URL');
            }

            return data.signedUrl;
        } catch (error) {
            throw new Error(`Error getting signed URL: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    };
    const [urls, setUrls] = useState<FileUrls | null>(null);
    const [folderLocation, setFolderLocation] = useState<String>("");
    const [movieId, setMovieId] = useState<string>("");

    
    useEffect(() => {
        const userId = searchParams.get('userId');
        const movieId = searchParams.get('movieId');

        if (userId && movieId) {
            setMovieId(movieId)
            setCurrentNavOption("movie-segments")
            // restoreMovieSegments(userId, movieId)
            return
        }
        const uploadFolderBool = searchParams.get('uploadFolder');
        const location = searchParams.get('location');
        if (uploadFolderBool) {
            setShowFolderUploadDialog(true)
            if (location) {
                setFolderLocation(location)
            }
        }
        else {
            const videoUrl = searchParams.get('video');
            const jsonUrl = searchParams.get('json');
            const cameraVideoUrl = searchParams.get('video')?.replace("recording.mp4", "camera-recording.mp4");
            // console.log(cameraVideoUrl)
            if (!videoUrl || !jsonUrl) {
                return;
            }

            const fetchAndCreateBlobs = async () => {
                try {
                    // Get signed URLs
                    setLoadingFromServer(true);
                    const signedVideoUrl = await getSignedUrl(videoUrl);
                    const signedJsonUrl = await getSignedUrl(jsonUrl);

                    const background = new Image();
                    background.src = "bgoptions/bg.jpg";
                    background.onload = () => {
                        setBGImageCache(background)
                    }


                    // Fetch video and create blob

                    const videoBlob = await fetchWithProgressLib(signedVideoUrl, "your creation ✨🤩", setLoadingFromServerMessage);
                    const videoBlobUrl = URL.createObjectURL(videoBlob);


                    if (cameraVideoUrl) {// Fetch video and create blob
                        const signedCameraVideoUrl = await getSignedUrl(cameraVideoUrl);
                        const cameraVideoBlob = await fetchWithProgressLib(signedCameraVideoUrl, "camera recording, You Beauty!! 😍", setLoadingFromServerMessage);
                        const cameraVideoBlobUrl = URL.createObjectURL(cameraVideoBlob);
                        const faceVideoElement = document.createElement('video');
                        faceVideoElement.src = cameraVideoBlobUrl;
                        videoFaceRef.current = faceVideoElement;
                        const newFiles = new File([cameraVideoBlob], "facevideo.mp4", { type: cameraVideoBlob.type });
                        setFaceFiles([...faceFiles, newFiles]);
                    }

                    // Fetch JSON and create blob
                    const jsonResponse = await fetch(signedJsonUrl);
                    const jsonBlob = await jsonResponse.blob();
                    const jsonBlobUrl = URL.createObjectURL(jsonBlob);

                    // Set JSON content for display
                    const jsonText = await jsonBlob.text();

                    // Update URLs state

                    setVideoSrcDev(videoBlobUrl);

                    // First video: Initialize everything
                    const newFiles = new File([videoBlob], "video.mp4", { type: videoBlob.type });
                    const fileHash = await hashCalculator(newFiles);
                    setIsProjectPaid(null);
                    setProjectHash(fileHash);
                    setVideos([...videos, newFiles]);
                    setFiles([...files, newFiles])

                    setVideoSrc(videoBlobUrl); // Main video source
                    // setVideoSrcDev(url); // Preview video source

                    // Reset everything
                    setDuration(0);
                    // setCurrentTime(0);
                    setIsPlaying(false);
                    setMovieSegments([]);
                    // setSelectedSegmentId(null);
                    setUndoStack([]);
                    setRedoStack([]);

                    // Store the file data for re-encode or audio extraction
                    const buf = await newFiles.arrayBuffer();
                            setOriginalFileRef(new Uint8Array(buf));
                    setUrls({
                        videoUrl,
                        jsonUrl,
                        videoBlobUrl,
                        jsonBlobUrl,
                    });

                    const parsedJson = JSON.parse(jsonText as string);
                    const normalizedData: CursorEvent[] = parsedJson.map((item: any) => ({
                        ...item,
                        clickType: item.clickType ?? "", // Add clickType if not present
                    }));
                    setLoadingFromServerMessage("Extracting audio 🎤 and transcribing ✍️....")
                    await handleAudioExtractionAndTranscription()
                    setLoadingFromServerMessage("Calling🪑 our AI Cinema Directors")
                    setCursorEvenData(normalizedData);
                    setZoomDirectorSegments(generateCinematicTransitions(normalizedData))
                    setLoadingFromServer(false);

                    setLoadingFromServerMessage("Setting up the scene 🎬")
                    if (videoRef.current && videoRef.current.videoWidth) {
                        setScaleDownFactorBG((1920 * 0.65) / videoRef.current.videoWidth);
                    }


                    setCustomSize(false);
                    setCanvasHeight(1080);
                    setCanvasWidth(1920);
                    setUseBackground(true)


                    setLoadingFromServerMessage("Adding your camera recording 💃🕺")
                    setShowFace(true)

                    setLoadingFromServerMessage("Adding Direction 🎥")
                    setApplyZoomDirector(true)



                } catch (err) {
                    console.error('Error in fetchAndCreateBlobs:', err);
                }

            };

            fetchAndCreateBlobs();
            // Cleanup function to revoke blob URLs
            return () => {
                if (urls?.videoBlobUrl) URL.revokeObjectURL(urls.videoBlobUrl);
                if (urls?.jsonBlobUrl) URL.revokeObjectURL(urls.jsonBlobUrl);
            };
        }
    }, [searchParams.toString()]);


    const [zoomDirectorPrev, setZoomDirectorPrev] = useState<ZoomDirectorSegment[] | null>([]);
  
    
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const WebGLCanvasRef = useRef<WebGLCanvasHandle>(null);
    const canvasRef2 = useRef<HTMLCanvasElement>(null);
    let cursorBig = 0
    function createRoundedRectPath(
        ctx: CanvasRenderingContext2D,
        x: number,
        y: number,
        width: number,
        height: number,
        radius: number
    ) {
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + width - radius, y);
        ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        ctx.lineTo(x + width, y + height - radius);
        ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        ctx.lineTo(x + radius, y + height);
        ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
    }


    useEffect(() => {
        if (downloadUrls.filter(url => url !== "").length >= numParts) {
            mergeVideos()
        }
    }, [downloadUrls])

    const mergeVideos = async () => {
        setLoading(true)
        if (downloadUrls.length === 0) return;

        try {
            const downloadedFiles: File[] = await Promise.all(
                downloadUrls.map(async (url, index) => {
                    const response = await fetch(url);
                    if (!response.ok) throw new Error(`Failed to download ${url}`);

                    const blob = await response.blob();
                    return new File([blob], `video${index}.mp4`, { type: "video/mp4" });
                })
            );

            const formData = new FormData();
            downloadedFiles.forEach((file) => formData.append("files", file));
            files.forEach((file) => formData.append("originalFiles", file));

            const response = await fetch("/api/merge", {
                method: "POST",
                body: formData,
            });

            if (!response.ok) {
                throw new Error("Failed to merge videos");
            }

            // Create a download link
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "merged.mp4";
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
            setIsProcessing(false)
            // setLoadingFromServer(false);
        } catch (error) {
            console.error("Error:", error);
        } finally {
            setLoading(false)

            // setLoadingFromServer(false);
        }
    };
    const [numParts, setNumParts] = useState(3); // Default to 4 parts
    const [progress, setProgress] = useState<number[]>(Array(numParts).fill(0));

    // ---------------- Markings --------------------------

    const generateTimeMarkings = () => {
        const totalDuration = movieSegments.length > 0 ? movieSegments[movieSegments.length - 1].endTimeline : 60;
        
        let majorInterval = 10;
        let minorInterval = 1;
        
        if (totalDuration <= 60) {
            majorInterval = 10;
            minorInterval = 1;
        } else if (totalDuration <= 300) {
            majorInterval = 30;
            minorInterval = 5;
        } else if (totalDuration <= 600) {
            majorInterval = 60;
            minorInterval = 10;
        } else if (totalDuration <= 1800) {
            majorInterval = 120;
            minorInterval = 30;
        } else {
            majorInterval = 300;
            minorInterval = 60;
        }
        
        const markings = [];
        for (let t = 0; t <= totalDuration; t += minorInterval) {
            markings.push(t);
        }
        
        return { markings, majorInterval };
    };

    // ---------------- Drag Segments ---------------------

    const [draggingSegmentId, setDraggingSegmentId] = useState<number | null>(null);
    const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
    const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);


    const handleSegmentDragStart = (segId: number, index: number) => {
        setDraggingSegmentId(segId);
        setDraggingIndex(index);
    };

    const handleSegmentDragOver = (index: number) => {
        if (draggingIndex !== null && index !== draggingIndex) {
            setDragOverIndex(index);
        }
    };

    const handleSegmentDragEnd = () => {
        if (draggingIndex !== null && dragOverIndex !== null) {
            setMovieSegments((prevSegments) => {
                const reorderedSegments = [...prevSegments];
                const [removed] = reorderedSegments.splice(draggingIndex, 1);
                reorderedSegments.splice(dragOverIndex, 0, removed);
                return reorderedSegments;
            });
        }
        setDraggingSegmentId(null);
        setDraggingIndex(null);
        setDragOverIndex(null);
    };

    // ---------------- On Loaded Metadata ----------------
    const handleLoadedMetadata = () => {
        if (!videoRef.current) return;
        if (!videoRefDev.current) return;
        // Create one full segment [0..duration]
        if (movieSegments.length == 0) {
            const d = videoRefDev.current.duration;
            setFileDurations([d])
            setDuration(d);
            const initialMovieSeg = [
                {
                    videoStart: 0,
                    videoEnd: d,
                    src: videoRefDev.current.src,
                    type: "video" as const,
                    imageDuration: 0,
                    screenRecording: true,
                    startTimeline: 0,
                    endTimeline: d,
                    md5HashValue: "",
                    audioTracks: null,
                    originalImageSrc: "",
                    originalImageMD5Hash: "",
                    AIGeneratedVideosMD5Hash: [],
                    AIGeneratedImagesMD5Hash: []
                }
            ];
            setMovieSegments(initialMovieSeg);
            setUndoStack([JSON.parse(JSON.stringify(initialMovieSeg))]);
            setRedoStack([]);
            setSelectedSegmentId(0);
        }
        else {
            const d = videoRefDev.current.duration;

            setDuration(duration + d);
            const currentTimelineEnd = movieSegments.length > 0
                ? movieSegments[movieSegments.length - 1].endTimeline
                : 0;
            const movieSegmentToAdd = {
                videoStart: 0,
                videoEnd: d,
                src: videoRefDev.current.src,
                type: "video" as const,
                imageDuration: 0,
                screenRecording: true,
                startTimeline: currentTimelineEnd,
                endTimeline: currentTimelineEnd + d,
                md5HashValue: "",
                audioTracks: null,
                originalImageSrc: "",
                originalImageMD5Hash: "",
                AIGeneratedVideosMD5Hash: [],
                AIGeneratedImagesMD5Hash: []
            }
            setFileDurations([...fileDurations, d])
            setMovieSegments([...movieSegments, movieSegmentToAdd]);
            setUndoStack((prev) => [...prev, JSON.parse(JSON.stringify([...movieSegments, movieSegmentToAdd]))]);
        }
    };

    // ---------------- "Compressed" Timeline Logic ----------------
    const getCompressedTotal = useCallback((): number => {
        return movieSegments.reduce((acc, seg) => acc + (seg.endTimeline - seg.startTimeline), 0);
    }, [movieSegments]);

    // ---------------- Draggable Marker ----------------
    const trackWrapperRef = useRef<HTMLDivElement>(null);
    const [isDraggingMarker, setIsDraggingMarker] = useState(false);

    const wasPlayingBeforeDrag = useRef<boolean>(false);
    
    const handleMouseDownMarker = (e: MouseEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDraggingMarker(true);
        
        // Remember if video was playing and pause it for smooth scrubbing
        wasPlayingBeforeDrag.current = isPlaying;
        if (isPlaying) {
            setIsPlaying(false);
        }
    };

    const [hoverMarker, setHoverMarker] = useState<number>(0);
    const lastSeekTime = useRef<number>(0);
    const seekAnimationFrame = useRef<number | null>(null);
    const debouncedSeekTimeout = useRef<NodeJS.Timeout | null>(null);
    
    const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {

        // console.log(isDraggingMarker, trackWrapperRef.current, videoRef.current)
        if (!isDraggingMarker || !trackWrapperRef.current || !videoRef.current) return;

        // Calculate absolute position for accurate dragging
        const bounding = trackWrapperRef.current.getBoundingClientRect();
        const mouseX = e.clientX - bounding.left + (trackWrapperRef.current.scrollLeft || 0);
        const scaledWidth = baseWidth * zoom;
        const ratio = Math.max(0, Math.min(mouseX / scaledWidth, 1));
        const compTotal = getCompressedTotal();
        const newTime = ratio * compTotal;

        // Update current time
        setCurrentTime(newTime);
        currentTimeReferrence.current = newTime;

        const currentSegmentIndex = movieSegments.findIndex(
            (segment) =>
                newTime >= segment.startTimeline &&
                newTime < segment.endTimeline
        );
        // console.log(newTime, currentSegmentIndex);
        if (currentSegmentIndex !== -1) handleSegmentClick(currentSegmentIndex);
        
        // Throttled video seeking for smooth preview
        const now = performance.now();
        if (now - lastSeekTime.current > 16) { // ~60fps throttle
            lastSeekTime.current = now;
            
            // Cancel any pending seek animation frame
            if (seekAnimationFrame.current) {
                cancelAnimationFrame(seekAnimationFrame.current);
            }
            
            seekAnimationFrame.current = requestAnimationFrame(() => {
                // Use WebGLCanvas seekToTime for proper segment handling
                if (WebGLCanvasRef.current && WebGLCanvasRef.current.seekToTime) {
                    WebGLCanvasRef.current.seekToTime(newTime);
                } else if (videoRef.current && currentSegmentIndex !== -1) {
                    const currentSegment = movieSegments[currentSegmentIndex];
                    // Fallback to direct video seeking if WebGLCanvas is not available
                    const segmentRelativeTime = newTime - currentSegment.startTimeline;
                    const clampedTime = Math.max(0, Math.min(segmentRelativeTime, currentSegment.endTimeline - currentSegment.startTimeline));

                    // Use fastSeek if available for better performance
                    if ('fastSeek' in videoRef.current) {
                        (videoRef.current as any).fastSeek(clampedTime);
                    } else {
                        (videoRef.current as any).currentTime = clampedTime;
                    }
                }
                seekAnimationFrame.current = null;
            });
        }
    };




    useEffect(() => {
        movieSegments.forEach((seg, index) => {
            if (currentTime >= seg.startTimeline && currentTime < seg.endTimeline) {
                setSelectedSegmentId(index)
            }
        })

        if (isSubtitlePreview) {
            const currentSubtitle = transcriptSubtitles.find(
                (subtitle) => currentTime >= subtitle.start && currentTime <= subtitle.end
            );

            if (currentSubtitle) {
                const activeElement = subtitleRefs.current[currentSubtitle.id];
                if (activeElement) {
                    activeElement.scrollIntoView({
                        behavior: "smooth",
                        block: "center", // Centers the active subtitle in the list
                    });
                }
            }
        }

    }, [currentTime]);

    const handleMouseUpMarker = () => {
        setIsDraggingMarker(false);
        
        // Clear any pending seeks
        if (debouncedSeekTimeout.current) {
            clearTimeout(debouncedSeekTimeout.current);
            debouncedSeekTimeout.current = null;
        }
        if (seekAnimationFrame.current) {
            cancelAnimationFrame(seekAnimationFrame.current);
            seekAnimationFrame.current = null;
        }
        
        // Do a final precise seek to ensure accuracy
        if (WebGLCanvasRef.current && WebGLCanvasRef.current.seekToTime) {
            WebGLCanvasRef.current.seekToTime(currentTimeReferrence.current);
        }
        
        // Resume playback if it was playing before dragging
        if (wasPlayingBeforeDrag.current) {
            // Delay to ensure seek lock releases and seek completes
            setTimeout(() => {
                setIsPlaying(true);
                wasPlayingBeforeDrag.current = false;
            }, 200);
        }
    };

    useEffect(() => {
        const globalUp = () => {
            if (isDraggingMarker) {
                handleMouseUpMarker();
            }
        };
        window.addEventListener("mouseup", globalUp);
        return () => window.removeEventListener("mouseup", globalUp);
    }, [isDraggingMarker]);

    // ---------------- Play/Pause ----------------
    const handlePlayPause = () => {

        if (!isPlaying) {

        } else {

        }
        setIsPlaying(!isPlaying);
    };


    // ---------------- Click Segment => select ----------------
    const handleSegmentClick = (segIndex: number, skipSeek: boolean = false) => {
        const currentSegment = selectedSegmentId !== null ? movieSegments[selectedSegmentId] : null;
        const newSegment = movieSegments[segIndex];

        if (!newSegment) {
            console.error(`Segment at index ${segIndex} not found.`);
            return; // Exit if the new segment is not found
        }

        setSelectedSegmentId(segIndex);

        // Skip video seeking if it was already done (e.g., from timeline click)
        if (skipSeek) {
            return;
        }

        if (videoRef.current) {
            // Check if we need to switch video source
            if (currentSegment?.src !== newSegment.src || videoRef.current.src !== newSegment.src) {
                if (videoRef.current) {
                    videoRef.current.src = newSegment.src;
                    
                    // After loading new source, seek to correct position within segment
                    videoRef.current.onloadedmetadata = () => {
                        const segmentRelativeTime = currentTimeReferrence.current - newSegment.startTimeline;
                        const clampedTime = Math.max(0, Math.min(segmentRelativeTime, newSegment.endTimeline - newSegment.startTimeline));

                        if ('fastSeek' in videoRef.current!) {
                            (videoRef.current as any).fastSeek(clampedTime);
                        } else {
                            videoRef.current!.currentTime = clampedTime;
                        }

                        // Clear the handler after use
                        videoRef.current!.onloadedmetadata = null;
                    };
                } else {
                    console.error("Video reference is not set.");
                }
            } else {
                // Same source, just seek to position
                const segmentRelativeTime = currentTimeReferrence.current - newSegment.startTimeline;
                const clampedTime = Math.max(0, Math.min(segmentRelativeTime, newSegment.endTimeline - newSegment.startTimeline));
                
                if ('fastSeek' in videoRef.current) {
                    (videoRef.current as any).fastSeek(clampedTime);
                } else {
                    (videoRef.current as any).currentTime = clampedTime;
                }
            }
        }
    };

    // ---------------- Split Segment ----------------
    const handleSplitSegment = () => {
        if (selectedSegmentId === null) {
            toast({
                title: "No segment selected",
                description: "Please select a segment to split",
                variant: "destructive"
            });
            return;
        }

        const segment = movieSegments[selectedSegmentId];
        if (!segment) {
            toast({
                title: "Error",
                description: "Selected segment not found",
                variant: "destructive"
            });
            return;
        }

        // Split at current time
        const splitTime = currentTimeReferrence.current;

        // Check if split time is within the segment bounds
        if (splitTime <= segment.startTimeline || splitTime >= segment.endTimeline) {
            toast({
                title: "Invalid split position",
                description: "Current time must be within the selected segment",
                variant: "destructive"
            });
            return;
        }

        // Calculate the split point relative to the video
        const relativeTime = splitTime - segment.startTimeline;
        const splitVideoTime = segment.videoStart + relativeTime;

        // Create two new segments from the split
        const firstSegment: MovieSegment = {
            ...segment,
            videoEnd: splitVideoTime,
            endTimeline: splitTime
        };

        const secondSegment: MovieSegment = {
            ...segment,
            videoStart: splitVideoTime,
            startTimeline: splitTime,
            // Reset MD5 hash as this is a new segment
            md5HashValue: ""
        };

        // Create new array with split segments
        const newSegments = [...movieSegments];
        newSegments.splice(selectedSegmentId, 1, firstSegment, secondSegment);

        // Recalculate timeline positions for all subsequent segments
        let timelinePosition = 0;
        const updatedSegments = newSegments.map((seg) => {
            const duration = seg.videoEnd - seg.videoStart;
            const updated = {
                ...seg,
                startTimeline: timelinePosition,
                endTimeline: timelinePosition + duration
            };
            timelinePosition += duration;
            return updated;
        });

        setMovieSegments(updatedSegments);

        // Update undo stack
        setUndoStack((prev) => [...prev, JSON.parse(JSON.stringify(updatedSegments))]);
        setRedoStack([]);

        // Select the first part of the split
        setSelectedSegmentId(selectedSegmentId);

        toast({
            title: "Segment split",
            description: "Segment has been split at current time"
        });
    };

    // ---------------- Delete Segment ----------------
    const handleDeleteSegment = () => {
        if (selectedSegmentId === null) {
            toast({
                title: "No segment selected",
                description: "Please select a segment to delete",
                variant: "destructive"
            });
            return;
        }

        if (movieSegments.length === 1) {
            toast({
                title: "Cannot delete",
                description: "Cannot delete the only segment",
                variant: "destructive"
            });
            return;
        }

        // Remove the selected segment
        const newSegments = movieSegments.filter((_, index) => index !== selectedSegmentId);

        // Recalculate timeline positions for all segments
        let timelinePosition = 0;
        const updatedSegments = newSegments.map((seg) => {
            const duration = seg.videoEnd - seg.videoStart;
            const updated = {
                ...seg,
                startTimeline: timelinePosition,
                endTimeline: timelinePosition + duration
            };
            timelinePosition += duration;
            return updated;
        });

        setMovieSegments(updatedSegments);

        // Update undo stack
        setUndoStack((prev) => [...prev, JSON.parse(JSON.stringify(updatedSegments))]);
        setRedoStack([]);

        // Reset playback to beginning of timeline
        setCurrentTime(0);
        currentTimeReferrence.current = 0;
        if (WebGLCanvasRef.current && WebGLCanvasRef.current.seekToTime) {
            WebGLCanvasRef.current.seekToTime(0);
        }

        // Select the previous segment or the first one
        const newSelectedId = selectedSegmentId > 0 ? selectedSegmentId - 1 : 0;
        setSelectedSegmentId(newSelectedId);

        toast({
            title: "Segment deleted",
            description: "Segment has been removed from timeline"
        });
    };

    // ---------------- Undo/Redo ----------------
    const handleUndo = () => {
        if (undoStack.length <= 1) {
            toast({
                title: "Nothing to undo",
                description: "No previous state available",
                variant: "default"
            });
            return;
        }

        // Current state goes to redo stack
        const currentState = undoStack[undoStack.length - 1];
        setRedoStack((prev) => [...prev, currentState]);

        // Remove current state from undo stack
        const newUndoStack = undoStack.slice(0, -1);
        setUndoStack(newUndoStack);

        // Apply previous state
        const previousState = newUndoStack[newUndoStack.length - 1];
        setMovieSegments(JSON.parse(JSON.stringify(previousState)));

        toast({
            title: "Undo successful",
            description: "Reverted to previous state"
        });
    };

    const handleRedo = () => {
        if (redoStack.length === 0) {
            toast({
                title: "Nothing to redo",
                description: "No forward state available",
                variant: "default"
            });
            return;
        }

        // Get next state from redo stack
        const nextState = redoStack[redoStack.length - 1];

        // Remove from redo stack
        setRedoStack((prev) => prev.slice(0, -1));

        // Add current state to undo stack
        setUndoStack((prev) => [...prev, nextState]);

        // Apply next state
        setMovieSegments(JSON.parse(JSON.stringify(nextState)));

        toast({
            title: "Redo successful",
            description: "Restored to next state"
        });
    };

    // Keyboard shortcuts for undo/redo
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Ctrl+Z or Cmd+Z for undo
            if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
                e.preventDefault();
                handleUndo();
            }
            // Ctrl+Y or Cmd+Shift+Z for redo
            else if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.shiftKey && e.key === 'z'))) {
                e.preventDefault();
                handleRedo();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [undoStack, redoStack]); // Dependencies ensure we have latest state

    useEffect(() => {
        if (videos && videos.length == 1) {
            if (videoRef.current) {
                const videoElement = videoRef.current;
                videoElement.onloadedmetadata = () => {
                    const videoWidth = videoElement.videoWidth;
                    const videoHeight = videoElement.videoHeight;
                    // console.log(`Original video dimensions: ${videoWidth}x${videoHeight}`);
                    setCanvasWidth(videoWidth)
                    setCanvasHeight(videoHeight)
                };
            }
        }
    }, [videos])


   
    // ---------------- Download => Re-encode via FFmpeg ----------------
    async function burnSubtitles(videoFile: File, srtFile: File) {
        const formData = new FormData();
        formData.append("video", videoFile);
        formData.append("subtitles", srtFile);

        try {
            const response = await fetch("/api/burn-subtitles", {
                method: "POST",
                body: formData,
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || "Failed to burn subtitles.");
            }

            // Get the updated video file as a Blob
            const videoBlob = await response.blob();

            // Create a download link
            const url = URL.createObjectURL(videoBlob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "output.mp4";
            a.click();
            URL.revokeObjectURL(url);

        } catch (error) {
            console.error("Error burning subtitles:", error);
        }
    }



    // Format time
    function formatTime(sec: number) {
        const m = Math.floor(sec / 60)
            .toString()
            .padStart(2, "0");
        const s = Math.floor(sec % 60)
            .toString()
            .padStart(2, "0");
        return `${m}:${s}`;
    }


    const [canvasMultiplier, setCanvasMultiplier] = useState(1);
    // Marker position - reactive to currentTime changes
    const markerLeft = useMemo(() => {
        const compTotal = getCompressedTotal();
        const compMarker = currentTime;
        const markerRatio = compTotal ? compMarker / compTotal : 0;
        const scaledWidth = baseWidth * zoom;
        return markerRatio * scaledWidth;
    }, [currentTime, zoom, getCompressedTotal, movieSegments]);

    // ================================
    // RIGHT PANEL: Audio + Transcription
    // ================================

    const [transcriptWords, setTranscriptWords] = useState<WordInfo[]>([]);
    const [transcriptWordsNoDel, setTranscriptWordsNoDel] = useState<WordInfo[]>([]);
    const [transcribedSentences, setTranscribedSentences] = useState<any[]>([]);
    const [editTranscription, setEditTranscription] = useState(true);
    const [transcriptSubtitles, setTranscriptSubtitles] = useState<SubtitleInfo[]>([]);
    const [showSubtitleStyle, setShowSubtitleStyle] = useState(false);
    const [openPopoverId, setOpenPopoverId] = useState<number | null>(null);


    const subtitleRefs = useRef<{ [key: number]: HTMLDivElement | null }>({});
    const [originalTranscriptWords, setOriginalTranscriptWords] = useState<WordInfo[]>([]);
    const [originalSmartTranscript, setOriginalSmartTranscript] = useState<string | null>(null);
    const [isExtractingAudio, setIsExtractingAudio] = useState(false);
    const [isTranscribing, setIsTranscribing] = useState(false);

    const processTranscriptWords = (words: WordInfo[]) => {
        const processedWords: WordInfo[] = [];

        // Add silence at the beginning if needed
        if (words.length > 0 && words[0].start > 0) {
            processedWords.push({
                id: 0, // Unique ID for the initial silence
                text: "silence",
                start: 0,
                end: words[0].start,
                speaker: -1,
                speaker_confidence: 1,
                deleted: false
            });
        }

        for (let i = 0; i < words.length; i++) {
            processedWords.push(words[i]);
            if (i < words.length - 1 && words[i].end < words[i + 1].start) {
                // Add silence if there's a gap
                processedWords.push({
                    id: words[i].id + 0.5, // Unique ID for the silence
                    text: "silence",
                    start: words[i].end,
                    end: words[i + 1].start,
                    speaker: -1,
                    speaker_confidence: 1,
                    deleted: false
                });
            }
        }

        return processedWords;
    };


    useEffect(() => {
        // Update the transcriptWords when transcriptWordsNoDel are updated
        const words = [...transcriptWordsNoDel]
        setTranscriptWords(words.filter(word => !word.deleted))

    }, [transcriptWordsNoDel]);


    // This useEffect is no longer needed - movieSegments already maintain their timeline positions
    // The timeline positions are managed when segments are created/modified

    useEffect(() => {
        // Update the transcriptWords when movieSegments are updated
        // Word times are based on original video position, so compare with videoStart/videoEnd
        const words = [...transcriptWordsNoDel]
        const updatedWords = words.map(word => ({
            ...word,
            deleted: !movieSegments.some(segment => word.start >= segment.videoStart && word.end <= segment.videoEnd),
        }));

        setTranscriptWordsNoDel(updatedWords);
    }, [movieSegments]);

    useEffect(() => {
        if (selectedSegmentId !== null && movieSegments[selectedSegmentId]) {
            // Convert MovieSegment to Segment format for backward compatibility
            const seg = movieSegments[selectedSegmentId];
            const compatSegment: Segment = {
                id: selectedSegmentId,
                start: seg.startTimeline,
                end: seg.endTimeline,
                src: seg.src,
                offset: 0,
                timelineStart: seg.startTimeline,
                timelineEnd: seg.endTimeline,
                timelineOffset: 0
            };
            setSelectedSegment(compatSegment);
        }
    }, [selectedSegmentId, movieSegments])



    useEffect(() => {
        const words = [...transcriptWords];
        // Use the shared grouping function with configurable max words
        const subtitles = groupWordsIntoSegments(words, subtitleConfig?.wordsPerLine || 9);
        setTranscriptSubtitles(subtitles);
    }, [transcriptWords, subtitleConfig?.wordsPerLine]);


    async function fetchTranslation(translateSentencesDirectly: boolean = false) {
        try {
            settranslationLoader(true)
            const response = await fetch('/api/translate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ processedData: (translateSentencesDirectly ? translatedSentences : processWordsToSentences(transcriptWordsNoDel)), language: translationLanguage }),
            });

            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }

            const data = await response.json();
            setTranslatedSentences(data.translatedData)
            settranslationLoader(false)
            await new Promise(resolve => setTimeout(resolve, 1000));
            setPrevieOriginalText(false)
            return data.translation;
        } catch (error) {
            settranslationLoader(false)
            console.error('Error fetching translation:', error);
            return null;
        }
    }



    async function fetchTranslatedAudio() {
        try {
            setGeneratedAudioLoader(true)
            let updatedTranslatedSentences = translatedSentences
            if (PrevieOriginalText && translatedSentences) {
                updatedTranslatedSentences = translatedSentences.map(sentence => ({
                    ...sentence,
                    text_hindi: sentence.text
                }));
            }

            const response = await fetch('/api/generate-audio-new', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ translatedData: updatedTranslatedSentences, language: translationLanguage, translationWithSLowDown: translationWithSLowDown }),
            });

            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }

            const data = await response.json();

            console.log(data)
           
            const processedSpeedLog = await Promise.all(
                data.speedLog.map(async (log: SpeedLog) => {
                    if (log.fileBase64) {
                        // Check if it's an HTTP/HTTPS URL
                        if (log.fileBase64.startsWith('http')) {
                            try {
                                // Fetch the audio from S3
                                const response = await fetch(log.fileBase64);
                                if (!response.ok) {
                                    throw new Error(`Failed to fetch audio: ${response.status}`);
                                }
                                const blob = await response.blob();
                                
                                // Convert to base64 data URL
                                const reader = new FileReader();
                                const base64DataUrl = await new Promise<string>((resolve, reject) => {
                                    reader.onloadend = () => resolve(reader.result as string);
                                    reader.onerror = reject;
                                    reader.readAsDataURL(blob);
                                });
                                
                                return { ...log, fileBase64: base64DataUrl };
                            } catch (error) {
                                console.error('Error converting audio to base64:', error);
                                // Return original URL as fallback
                                return log;
                            }
                        } else if (!log.fileBase64.startsWith('data:')) {
                            // It's raw base64, convert to data URL (backward compatibility)
                            try {
                                const audioBlob = new Blob([Uint8Array.from(atob(log.fileBase64), c => c.charCodeAt(0))], { type: 'audio/mpeg' });
                                const audioUrl = URL.createObjectURL(audioBlob);
                                return { ...log, fileBase64: audioUrl };
                            } catch (error) {
                                console.error('Error processing base64:', error);
                                return log;
                            }
                        }
                        // Already a data URL, use as-is
                        return log;
                    }
                    return log;
                })
            );
            setSpeedLog(processedSpeedLog);
            setUseTranslatedAudio(true); // Automatically enable translated audio
            setGeneratedAudioLoader(false);
            await new Promise(resolve => setTimeout(resolve, 1000));
            return;
        } catch (error) {
            setGeneratedAudioLoader(false)
            console.error('Error fetching translated audio:', error);
            return null;
        }
    }

    async function uploadViaSignedURL(blob: Blob, fileName: string): Promise<{ publicUrl: string; hash: string }> {
        try {
            const { createClient } = await import('@/lib/supabase/client');
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            
            if (!user) {
                throw new Error('User not authenticated');
            }

            const file = new File([blob], fileName, { type: blob.type });
            const fileHash = await hashCalculator(file);
            console.log('File hash calculated:', fileHash);

            const fileKey = `media/transcriptions/${fileHash}.mp3`;
            const publicUrl = `https://cutstudio.s3.us-east-1.amazonaws.com/users/${user.id}/${fileKey}`;
            
            const existsResponse = await fetch(publicUrl, { method: 'HEAD' });
            if (existsResponse.ok) {
                console.log('File already exists at public URL, skipping upload');
                return { publicUrl, hash: fileHash };
            }

            console.log('Getting signed URL for key:', fileKey);
            
            const signedUrlResponse = await fetch(`/api/get-signed-upload-urls?key=${fileKey}`);
            if (!signedUrlResponse.ok) {
                throw new Error(`Failed to get signed URL: ${signedUrlResponse.statusText}`);
            }
            const { url: signedUploadUrl } = await signedUrlResponse.json();
            console.log('Got signed URL, uploading to S3...');

            const uploadResponse = await fetch(signedUploadUrl, {
                method: "PUT",
                body: blob,
                headers: {
                    "Content-Type": blob.type,
                },
            });
            console.log('S3 upload response status:', uploadResponse.status);
            if (!uploadResponse.ok) {
                throw new Error(`Failed to upload to S3: ${uploadResponse.statusText}`);
            }
            console.log('S3 upload successful!');

            console.log('File public URL:', publicUrl);
            
            return { publicUrl, hash: fileHash };
        } catch (error) {
            console.error('Upload via signed URL error:', error);
            throw error;
        }
    }

    // Extract audio & send to /api/transcribe
    async function handleAudioExtractionAndTranscription(speedLogToProcess: SpeedLog | null = null, startValue: number = 0) {
        if (!ffmpegRef.current) return;
        const ffmpeg = ffmpegRef.current;
        // const clonedOriginalFileRef = new Uint8Array(originalFileRef);
        try {
            setIsTranscribing(true);
            setTranscriptWords([]);
            setTranscriptWordsNoDel([]);
            // setIsExtractingAudio(true);

            // 1) Clear existing audio.mp3 if it exists
            try {
                await ffmpeg.deleteFile("audio.mp3");
            } catch { }
            try {
                await ffmpeg.deleteFile("input.mp4");
            } catch { }


            if (!speedLogToProcess) {
                const buf = await files[0].arrayBuffer();
                await ffmpeg.writeFile("input.mp4", new Uint8Array(buf));

                // // 2) Write input
                // await ffmpeg.writeFile("input.mp4", clonedOriginalFileRef);

                // 3) ffmpeg -i input.mp4 -vn -acodec copy audio.mp3
                await ffmpeg.exec(['-i', 'input.mp4', '-vn', '-acodec', 'libmp3lame', 'audio.mp3']);
                setIsExtractingAudio(false);
            } else {
                // Create a new audio file from the speedLogToProcess
                if (speedLogToProcess.fileBase64) {
                    // Convert base64 to Uint8Array
                    const arrayBuffer = await fetch(speedLogToProcess.fileBase64).then(res => res.arrayBuffer());
                    const bytes = new Uint8Array(arrayBuffer);
                    await ffmpeg.writeFile("audio.mp3", bytes);
                    setIsExtractingAudio(false);
                } else {
                    throw new Error("No audio data found in speedLogToProcess");
                }

            }
            // 4) Read audio.mp3
            const audioData = (await ffmpeg.readFile("audio.mp3")) as Uint8Array;
            const audioBlob = new Blob([audioData], { type: "audio/mp3" });

            // 5) Upload audio to S3 and get public URL
            const { publicUrl: audioPublicUrl, hash: audioHash } = await uploadViaSignedURL(audioBlob, "audio.mp3");

            const response = await fetch("/api/transcribe", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    audioUrl: audioPublicUrl,
                    hash: audioHash,
                }),
            });
            if (!response.ok) {
                const errorText = await response.text();
                console.error('Transcribe API error:', errorText);
                throw new Error(`Transcription failed: ${response.statusText}`);
            }

            let dgJson = await response.json();
            if (speedLogToProcess) {
                const speedMultiplier = speedLogToProcess.original_duration / speedLogToProcess.audio_original_duration;
                dgJson.results.channels[0].alternatives[0].words.forEach((word: any) => {
                    word.start = startValue + word.start * speedMultiplier;
                    word.end = startValue + word.end * speedMultiplier;
                });
            }
            setIsTranscribing(false);
            // Suppose the server returns an array of words with start, end, and text
            // E.g. { words: [ { word: 'Hello', start: 1.2, end: 1.5 }, ... ] }
            const wordsFromDG = dgJson.results.channels[0].alternatives[0].words || [];
            const subtitlesFromDG = dgJson.results.channels[0].alternatives[0].paragraphs || [];
            setOriginalSmartTranscript(dgJson.results.channels[0].alternatives[0].transcript)

            // Map to our WordInfo
            let mapped: WordInfo[] = wordsFromDG.map((w: any, i: number) => ({
                id: Date.now() + i,
                text: w.punctuated_word || "",
                start: w.start || 0,
                end: w.end || 0,
                speaker: w.speaker || 0,
                speaker_confidence: w.speaker_confidence || 0
            }));

            if (speedLogToProcess) {
                // Combine originalTranscriptWords and mapped, then sort by start time
                const combinedMapped = [...originalTranscriptWords, ...mapped].sort((a, b) => a.start - b.start);
                mapped = combinedMapped;
            }

            setOriginalTranscriptWords(mapped)
            setTranscriptWords(processTranscriptWords(mapped));
            setTranscriptWordsNoDel(processTranscriptWords(mapped));
            const allSentences: any[] = [];
            dgJson.results.channels[0].alternatives[0].paragraphs.paragraphs.forEach((paragraph: any) => {
                allSentences.push(...paragraph.sentences);
            });
            setTranscribedSentences(allSentences)
            setEditTranscription(true)
            await new Promise(resolve => setTimeout(resolve, 1000));
            // console.log("Transcribed words:", mapped);
        } catch (error) {
            console.error("Audio extract/transcribe error:", error);
            setIsExtractingAudio(false);
            setIsTranscribing(false);
            alert("Failed to extract or transcribe audio");
        }
    }


    // Handle click outside the region
    useEffect(() => {
        const handleClickOutside = (event: { target: any; }) => {
            if (containerRef.current && !containerRef.current?.contains(event.target)) {
                setFocusWordID(-1); // Reset focusWordID
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    function classNames(...classes: string[]) {
        return classes.filter(Boolean).join(' ')
    }

    // ---------------- Add Subtitle Track to Video ----------------
    function addSubtitleTrack(videoElement: HTMLVideoElement, subtitles: SubtitleInfo[]) {
        const track = videoElement.addTextTrack("subtitles", "English", "en");
        track.mode = "showing";

        subtitles.forEach((subtitle) => {
            const cue = new VTTCue(subtitle.start, subtitle.end, subtitle.text)
            cue.line = 30; // Position vertically (percentage or "auto")
            track.addCue(
                cue
            );
        });
    }

    // ---------------- Remove Subtitle Track from Video ----------------
    function disableSubtitleTracks(videoElement: HTMLVideoElement) {
        Array.from(videoElement.textTracks).forEach((track) => {
            if (track.kind === "subtitles") {
                track.mode = "disabled"; // Disable subtitle track
            }
        });
    }

    // ---------------- Toggle Subtitles for Preview ----------------
    function toggleSubtitlePreview() {
        if (!videoRef.current || !transcriptSubtitles.length) return;

        const videoElement = videoRef.current;
        // console.log(videoElement)
        if (isSubtitlePreview) {
            disableSubtitleTracks(videoElement); // Disable existing subtitles
        } else {
            // Add subtitles only if they don't already exist
            if (videoElement.textTracks.length === 0) {
                addSubtitleTrack(videoElement, transcriptSubtitles); // Add subtitles
            } else {
                Array.from(videoElement.textTracks).forEach((track) => {
                    if (track.kind === "subtitles") {
                        track.mode = "showing"; // Enable existing subtitle track
                    }
                });
            }
        }

        setIsSubtitlePreview(!isSubtitlePreview);

    }


    // ---------------- Format Time for SRT ----------------
    function formatSRTTime(seconds: number): string {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = Math.floor(seconds % 60);
        const milliseconds = Math.floor((seconds % 1) * 1000);

        return `${hours.toString().padStart(2, "0")}:${minutes
            .toString()
            .padStart(2, "0")}:${secs.toString().padStart(2, "0")},${milliseconds
                .toString()
                .padStart(3, "0")}`;
    }

    const BGFiles = [
        {
            title: 'IMG_4985.HEIC',
            size: '3.9 MB',
            source:
                'bgoptions/bg.jpg',
        },
        {
            title: 'IMG_4975.HEIC',
            size: '2.9 MB',
            source:
                'bgoptions/bg2.jpg',
        },
        {
            title: 'IMG_4995.HEIC',
            size: '2.1 MB',
            source:
                'bgoptions/bg3.jpg',
        },
        // More files...
    ]


    // ================================
    // RENDER
    // ================================



    // Handler for uploading the face-camera recording video.
    const handleFaceVideoUpload = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const newFiles = Array.from(e.target.files);
            setFaceFiles([...faceFiles, ...newFiles]);
            const url = URL.createObjectURL(e.target.files[0]);
            const faceVideoElement = document.createElement('video');
            faceVideoElement.src = url;
            videoFaceRef.current = faceVideoElement;
        }
    };


    const hashCalculator = async (file: File) => {
        const arrayBuffer = await file.arrayBuffer();
        const hash = SparkMD5.ArrayBuffer.hash(arrayBuffer);
        // console.log(hash)
        return hash;
    };

    async function fetchCursorData(hash: string) {
        setIsFetchingCursorData(true);
        setCursorDataStatus("loading");
        setCursorDataMessage("Fetching data...");
        setCursorDataProgress(0);
        
        try {
            // Fetch the signed URL from your Next.js API
            const response = await fetch(`/api/fetch-cursor-data/?hash=${hash}`);
            const data = await response.json();

            if (!response.ok) {
                if (response.status === 404) {
                    // Cursor data not found - this is not an error, just means no cursor tracking
                    setCursorDataStatus("warning");
                    setCursorDataMessage("Tracking data not available for this recording");
                    setTimeout(() => {
                        setIsFetchingCursorData(false);
                        setCursorDataStatus(null);
                    }, 2000);
                    return null;
                }
                throw new Error(data.error || "Failed to fetch data");
            }

            // Fetch the actual JSON file from the signed URL with progress tracking
            setCursorDataMessage("Downloading data...");
            
            const jsonResponse = await fetch(data.url);
            
            if (!jsonResponse.body) {
                throw new Error("Failed to fetch data, response body is null");
            }
            
            const reader = jsonResponse.body.getReader();
            const contentLength = parseInt(jsonResponse.headers.get("Content-Length") || '0');
            
            let receivedLength = 0;
            let chunks = [];
            
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                chunks.push(value);
                receivedLength += value.length;
                
                if (contentLength) {
                    const progress = (receivedLength / contentLength) * 100;
                    setCursorDataProgress(progress);
                    setCursorDataMessage(`Downloading data: ${progress.toFixed(0)}%`);
                }
            }
            
            // Combine chunks and parse JSON
            const blob = new Blob(chunks);
            const text = await blob.text();
            const jsonData = JSON.parse(text);

            // console.log("Fetched JSON:", jsonData);
            const normalizedData: CursorEvent[] = jsonData.map((item: any) => ({
                ...item,
                clickType: item.clickType ?? "", // Add clickType if not present
            }));

            setCursorEvenData(normalizedData);
            setZoomDirectorSegments(generateCinematicTransitions(normalizedData))
            setApplyZoomDirector(true)
            
            // Show success message
            setCursorDataStatus("success");
            setCursorDataMessage("Data loaded successfully");
            
            // Auto-close after success
            setTimeout(() => {
                setIsFetchingCursorData(false);
                setCursorDataStatus(null);
            }, 1500);
            
            handlePlayPause();
            toast({
                title: "Data Fetched",
                description: "Data fetched successfully",
                duration: 2000,
            })
            handlePlayPause();
            return jsonData;
        } catch (error) {
            console.error("Error fetching data:", error);
            setCursorDataStatus("error");
            setCursorDataMessage("Failed to load data");
            
            // Auto-close after error
            setTimeout(() => {
                setIsFetchingCursorData(false);
                setCursorDataStatus(null);
            }, 3000);
            
            return null;
        }
    }

    // Function to open directory picker and read files
    const [folderFiles, setFolderFiles] = useState<File[]>([]);
    const [selectedSubFolderDialog, setSelectedSubFolderDialog] = useState(false);
    const [subFolderNames, setSubFolderNames] = useState<string[]>([]);
    const [selectedSubFolder, setSelectedSubFolder] = useState<string>("");
    const handleSelectFolder = async () => {
        try {
            let directoryHandle = await (window as any).showDirectoryPicker();
            const fileHandles: File[] = [];

            if (selectedSubFolder == "") {
                for await (const entry of directoryHandle.values()) {
                    if (entry.kind === "directory") {
                        const folderNames: string[] = [];
                        for await (const entry of directoryHandle.values()) {
                            if (entry.kind === "directory") {
                                folderNames.push(entry.name);
                            }
                        }

                        setSelectedSubFolderDialog(true)
                        setSubFolderNames(folderNames)

                       
                        return
                    }
                }
            } else {
                setSelectedSubFolderDialog(false)
                for await (const entry of directoryHandle.values()) {
                    if (entry.kind === "directory" && entry.name === selectedSubFolder) {
                        directoryHandle = await entry.getDirectoryHandle();
                        break;
                    }
                }
            }


            for await (const entry of directoryHandle.values()) {

                if (entry.kind === "file") {
                    const file = await entry.getFile();
                    fileHandles.push(file);
                    if (file.type.startsWith("video/")) {
                        if (file.name.includes("camera")) {
                            const cameraVideoBlobUrl = URL.createObjectURL(file)
                            const faceVideoElement = document.createElement('video');
                            faceVideoElement.src = cameraVideoBlobUrl;
                            videoFaceRef.current = faceVideoElement;
                            setFaceFiles([...faceFiles, file]);

                        } else {
                            const videoBlobUrl = URL.createObjectURL(file);
                            const fileHash = await hashCalculator(file);
                            setIsProjectPaid(null);
                            setProjectHash(fileHash); // Store the project hash
                            // Fetch cursor data asynchronously - the loading dialog will handle the UI feedback
                            fetchCursorData(fileHash)

                            // Hide cursor for webm files
                            if (file.name.toLowerCase().endsWith('.webm')) {
                                setShowCursor(false);
                            }

                            if (videoRef.current && videoRef.current.videoWidth) {
                                setScaleDownFactorBG((1920 * 0.65) / videoRef.current.videoWidth);
                            }

                            const background = new Image();
                            background.src = "bgoptions/bg.jpg";
                            background.onload = () => {
                                setBGImageCache(background)
                            }

                            const tempVideo = document.createElement('video');
                            tempVideo.src = videoBlobUrl;
                            tempVideo.onloadedmetadata = () => {
                                setBGImageCache(background)
                                setVideoSrcDev(videoBlobUrl);
                                setVideos([...videos, file]);
                                setFiles([...files, file]);
                                setVideoSrc(videoBlobUrl);
                                setCustomSize(true);
                                setCanvasHeight(tempVideo.videoHeight);
                                setCanvasWidth(tempVideo.videoWidth);
                                setUseBackground(true);
                                setShowFace(true);
                                tempVideo.remove();
                                const buf = file.arrayBuffer();
                                                    setOriginalFileRef(new Uint8Array(buf));
                            }


                        }
                    }
                }
            }
            setFolderFiles(fileHandles);
            setShowFolderUploadDialog(false)
        } catch (error) {
            console.error("Error selecting folder:", error);
        }
    };


    if (loadingFromServer) {
        return (
            <div className="flex flex-col items-center justify-center h-screen">
                <div className="mb-4">{loadingFromServerMessage}</div>
                <Button
                    onClick={() => { window.location.reload() }}
                    className=""
                    variant="link"
                >
                    <ArrowRightCircleIcon className="w-4 h-4 mr-2 inline-block" /> Please Refresh the page
                </Button>
            </div>
        );
    }
    if (showFolderUploadDialog) {
        return (
            <div>
                <SidebarNoEditor />
                <AlertDialog open={selectedSubFolderDialog} onOpenChange={setSelectedSubFolderDialog}>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Awesome! 🙌</AlertDialogTitle>
                        </AlertDialogHeader>
                        <AlertDialogDescription>
                            <p className="mb-2">📁 Whoa! We found multiple folders inside the one you picked. 🤔</p>
                            <Button
                                onClick={handleSelectFolder}
                                className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-500 w-full"
                            >
                                📂 Pick the right folder
                            </Button>
                        </AlertDialogDescription>
                    </AlertDialogContent>
                </AlertDialog>
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
                    <div className="flex flex-row items-center p-6 bg-white rounded-lg shadow-lg w-[72rem] relative">
                        <div className="absolute top-4 right-4 z-10">
                            <HelpButton autoOpen={false} />
                        </div>
                        <div className="flex flex-col items-center w-1/2 p-4">
                            <div className="mt-2 flex justify-center rounded-lg border border-dashed border-gray-900/25 py-10">
                                <div onClick={handleSelectFolder} className="text-center cursor-pointer rounded-lg p-4 h-100">
                                    <PhotoIcon aria-hidden="true" className="mx-auto size-12 text-gray-300" />
                                    <div className="mt-4 flex text-sm/6 text-gray-600">
                                        <label
                                            htmlFor="file-upload"
                                            className="relative cursor-pointer rounded-md font-semibold text-indigo-600 focus-within:ring-2 focus-within:ring-indigo-600 focus-within:ring-offset-2 focus-within:outline-hidden hover:text-indigo-500"
                                        >
                                            <span>Select a folder</span>
                                        </label>
                                    </div>
                                    {/* Complete folder tree display */}
                                    {folderLocation && (() => {
                                        const normalized = folderLocation.replace(/\\/g, '/');
                                        const parts = normalized.split('/').filter(Boolean);

                                        // Determine target folder (second-to-last if last is a file)
                                        const lastPart = parts[parts.length - 1] || '';
                                        const isFile = lastPart.includes('.'); // Has file extension
                                        const targetIndex = isFile && parts.length > 1
                                            ? parts.length - 2  // Second-to-last (folder before file)
                                            : parts.length - 1; // Last item

                                        return (
                                            <div className="mt-4 space-y-2 max-w-full overflow-x-auto">
                                                <p className="text-xs text-gray-500 mb-2">Look for this folder structure:</p>
                                                <div className="text-left space-y-1 relative">
                                                    {parts.map((segment, idx) => {
                                                        const isTargetFolder = idx === targetIndex;
                                                        const isFileItem = segment.includes('.');

                                                        return (
                                                            <div
                                                                key={idx}
                                                                className="flex items-center gap-2 relative"
                                                                style={{marginLeft: `${idx * 20}px`}}
                                                            >
                                                                {/* Vertical line */}
                                                                {idx > 0 && (
                                                                    <div
                                                                        className="absolute border-l-2 border-gray-300"
                                                                        style={{
                                                                            left: '-10px',
                                                                            top: '-8px',
                                                                            height: isTargetFolder ? '50%' : 'calc(100% + 8px)',
                                                                            width: '1px'
                                                                        }}
                                                                    />
                                                                )}
                                                                {/* Horizontal connector */}
                                                                {idx > 0 && (
                                                                    <div
                                                                        className="absolute border-t-2 border-gray-300"
                                                                        style={{
                                                                            left: '-10px',
                                                                            top: '50%',
                                                                            width: '10px',
                                                                            height: '1px'
                                                                        }}
                                                                    />
                                                                )}
                                                                {/* Icon - folder or file */}
                                                                {isFileItem ? (
                                                                    <svg className="w-3 h-3 text-gray-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                                                        <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                                                                    </svg>
                                                                ) : (
                                                                    <svg className="w-3 h-3 text-gray-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                                                        <path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
                                                                    </svg>
                                                                )}
                                                                <span className={`text-xs font-mono break-all ${
                                                                    isTargetFolder ? "font-bold text-indigo-700" : isFileItem ? "text-gray-400 italic" : "text-gray-600"
                                                                }`}>
                                                                    {segment}
                                                                </span>
                                                                {isTargetFolder && (
                                                                    <span className="text-[10px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded font-bold whitespace-nowrap">
                                                                        ← SELECT THIS
                                                                    </span>
                                                                )}
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        );
                                    })()}
                                </div>
                            </div>
                        </div>
                        <div className="w-1/2 p-4">
                            <div className="p-4">
                                <h1 className="text-xl font-bold text-center text-gray-800">Search <span className="text-indigo-600 font-bold">Direct Studio</span> Folder</h1>
                            </div>
                            <div className="">
                                <div className="p-4 bg-gray-100 rounded-lg shadow-md">
                                    <div className="mt-4 flex justify-center">
                                        <img src="/selectFolder.png" alt="Select Folder Instructions" className="max-w-full rounded-lg shadow-sm" />
                                    </div>
                                    <p className="text-sm text-gray-600 mb-4 mt-4">
                                        Click on the "Select Folder" button and search for <span className="text-indigo-600 font-bold text-base">Direct Studio</span> folder.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )
    }
    else if (loadingFromServer) {
        return (
            <div>
                <SidebarNoEditor />
                <DrawerComp
                    loadingState={loadingFromServerMessage}
                />
            </div>
        )
    }
    else {
        return (
            <div >
                {/* Sidebar */}
                <Sidebar />

                <div className="fixed top-4 right-4 z-50 flex gap-2">
                    <HelpButton autoOpen={files.length === 0} />
                    <div className="bg-indigo-600 text-white text-sm font-semibold py-2 px-4 rounded-full shadow-lg hover:bg-indigo-700 transition-colors cursor-pointer">
                        <ThemeToggle />
                    </div>
                </div>



                {/* Main Content */}
                <main className="p-7">
                    {/* <div className="xl:pl-24"> */}

                    <div className="pl-14" >
                      
                        <ResizablePanelGroup
                            direction="vertical"
                            className="min-h-screen h-screen max-w-md rounded-lg md:min-w-full"
                        >
                            <ResizablePanel defaultSize={60} minSize={50}>
                                <ResizablePanelGroup
                                    direction="horizontal"
                                    className="max-w-md rounded-lg  md:min-w-full"
                                >
                                    <ResizablePanel defaultSize={25}  >
                                        <div className="h-full overflow-y-auto pt-1 pr-1">

                                            <div className=" p-3">
                                                {/* RIGHT PANEL: Audio Transcription */}
                                                <div className=" p-2">
                                               
                                                    <TranscriptionEditor
                                                        currentNavOption={currentNavOption}
                                                        handleAudioExtractionAndTranscription={handleAudioExtractionAndTranscription}
                                                        isExtractingAudio={isExtractingAudio}
                                                        isTranscribing={isTranscribing}
                                                        videoSrc={videoSrc}
                                                        isLoaded={isLoaded}
                                                        transcriptWordsNoDel={transcriptWordsNoDel}
                                                        editTranscription={editTranscription}
                                                        setEditTranscription={setEditTranscription}
                                                        isSubtitlePreview={isSubtitlePreview}
                                                        toggleSubtitlePreview={toggleSubtitlePreview}
                                                        transcriptSubtitles={transcriptSubtitles}
                                                        containerRef={containerRef as React.RefObject<HTMLDivElement>}
                                                        selectedSegment={selectedSegment}
                                                        currentTime={currentTime}
                                                        focusWordID={focusWordID}
                                                        setFocusWordID={setFocusWordID}
                                                        openPopoverId={openPopoverId ? openPopoverId.toString() : null}
                                                        setOpenPopoverId={(id: string | null) => setOpenPopoverId(id ? parseInt(id) : null)}
                                                        setTranscriptWordsNoDel={setTranscriptWordsNoDel}
                                                        WebGLCanvasRef={WebGLCanvasRef}
                                                        showSubtitleStyle={showSubtitleStyle}
                                                        subtitleRefs={subtitleRefs}
                                                        classNames={classNames}
                                                        subtitleConfig={subtitleConfig}
                                                        setSubtitleConfig={setSubtitleConfig}
                                                    />
                                                    <Files
                                                           currentNavOption ={currentNavOption}
                                                           videos={videos}
                                                           movieId={movieId}
                                                           setMovieId={setMovieId}
                                                           setDialogCreateStory={setDialogCreateStory}
                                                           files={files}
                                                           handleFileSelect={handleFileSelect}
                                                           
                                                    />
                                                    <Background
                                                        currentNavOption={currentNavOption}
                                                        useBackground={useBackground}
                                                        setUseBackground={setUseBackground}
                                                        BGImageCache={BGImageCache}
                                                        setBGImageCache={setBGImageCache}
                                                        setCustomSize={setCustomSize}
                                                        videoSrc={videoSrc}
                                                        scaleDownFactorBG={scaleDownFactorBG}
                                                        setScaleDownFactorBG={setScaleDownFactorBG}
                                                        WebGLCanvasRef={WebGLCanvasRef}
                                                        BGFiles={BGFiles}
                                                    />
                                                    <Music
                                                        currentNavOption={currentNavOption}
                                                        hashCalculator={hashCalculator}
                                                        uploadToSignedUrl={uploadViaSignedURL}
                                                        setMovieSegments={setMovieSegments}
                                                    />
                                                     <ZoomDirector
                                                    
                                                        currentNavOption = {currentNavOption}
                                                        cursorEvenData = {cursorEvenData}
                                                        applyZoomDirector = {applyZoomDirector}
                                                        setApplyZoomDirector = {setApplyZoomDirector}
                                                        selectedDirMotionDesc = {selectedDirMotionDesc}
                                                        handleFormSubmit = {handleFormSubmit}
                                                        formData = {formData}
                                                        handleInputChange = {handleInputChange}
                                                        zoomDirectorSegments = {zoomDirectorSegments as ZoomDirectorSegment[]}
                                                        setZoomDirectorSegments = {setZoomDirectorSegments}
                                                        boxPositionX = {boxPositionX}
                                                        setBoxPositionX = {setBoxPositionX}
                                                        boxPositionY = {boxPositionY}
                                                        setBoxPositionY = {setBoxPositionY}
                                                        boxZoom = {boxZoom}
                                                        setBoxZoom = {setBoxZoom}
                                                        setBoxShow = {setBoxShow}
                                                        setCurrentTime = {setCurrentTime}
                                                        currentTime = {currentTime}
                                                        setApplyZoomDirectorPreview = {setApplyZoomDirectorPreview}
                                                    />
                                                    <Cursor
                                                        currentNavOption={currentNavOption}
                                                        cursorEvenData={cursorEvenData}
                                                        handleCursorFileChange={handleCursorFileChange}
                                                        showAnnotation={showAnnotation}
                                                        setShowAnnotation={setShowAnnotation}
                                                        showCursor={showCursor}
                                                        setShowCursor={setShowCursor}
                                                        processAllAnnotations={processAllAnnotations}
                                                        isAnnotating={isAnnotating}
                                                        annotationProgress={annotationProgress}
                                                        annotationStatus={annotationStatus}
                                                        currentBatchInfo={currentBatchInfo}
                                                        currentTime={currentTime}
                                                        setCurrentTime={setCurrentTime}
                                                        currentTimeReferrence={currentTimeReferrence}
                                                        WebGLCanvasRef={WebGLCanvasRef}
                                                        cursorAnnotationIndex={cursorAnnotationIndex}
                                                        classNames={classNames}
                                                        handleAnnotationClick={handleAnnotationClick}


                                                    />
                                                    <FaceCamera
                                                        currentNavOption={currentNavOption}
                                                        faceFiles={faceFiles}
                                                        showFace={showFace}
                                                        setShowFace={setShowFace}
                                                        useFaceVideoOffset={useFaceVideoOffset}
                                                        setUseFaceVideoOffset={setUseFaceVideoOffset}
                                                        handleFaceVideoUpload={handleFaceVideoUpload}
                                                    />
                                                    <TranslateAudio
                                                        currentNavOption={currentNavOption}
                                                        transcriptWords={transcriptWords}
                                                        translatedSentences={translatedSentences as Sentence[] | null}
                                                        setTranslatedSentences={setTranslatedSentences}
                                                        translationLanguage={translationLanguage}
                                                        setTranslationLanguage={setTranslationLanguage}
                                                        movieSegments={movieSegments}
                                                        setTranslatedAudioUrl={setTranslatedAudioUrl}
                                                        setUseTranslatedAudio={setUseTranslatedAudio}
                                                        fetchTranslation={fetchTranslation}
                                                        translationLoader={translationLoader}
                                                        generatedAudioLoader={generatedAudioLoader}
                                                        fetchTranslatedAudio={fetchTranslatedAudio}
                                                        PrevieOriginalText={PrevieOriginalText}
                                                        setPrevieOriginalText={setPrevieOriginalText}
                                                        setTranscriptSubtitles={setTranscriptSubtitles}
                                                        setIsSubtitlePreview={setIsSubtitlePreview}
                                                        WebGLCanvasRef={WebGLCanvasRef}
                                                        setCurrentNavOption={setCurrentNavOption}
                                                        speedLog={speedLog}
                                                        useTranslatedAudio={useTranslatedAudio}
                                                        editSubtitleIndex={editSubtitleIndex}
                                                        setEditSubtitleIndex={setEditSubtitleIndex}
                                                        setMovieSegments={setMovieSegments}
                                                        currentTime={currentTime}
                                                        classNames={classNames}
                                                        handleAudioExtractionAndTranscription={handleAudioExtractionAndTranscription}
                                                        isExtractingAudio={isExtractingAudio}
                                                        isTranscribing={isTranscribing}
                                                        videoSrc={videoSrc}
                                                        isLoaded={isLoaded}
                                                    />
                                                   
                                                    <CreateDocs
                                                        currentNavOption={currentNavOption}
                                                        transcriptWords={transcriptWords}
                                                        markdownSummary={markdownSummary}
                                                        setMarkdownSummary={setMarkdownSummary}
                                                        markdownPreviewMode={markdownPreviewMode}
                                                        setMarkdownPreviewMode={setMarkdownPreviewMode}
                                                        renderWithVideos={renderWithVideos}
                                                        cursorEvenData={cursorEvenData}
                                                        setCurrentSlide={setCurrentSlide}
                                                        setCurrentSlideIndex={setCurrentSlideIndex}
                                                        setCurrentSlideCaption={setCurrentSlideCaption}
                                                        slides={slides}
                                                        slideImageRef={slideImageRef}
                                                        slideTitle={slideTitle}
                                                        setSlideTitle={setSlideTitle}
                                                        processSlidesInBatches={processSlidesInBatches}
                                                        slidePreparationProcessing={slidePreparationProcessing}
                                                        isAnnotating={isAnnotating}
                                                        slidePreparationProgressPercentage={slidePreparationProgressPercentage}
                                                        showAnnotation={showAnnotation}
                                                        processAllAnnotations={processAllAnnotations}
                                                        annotationProgress={annotationProgress}
                                                        saveSlideAndShareLink={saveSlideAndShareLink}
                                                        isSavingSlides={isSavingSlides}
                                                        sharableSlidesLink={sharableSlidesLink}
                                                        handleNextSlide={handleNextSlide}
                                                        setIsEditingCaption={setIsEditingCaption}
                                                        isEditingCaption={isEditingCaption}
                                                        editedCaption={editedCaption}
                                                        setEditedCaption={setEditedCaption}
                                                        setSlides={setSlides}
                                                        currentSlideIndex={currentSlideIndex}
                                                        currentSlideCaption={currentSlideCaption}
                                                        processAllSlidesWithAnnotation={processAllSlidesWithAnnotation}
                                                        isProcessingAllSlides={isProcessingAllSlides}
                                                        processAllStatus={processAllStatus}
                                                        processAllPhase={processAllPhase}
                                                        isPDFExporterOpen={isPDFExporterOpen}
                                                        setIsPDFExporterOpen={setIsPDFExporterOpen}
                                                        toast={toast}
                                                    />
                                                   
                                                </div>
                                            </div>
                                        </div>
                                    </ResizablePanel>
                                    <ResizableHandle withHandle />
                                    <ResizablePanel defaultSize={75}>
                                        <VideoPlayer
                                            videoSrc={videoSrc}
                                            videoSrcDev={videoSrcDev}
                                            videoRef={videoRef as React.RefObject<HTMLVideoElement>}
                                            videoRefDev={videoRefDev as React.RefObject<HTMLVideoElement>}
                                            setIsPlaying={setIsPlaying}
                                            isPlaying={isPlaying}
                                            handleLoadedMetadata={handleLoadedMetadata}
                                            canvasWidth={canvasWidth}
                                            canvasHeight={canvasHeight}
                                            canvasWindowScale={canvasWindowScale}
                                            canvasMultiplier={canvasMultiplier}
                                            customSize={customSize}
                                            WebGLCanvasRef={WebGLCanvasRef as React.RefObject<WebGLCanvasHandle>}
                                            canvasRef2={canvasRef2 as React.RefObject<HTMLCanvasElement>}
                                            videos={videos}
                                            movieSegments={movieSegments}
                                            currentTime={currentTime}
                                            setCurrentTime={setCurrentTime}
                                            currentTimeReferrence={currentTimeReferrence}
                                            handlePlayPause={handlePlayPause}
                                            BGImageCache={BGImageCache as unknown as string | null}
                                            scaleDownFactorBG={scaleDownFactorBG}
                                            useBackground={useBackground}
                                            cursorEvenData={cursorEvenData ?? []}
                                            zoomDirectorSegments={zoomDirectorSegments as ZoomDirectorSegment[]}
                                            applyZoomDirector={applyZoomDirector}
                                            faceFiles={faceFiles}
                                            showFace={showFace}
                                            useFaceVideoOffset={useFaceVideoOffset}
                                            setIsProcessing={setIsProcessing}
                                            setLoadingFromServerMessage={setLoadingFromServerMessage}
                                            isSubtitlePreview={isSubtitlePreview}
                                            transcriptSubtitles={transcriptSubtitles}
                                            transcriptWords={transcriptWords}
                                            subtitleConfig={subtitleConfig}
                                            translatedAudioUrl={translatedAudioUrl}
                                            useTranslatedAudio={useTranslatedAudio}
                                            translationWithSLowDown={translationWithSLowDown}
                                            speedLog={speedLog ?? []}
                                            backgroundAudioVolumeMultiplier={backgroundAudioVolumeMultiplier}
                                            musicAudioVolumeMultiplier={musicAudioVolumeMultiplier}
                                            showAnnotation={showAnnotation}
                                            showCursor={showCursor}
                                            loadedLocalSegments={loadedLocalSegments}
                                            replaceHttpSourceWithBlobMovieSegments={replaceHttpSourceWithBlobMovieSegments}
                                            isProjectPaid={isProjectPaid === true}
                                        />
                                    </ResizablePanel>
                                </ResizablePanelGroup>
                            </ResizablePanel>
                            <ResizableHandle withHandle />
                            <ResizablePanel defaultSize={40}>
                                <Timeline
                                    downloadDialog={downloadDialog}
                                    setDownloadDialog={setDownloadDialog}
                                    isPlaying={isPlaying}
                                    setEditTranscription={setEditTranscription}
                                    movieSegments={movieSegments}
                                    isProcessing={isProcessing}
                                    loadingFromServerMessage={loadingFromServerMessage}
                                    videoSrc={videoSrc}
                                    currentTime={currentTime}
                                    canvasWidth={canvasWidth}
                                    setCanvasWidth={setCanvasWidth}
                                    canvasHeight={canvasHeight}
                                    setCanvasHeight={setCanvasHeight}
                                    canvasMultiplier={canvasMultiplier}
                                    setCanvasMultiplier={setCanvasMultiplier}
                                    backgroundAudioVolumeMultiplier={backgroundAudioVolumeMultiplier}
                                    setBackgroundAudioVolumeMultiplier={setBackgroundAudioVolumeMultiplier}
                                    musicAudioVolumeMultiplier={musicAudioVolumeMultiplier}
                                    setMusicAudioVolumeMultiplier={setMusicAudioVolumeMultiplier}
                                    zoom={zoom}
                                    projectHash={projectHash}
                                    setZoom={setZoom}
                                    selectedSegmentId={selectedSegmentId}
                                    imageSegments={imageSegments}
                                    duration={duration}
                                    markerLeft={markerLeft}
                                    baseWidth={baseWidth}
                                    WebGLCanvasRef={WebGLCanvasRef as React.RefObject<WebGLCanvasHandle>}
                                    trackWrapperRef={trackWrapperRef as React.RefObject<HTMLDivElement>}
                                    handlePlayPause={handlePlayPause}
                                    formatTime={formatTime}
                                    generateTimeMarkings={generateTimeMarkings}
                                    getCompressedTotal={getCompressedTotal}
                                    handleMouseMove={handleMouseMove as (e: React.MouseEvent) => void}
                                    handleMouseUpMarker={handleMouseUpMarker}
                                    handleSegmentClick={handleSegmentClick}
                                    handleSegmentDragStart={handleSegmentDragStart}
                                    handleSegmentDragOver={handleSegmentDragOver}
                                    handleSegmentDragEnd={handleSegmentDragEnd}
                                    handleSplitSegment={handleSplitSegment}
                                    handleDeleteSegment={handleDeleteSegment}
                                    handleUndo={handleUndo}
                                    handleRedo={handleRedo}
                                    canUndo={undoStack.length > 1}
                                    canRedo={redoStack.length > 0}
                                    handleMouseDownMarker={handleMouseDownMarker as (e: React.MouseEvent) => void}
                                    setCurrentImageSegmentUnit={setCurrentImageSegmentUnit }
                                    setCurrentGeneratedImage={setCurrentGeneratedImage}
                                    setTransition={setTransition as (value: string | undefined) => void}
                                    setMotionDirection={setMotionDirection as (value: string | undefined) => void}
                                    setImagePositionX={setImagePositionX}
                                    setImagePositionY={setImagePositionY}
                                    setCurrentImageWidth={setCurrentImageWidth}
                                    setCurrentImageHeight={setCurrentImageHeight}
                                    setCurrentImageRemoveBackground={setCurrentImageRemoveBackground}
                                    setEditMode={setEditMode}
                                    seTtextForGeneration={seTtextForGeneration}
                                    setOpen={setOpen}
                                    setCurrentTime={setCurrentTime}
                                    currentTimeReferrence={currentTimeReferrence}
                                />
                            </ResizablePanel>
                        </ResizablePanelGroup>
                    </div>
                </main>
                
                {/* Loading Dialog for Cursor Data */}
                <LoadingDialog
                    isOpen={isFetchingCursorData}
                    title={cursorDataMessage}
                    status={cursorDataStatus}
                    showProgress={cursorDataStatus === "loading" && cursorDataProgress > 0}
                    progress={cursorDataProgress}
                    onClose={() => {
                        setIsFetchingCursorData(false);
                        setCursorDataStatus(null);
                        setCursorDataProgress(0);
                    }}
                />
            </div>

        );
    }
}
