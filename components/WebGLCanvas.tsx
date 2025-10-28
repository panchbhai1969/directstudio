"use client";

import { RefObject, useEffect, useRef, useState, forwardRef, useImperativeHandle } from "react";
import { Button } from "./ui/button";
import { CursorEvent, ZoomDirectorSegment, SubtitleInfo, WordInfo, SpeedLog, MovieSegment, SubtitleConfig } from "@/types/videoSegemnts";
import { FFmpeg, FileData } from "@ffmpeg/ffmpeg";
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
import { DownloadIcon } from "lucide-react";
import { LinkIcon } from "@heroicons/react/20/solid";
import { useToast } from "@/hooks/use-toast"



interface CanvasProps {
    canvasWidth: number;
    canvasHeight: number;
    canvasWindowScale: number;
    videoFile: File;
    BGImageCache: HTMLImageElement | undefined;
    customSize?: boolean;
    scale: number;
    isPlayingParent: boolean,
    cursorEvenData: CursorEvent[] | null
    useBackground: boolean
    zoomDirectorSegments: ZoomDirectorSegment[] | null
    applyZoomDirector: boolean
    currentTime: number,
    setCurrentTimeHandler: (x: number) => void
    faceVideoFile: File
    showFace: boolean
    useFaceVideoOffset: boolean
    setIsProcessing: (x: boolean) => void
    setLoadingFromServerMessage: (x: string) => void
    isSubtitlePreview: Boolean
    transcriptSubtitles: SubtitleInfo[]
    subtitleSize: number
    parentIsPlaying: (x: boolean) => void
    transcriptWords: WordInfo[]
    translatedAudioUrl: string | null
    useTranslatedAudio: Boolean
    speedLog: SpeedLog[] | null
    translationWithSLowDown: Boolean
    showAnnotation: Boolean,
    showCursor: Boolean,
    movieSegments: MovieSegment[] | null,
    currentTimeReferrence: RefObject<number>,
    canvasMultiplier: number
    backgroundAudioVolumeMultiplier: number
    musicAudioVolumeMultiplier: number,
    subtitleConfig: SubtitleConfig,
    isProjectPaid: boolean
}

export interface WebGLCanvasHandle {
    processVideo: () => void;
    setShowPreview: (x: boolean) => void;
    toggleFullScreen: () => void;
    setShowDownloadBox: (x: boolean) => void;
    renderOnce: () => Promise<HTMLCanvasElement | null>;
    seekToTime: (time: number) => void;
}

export const WebGLCanvas = forwardRef<WebGLCanvasHandle, CanvasProps>(({
    canvasWidth,
    canvasHeight,
    canvasWindowScale,
    videoFile,
    customSize,
    BGImageCache,
    scale,
    isPlayingParent,
    cursorEvenData,
    useBackground,
    zoomDirectorSegments,
    applyZoomDirector,
    currentTime,
    setCurrentTimeHandler,
    faceVideoFile,
    showFace,
    useFaceVideoOffset,
    setIsProcessing,
    setLoadingFromServerMessage,
    isSubtitlePreview,
    transcriptSubtitles,
    subtitleSize,
    parentIsPlaying,
    transcriptWords,
    translatedAudioUrl,
    useTranslatedAudio,
    speedLog,
    translationWithSLowDown,
    showAnnotation,
    showCursor,
    movieSegments,
    currentTimeReferrence,
    canvasMultiplier,
    backgroundAudioVolumeMultiplier,
    musicAudioVolumeMultiplier,
    subtitleConfig,
    isProjectPaid
}, ref) => {
    const [cursorImageCache, setcursorImageCache] = useState<HTMLImageElement>();
    const [cursorImageCacheDict, setCursorImageCacheDict] = useState<Record<string, HTMLImageElement>>({});
    const [isPlaying, setIsPlaying] = useState(false);
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const backgroundAudioRef = useRef<HTMLAudioElement | null>(null);
    const musicAudioRef = useRef<HTMLAudioElement | null>(null);
    const faceVideoRef = useRef<HTMLVideoElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const glRef = useRef<WebGLRenderingContext | null>(null);
    const ref2d = useRef<CanvasRenderingContext2D | null>(null);
    const textureRef = useRef<WebGLTexture | null>(null);
    const subtitleTextureRef = useRef<WebGLTexture | null>(null);
    const watermarkTextureRef = useRef<WebGLTexture | null>(null);
    const faceTextureRef = useRef<WebGLTexture | null>(null);
    const programRef = useRef<WebGLProgram | null>(null);
    const backgroundTextureRef = useRef<WebGLTexture | null>(null);
    const cursorTextureRef = useRef<WebGLTexture | null>(null);
    const [showPreview, setShowPreview] = useState(false)
    const [showPlayPauseIndicator, setShowPlayPauseIndicator] = useState(false)
    const [numParts, setNumParts] = useState<number>(1)
    const [downloadUrls, setDownloadUrls] = useState<string[]>([]);
    const [progress, setProgress] = useState<number[]>([]);
    const ffmpegRef = useRef<FFmpeg | null>(null);
    const { toast } = useToast()
    const guideBoxTextureRef = useRef<WebGLTexture | null>(null);
    const watermarkCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const watermarkCacheRef = useRef<{ width: number; height: number; fontSize: number } | null>(null);

    // Processing Video
    const processingVideoRef = useRef<HTMLVideoElement[]>([]);
    const [mediaRecorders, setMediaRecorders] = useState<MediaRecorder[]>([]);
    const processVideoMediaRecorderRef = useRef<MediaRecorder | null>(null);
    const processVideoAudioRecorderRef = useRef<MediaRecorder | null>(null);
    const processVideoOriginalAudioRecorderRef = useRef<MediaRecorder | null>(null);
    const processVideoBackgroundAudioRecorderRef = useRef<MediaRecorder | null>(null);
    const processVideoMusicAudioRecorderRef = useRef<MediaRecorder | null>(null);

    const processVideoRef = useRef<HTMLVideoElement | null>(null);
    const processFaceVideoRef = useRef<HTMLVideoElement | null>(null);
    const [renderAttribute, setRenderAttribute] = useState<any[]>([]);
    const faceVideoLastTimeRef = useRef<number>(-1);
    const frameCountRef = useRef<number>(0);

    // Download support states
    const [showDownloadBox, setShowDownloadBox] = useState(false)
    const [processingVideo, setProcessingVideo] = useState(false)
    const [loaderMessage, setLoaderMessage] = useState<string>("")
    const [downloadProcessedUrl, setDownloadProcessedUrl] = useState<Blob>()
    const [processedDownloadSize, setProcessedDownloadSize] = useState<number>(0)
    const [sharableLink, setSharableLink] = useState<string>("")
    const [sharableLinkActive, setSharableLinkActive] = useState(false)
    const [audioRecordedUrl, setAudioRecordedUrl] = useState<string>("")
    const [originalAudioRecordedUrl, setOriginalAudioRecordedUrl] = useState<string>("")
    const [backgroundAudioRecordedUrl, setBackgroundAudioRecordedUrl] = useState<string>("")
    const [musicAudioRecordedUrl, setMusicAudioRecordedUrl] = useState<string>("")
    const [currentHLSJobId, setCurrentHLSJobId] = useState<string>("")


    useEffect(() => {

        const handleVisibilityChange = () => {

            if (document.visibilityState === 'hidden') {
                // // console.log('Tab is inactive');
                pauseRenderingAndRecording()
                // // console.log('Pause completed');
            } else {
                // // console.log('Tab is active');
                resumeRenderingAndRecording()
                // // console.log('Resume completed');
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);

        // Cleanup the event listener on component unmount
        return () => {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, []);

    const seekToTime = (time: number) => {
        // Set seeking flag to prevent renderLoop from overriding
        isSeekingRef.current = true;
        
        // Clear any existing seek lock timeout
        if (seekLockTimeout.current) {
            clearTimeout(seekLockTimeout.current);
        }
        
        // Update the current time reference
        currentTimeReferrence.current = time;
        
        // Pause all audio elements during seeking to prevent audio from playing while dragging
        if (audioRef.current && !audioRef.current.paused) {
            audioRef.current.pause();
        }
        if (backgroundAudioRef.current && !backgroundAudioRef.current.paused) {
            backgroundAudioRef.current.pause();
        }
        if (musicAudioRef.current && !musicAudioRef.current.paused) {
            musicAudioRef.current.pause();
        }
        
        if (!movieSegments || movieSegments.length === 0) {
            isSeekingRef.current = false;
            return;
        }
        
        // Find the appropriate segment for the given time
        const targetSegment = movieSegments.find(
            (segment) => time >= segment.startTimeline && time < segment.endTimeline
        );
        
        if (targetSegment && videoRef.current) {
            const segmentIndex = movieSegments.indexOf(targetSegment);
            const segmentRelativeTime = time - targetSegment.startTimeline + targetSegment.videoStart;
            
            // Switch to the correct segment if needed
            if (currentSegmentIndexRef.current !== segmentIndex) {
                currentSegmentIndexRef.current = segmentIndex;
                setCurrentSegmentIndex(segmentIndex);
                switchToSegment(segmentIndex, videoRef.current, [], 0, true);
            }
            
            // Sync face video to the seek time
            if (faceVideoRef.current && faceVideoFile) {
                let targetFaceTime = time;
                
                // Apply offset if enabled
                if (useFaceVideoOffset) {
                    const timelineDuration = movieSegments && movieSegments.length > 0 
                        ? movieSegments[movieSegments.length - 1].endTimeline 
                        : videoRef.current.duration;
                    const videoDelta = Math.abs(timelineDuration - faceVideoRef.current.duration);
                    
                    if (timelineDuration - faceVideoRef.current.duration > 0) {
                        targetFaceTime = time - videoDelta;
                    } else {
                        targetFaceTime = time + videoDelta;
                    }
                }
                
                faceVideoRef.current.currentTime = targetFaceTime;
                
                // Reset frame tracking to force texture update
                frameCountRef.current = 0;
                faceVideoLastTimeRef.current = -1;
            }
            
            // Seek within the segment
            let seekHandled = false;
            const handleSeeked = () => {
                if (seekHandled) return;
                seekHandled = true;
                
                // Remove the event listener after it fires
                videoRef.current?.removeEventListener('seeked', handleSeeked);
                
                // Force a single frame render after seek completes
                renderOnce();
                
                // Release seek lock after render
                seekLockTimeout.current = setTimeout(() => {
                    isSeekingRef.current = false;
                    seekLockTimeout.current = null;
                }, 50);
            };
            
            // Add seeked event listener
            videoRef.current.addEventListener('seeked', handleSeeked);
            
            // Perform the seek
            if ('fastSeek' in videoRef.current) {
                (videoRef.current as any).fastSeek(segmentRelativeTime);
            } else {
                (videoRef.current as any).currentTime = segmentRelativeTime;
            }
            
            // Fallback timeout in case seeked event doesn't fire
            setTimeout(() => {
                if (isSeekingRef.current && !seekHandled) {
                    seekHandled = true;
                    videoRef.current?.removeEventListener('seeked', handleSeeked);
                    renderOnce();
                    seekLockTimeout.current = setTimeout(() => {
                        isSeekingRef.current = false;
                        seekLockTimeout.current = null;
                    }, 50);
                }
            }, 300);
        } else {
            isSeekingRef.current = false;
        }
    };
    
    useImperativeHandle(ref, () => ({
        processVideo,
        setShowPreview,
        toggleFullScreen,
        setShowDownloadBox,
        renderOnce,
        seekToTime
    }));

    const addImageToCache = (key: string, imageSrc: string) => {
        const img = new Image();
        img.src = imageSrc;

        img.onload = () => {
            setCursorImageCacheDict((prevCache) => ({
                ...prevCache,
                [key]: img,
            }));
        };
    };

    const getImageFromCache = (key: string) => {
        return cursorImageCacheDict[key]; // Returns an HTMLImageElement or undefined
    };


    const loadCursorImage = () => {

        const img = new Image();
        img.src = "cursor.png";


        img.onload = () => {
            setcursorImageCache(img)
            if (!glRef.current) { return }
            const gl = glRef.current;
            // // // console.log("Loaded Cursor")
            const texture = gl.createTexture()!;
            gl.bindTexture(gl.TEXTURE_2D, texture);
            gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            cursorTextureRef.current = texture;
        };
        addImageToCache("arrow", "cursor.png")
        addImageToCache("textcursor", "textcursor.png")
        addImageToCache("handpointing", "handpointing.png")


    };


    // Load background image into WebGL texture
    const loadBackgroundImage = () => {
        if (!glRef.current) return;

        const gl = glRef.current;
        const img = new Image();
        if (BGImageCache) {
            img.src = BGImageCache.src;
        }

        img.onload = () => {

        };


    };

    useEffect(() => {
        const handleKeyDown = (event: { key: string; }) => {
            // Check if the pressed key is 'Escape'
            if (event.key === 'Escape') {
                // Always hide preview when ESC is pressed
                setShowPreview(false);
                // Also exit fullscreen if in fullscreen mode
                if (document.fullscreenElement) {
                    document.exitFullscreen();
                }
            }
        };

        const handleFullscreenChange = () => {
            // Update showPreview based on fullscreen state
            if (!document.fullscreenElement) {
                // Exited fullscreen
                setShowPreview(false);
            }
        };

        // Attach the event listeners
        window.addEventListener('keydown', handleKeyDown);
        document.addEventListener('fullscreenchange', handleFullscreenChange);

        // Cleanup the event listeners when the component unmounts
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            document.removeEventListener('fullscreenchange', handleFullscreenChange);
        };
    }, []); // Empty dependency array ensures this effect runs only once on mount


    const toggleFullScreen = () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().then(() => setShowPreview(true));
        } else {
            document.exitFullscreen().then(() => setShowPreview(false));
        }
    };

    useEffect(() => {
        if (!videoFile) return;
        if (videoRef && videoRef.current) {
            videoRef.current.pause()
            videoRef.current = null
        }
        const video = document.createElement("video");
        video.hidden = true
        document.getElementById("webglCANVAS")?.append(video)
        video.src = URL.createObjectURL(videoFile);
        // // console.log(video.src)
        video.loop = true;
        video.muted = true;
        video.playsInline = true;
        videoRef.current = video;

        video.onloadedmetadata = () => {
            video.height = video.height / 10
            initializeWebGL();
            // togglePlayPause()
            renderLoop(false, 282)
        };

        video.onerror = (e) => {
            console.error('Video error:', video.error);
        };

        return () => {
            URL.revokeObjectURL(video.src);
            video.src = URL.createObjectURL(videoFile);

        };


    }, [videoFile]);

    useEffect(() => {

        if (!videoFile || !speedLog) return;
        const audio = document.createElement("audio");
        audio.muted = false;
        if (speedLog && speedLog.length > 0) {
            if(speedLog[0].fileBase64){audio.src = speedLog[0].fileBase64}
        }
        audioRef.current = audio;

    }, [speedLog]);

    useEffect(() => {
        if (!faceVideoFile) return;

        const video = document.createElement("video");
        video.src = URL.createObjectURL(faceVideoFile);
        // // console.log(video.src)
        // video.loop = true;
        video.muted = true;
        video.playsInline = true;
        video.preload = "auto";
        faceVideoRef.current = video;
        // // // console.log(video.src)

        return () => {
            URL.revokeObjectURL(video.src);
        };

    }, [faceVideoFile]);

    // Load the background image whenever backgroundFile updates
    useEffect(() => {
        // // // console.log(BGImageCache)
        if (BGImageCache) {
            loadBackgroundImage();
        }
    }, [BGImageCache]);

    // Load the Cursor image whenever Curoe Events/Image updates

    useEffect(() => {
        // // console.log(87)
        togglePlayPause()
    }, [isPlayingParent]);

    // useEffect(() => {

    //     if (!isPlaying && videoRef.current) {

    //         videoRef.current.currentTime = currentTime
    //         renderLoop(false, 349)
    //     }

    // }, [currentTime]);

    const initializeWebGL = (
        set_global = true,
        canvas = canvasRef.current
    ) => {
        if (!canvas || !previewCanvasRef.current) return;

        const gl = canvas.getContext("webgl", { antialias: true, preserveDrawingBuffer: true });

        canvas.addEventListener("webglcontextlost", (event) => {
            event.preventDefault();
            // console.warn("WebGL context lost. Try reloading the page.");
        });

        if (!gl) {
            // console.error("WebGL not supported.");
            return;
        }



        // Create WebGL program
        const vertexShaderSource = `
        attribute vec2 position;
        varying vec2 texCoords;
        uniform vec2 scale;
        uniform vec2 translation;
        void main() {
        texCoords = position * 0.5 + 0.5;
        gl_Position = vec4(position * scale + translation, 0.0, 1.0);
        }
    `;

        const fragmentShaderSource = `
    precision mediump float;
varying vec2 texCoords;
uniform sampler2D texture;
uniform bool uRoundEdges;    // whether to apply the rounded mask
uniform float borderRadius;  // e.g., 0.1 for a 10% radius (in tex coord space)
uniform float antiAlias;     // e.g., 0.02 for a smooth 2% transition

void main() {
  vec4 color = texture2D(texture, texCoords);
        if (color.a < 0.01) discard; 
  if(uRoundEdges) {
    // We’ll calculate an "alpha mask" for the corners.
    float mask = 1.0;

    // Check each corner of the quad.
    // The idea is: if the fragment is in a corner region, compute its distance
    // from the "ideal" rounded corner center. Then use smoothstep to determine
    // a smooth transition from opaque to transparent.
    
    // Bottom-left corner
    if(texCoords.x < borderRadius && texCoords.y < borderRadius) {
      float dist = distance(texCoords, vec2(borderRadius, borderRadius));
      // When 'dist' is less than (borderRadius - antiAlias), we want full opacity (1.0).
      // When 'dist' is greater than borderRadius, we want full transparency (0.0).
      mask = min(mask, 1.0 - smoothstep(borderRadius - antiAlias, borderRadius, dist));
    }
    
    // Bottom-right corner
    if(texCoords.x > 1.0 - borderRadius && texCoords.y < borderRadius) {
      float dist = distance(texCoords, vec2(1.0 - borderRadius, borderRadius));
      mask = min(mask, 1.0 - smoothstep(borderRadius - antiAlias, borderRadius, dist));
    }
    
    // Top-left corner
    if(texCoords.x < borderRadius && texCoords.y > 1.0 - borderRadius) {
      float dist = distance(texCoords, vec2(borderRadius, 1.0 - borderRadius));
      mask = min(mask, 1.0 - smoothstep(borderRadius - antiAlias, borderRadius, dist));
    }
    
    // Top-right corner
    if(texCoords.x > 1.0 - borderRadius && texCoords.y > 1.0 - borderRadius) {
      float dist = distance(texCoords, vec2(1.0 - borderRadius, 1.0 - borderRadius));
      mask = min(mask, 1.0 - smoothstep(borderRadius - antiAlias, borderRadius, dist));
    }
    
    // Multiply the color’s alpha by the mask.
    // Fragments outside the smooth region will have mask ≈ 0 (and can optionally be discarded).
    color.a *= mask;
    
    // Optionally, if the fragment is almost fully transparent, discard it:
    if(color.a < 0.01) {
      discard;
    }
  }

  gl_FragColor = color;
}

      `;

        const vertexShader = gl.createShader(gl.VERTEX_SHADER)!;
        gl.shaderSource(vertexShader, vertexShaderSource);
        gl.compileShader(vertexShader);

        const fragmentShader = gl.createShader(gl.FRAGMENT_SHADER)!;
        gl.shaderSource(fragmentShader, fragmentShaderSource);
        gl.compileShader(fragmentShader);

        const program = gl.createProgram()!;
        gl.attachShader(program, vertexShader);
        gl.attachShader(program, fragmentShader);
        gl.linkProgram(program);
        gl.useProgram(program);


        // Set the sampler uniform to texture unit 0
        const samplerLocation = gl.getUniformLocation(program, "texture");
        gl.uniform1i(samplerLocation, 0);

        // Set up a full-screen quad
        const vertices = new Float32Array([
            -1, -1, 1, -1, -1, 1,
            -1, 1, 1, -1, 1, 1,
        ]);

        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

        const positionLocation = gl.getAttribLocation(program, "position");
        gl.enableVertexAttribArray(positionLocation);
        gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

        // Enable Blending
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

        // Create a texture for the video
        const texture = gl.createTexture()!;
        gl.bindTexture(gl.TEXTURE_2D, texture);

        // Flip the video texture Y-axis before uploading to WebGL
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);


        // Facial Texture

        // Create a texture for the video
        const facetexture = gl.createTexture()!;
        gl.bindTexture(gl.TEXTURE_2D, facetexture);

        // Flip the video texture Y-axis before uploading to WebGL
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);


        // Background

        const bgTexture = gl.createTexture()!;
        gl.bindTexture(gl.TEXTURE_2D, bgTexture);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

        // Subtitle Text
        const SubtitleTexture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, SubtitleTexture);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

        // Watermark Text
        const watermarkTexture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, watermarkTexture);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

        // Guide Boxes
        const guideBoxTexture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, guideBoxTexture);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

        loadCursorImage()

        if (set_global) {
            glRef.current = gl;
            programRef.current = program;
            textureRef.current = texture;
            faceTextureRef.current = facetexture;
            backgroundTextureRef.current = bgTexture;
            subtitleTextureRef.current = SubtitleTexture;
            watermarkTextureRef.current = watermarkTexture;
            guideBoxTextureRef.current = guideBoxTexture;
            renderLoop(false, 548);
        }
        else if (cursorImageCache) {
            const cursorTexture = gl.createTexture()!;
            gl.bindTexture(gl.TEXTURE_2D, cursorTexture);
            gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cursorImageCache);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

            watermarkTextureRef.current = watermarkTexture;

            return [
                gl,
                program,
                texture,
                facetexture,
                bgTexture,
                cursorTexture,
                SubtitleTexture,
                watermarkTexture
            ]
        }
    };
    let cursorBig = 0

    const sleep = (ms: number) => new Promise<void>((resolve) => {
        const startTime = Date.now();
        const interval = setInterval(() => {
            const elapsed = Date.now() - startTime;
            setLoaderMessage(`Processing... ${((elapsed / ms) * 100).toFixed(2)}% `);
        }, 1000);

        setTimeout(() => {
            clearInterval(interval);
            resolve();
        }, ms);
    });



    useEffect(() => {
        const ff = new FFmpeg();
        ff.on("log", ({ type, message }) => {
        });
        ffmpegRef.current = ff;
        ff.load()
            .then(() => {
            })
            .catch((err) => {
                console.error("Error loading FFmpeg:", err);
            });
    }, []);


    const videoHasAudio = async (ffmpegInstance: FFmpeg, fileName: string = "original.mp4") => {
        // Check if the audio track exists in the video file
        let result = 1; // Default to no audio
        try {
            await ffmpegInstance.exec([
                '-i', fileName,
                '-c', 'copy',
                '-map', '0:a?',
                '-f', 'null',
                '-'
            ]);
            result = 0; // Audio exists
        } catch (error) {
            result = 1; // No audio
        }
        return result
    }


    const generateFfmpegCommand = async (audioCheckResult: any, audioRecordedUrl: string, originalAudioRecordedUrl: string, backgroundAudioRecordedUrl: string, musicAudioRecordedUrl: string) => {

        console.log("generateFfmpegCommand called with:", {
            audioRecordedUrl: !!audioRecordedUrl,
            originalAudioRecordedUrl: !!originalAudioRecordedUrl,
            backgroundAudioRecordedUrl: !!backgroundAudioRecordedUrl,
            musicAudioRecordedUrl: !!musicAudioRecordedUrl
        });

        const listOfAudioFiles = []
        if (audioRecordedUrl){
            listOfAudioFiles.push("audio.webm")
        }
        if (originalAudioRecordedUrl){
            listOfAudioFiles.push("originalAudio.webm")
        }
        if (backgroundAudioRecordedUrl){
            listOfAudioFiles.push("backgroundAudio.webm")
        }
        if (musicAudioRecordedUrl){
            listOfAudioFiles.push("musicAudio.webm")
        }
        console.log("Audio files to process:", listOfAudioFiles);
        let FilterComplex = ""
        let mergeStatementOfFilterComplex = ""

        // Check if original video has audio (audioCheckResult == 0 means audio exists)
        const originalHasAudio = audioCheckResult == 0;

        // No longer need to extract from original.mp4 - we have recorded audio
        const includeOriginalAudio = false;
        
        let inputStatement = ["-i", "video.mp4"]
        let audioStreamIndex = 1; // Start from 1 since video is at index 0
        
        if(includeOriginalAudio){
            // Add original video as second input for audio extraction
            inputStatement.push("-i", "original.mp4")
            FilterComplex += `[${audioStreamIndex}:a]aresample=async=1, aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo[a0];`
            audioStreamIndex++;
        }

        // Add additional audio files to input statement
        for (let i = 0; i < listOfAudioFiles.length; i++) {
            inputStatement.push("-i", listOfAudioFiles[i])
        }

        // Process additional audio files
        FilterComplex += listOfAudioFiles.map((_, index) => {
            return `[${audioStreamIndex + index}:a]aresample=async=1, aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo[a${includeOriginalAudio ? index + 1 : index}];`
        }).join("")

        
        let audioInputCount = 0
        if(includeOriginalAudio){
            audioInputCount += 1
            mergeStatementOfFilterComplex = "[a0]"
        }
        
        // Add additional audio streams to merge statement
        const startIndex = includeOriginalAudio ? 1 : 0;
        for (let i = 0; i < listOfAudioFiles.length; i++) {
            mergeStatementOfFilterComplex += `[a${startIndex + i}]`;
            audioInputCount++;
        }
        
        // Complete the filter complex with the amix command if we have audio inputs
        if (audioInputCount > 0) {
            FilterComplex += `${mergeStatementOfFilterComplex}amix=inputs=${audioInputCount}:duration=longest:dropout_transition=2[aout]`;
        }

        // If we have no audio inputs but the original has audio, just copy it from original
        if (FilterComplex == "" && originalHasAudio){
            // Return command to merge video from edited and audio from original
            return [
                '-i', 'video.mp4',
                '-i', 'original.mp4',
                '-map', '0:v',
                '-map', '1:a',
                '-c:v', 'copy',
                '-c:a', 'copy',
                'output.mp4'
            ];
        }
        
        if (FilterComplex == ""){
            console.log("No audio to process, returning null");
            return null
        }

        const ffmpegCommand = [
            ...inputStatement,
            "-filter_complex", FilterComplex,
            "-map", "0:v",
            "-map", "[aout]",
            "-c:v", "copy",
            "-c:a", "aac",
            "-b:a", "96k",
            "-movflags", "+faststart",
            "output.mp4"
        ]

        console.log("Generated FFmpeg command:", ffmpegCommand.join(" "));
        return ffmpegCommand

    }

    useEffect(() => {
        const attachAudioAndDownload = async () => {
            setLoaderMessage("Adding audio...")
            if (!videoRef.current) return;
            if (!ffmpegRef) return;
            const ffmpegInstance = ffmpegRef.current;
            if (!ffmpegInstance) {
                console.error("FFmpeg instance is not available.");
                return;
            }


            const filesToDelete = ["input.mp4", "output.mp4", "concat.txt", "output_srt.mp4", "subtitles.srt"];
            filesToDelete.forEach((f: string) => {
                try {
                    ffmpegInstance.deleteFile(f).catch(() => { });
                } catch (error) {
                    console.error(`Error deleting file ${f}:`, error);
                }
            });

            
            

            const videoBlob = await fetch(downloadUrls[0]).then(res => res.blob());
            const editedVideoFile = new File([videoBlob], 'video.mp4', { type: 'video/mp4' });
            const buf = await editedVideoFile.arrayBuffer();
            await ffmpegInstance.writeFile("video.mp4", new Uint8Array(buf));
            let finalFileName = "video.mp4"
            
            // Write the original video file to extract audio from it
            const OriBuf = await videoFile.arrayBuffer();
            await ffmpegInstance.writeFile("original.mp4", new Uint8Array(OriBuf));

            const audioCheckResult = await videoHasAudio(ffmpegInstance)

            if (useTranslatedAudio && audioRecordedUrl) {
                const audioBlob = await fetch(audioRecordedUrl).then(res => res.blob());
                const editedAudioFile = new File([audioBlob], 'audio.webm', { type: 'audio/webm' });
                const audioBuf = await editedAudioFile.arrayBuffer();
                await ffmpegInstance.writeFile("audio.webm", new Uint8Array(audioBuf));

            }

            if (originalAudioRecordedUrl) {
                console.log("Processing original audio for FFmpeg:", originalAudioRecordedUrl);
                const originalAudioBlob = await fetch(originalAudioRecordedUrl).then(res => res.blob());
                console.log("Original audio blob size:", originalAudioBlob.size);
                const originalAudioFile = new File([originalAudioBlob], 'originalAudio.webm', { type: 'audio/webm' });
                const originalAudioBuf = await originalAudioFile.arrayBuffer();
                await ffmpegInstance.writeFile("originalAudio.webm", new Uint8Array(originalAudioBuf));
                console.log("Original audio written to FFmpeg");
            } else {
                console.warn("No originalAudioRecordedUrl available!");
            }


            if (backgroundAudioRecordedUrl) {

                const backgroundAudioBlob = await fetch(backgroundAudioRecordedUrl).then(res => res.blob());
                const backgroundAudioFile = new File([backgroundAudioBlob], 'backgroundAudio.webm', { type: 'audio/webm' });
                const backgroundAudioBuf = await backgroundAudioFile.arrayBuffer();
                await ffmpegInstance.writeFile("backgroundAudio.webm", new Uint8Array(backgroundAudioBuf));
            }

            if (musicAudioRecordedUrl) {
                const musicAudioBlob = await fetch(musicAudioRecordedUrl).then(res => res.blob());
                const musicAudioFile = new File([musicAudioBlob], 'musicAudio.webm', { type: 'audio/webm' });
                const musicAudioBuf = await musicAudioFile.arrayBuffer();
                await ffmpegInstance.writeFile("musicAudio.webm", new Uint8Array(musicAudioBuf));
            }

            
            const ffmpegCommand = await generateFfmpegCommand(audioCheckResult, audioRecordedUrl, originalAudioRecordedUrl, backgroundAudioRecordedUrl, musicAudioRecordedUrl)
            if (ffmpegCommand) {
                finalFileName = "output.mp4"
                await ffmpegInstance.exec(ffmpegCommand)
            }

            // await ffmpegInstance.exec([
            //     '-i', 'video.mp4',
            //     '-i', 'audio.webm',
            //     '-i', 'backgroundAudio.webm',
            //     '-i', 'musicAudio.webm',
            //     '-filter_complex', `
            //       [0:a]aresample=async=1, aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo[a0];
            //       [1:a]aresample=async=1, aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo[a1];
            //       [2:a]aresample=async=1, aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo[a2];
            //       [3:a]aresample=async=1, aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo[a3];
            //       [a0][a1][a2][a3]amix=inputs=4:duration=longest:dropout_transition=2[aout]
            //     `.replace(/\s+/g, ''),
            //     '-map', '0:v',     // take video from video.mp4
            //     '-map', '[aout]',  // mixed audio from inputs 1, 2, 3
            //     '-c:v', 'copy',
            //     '-c:a', 'aac',
            //     '-b:a', '96k',
            //     '-movflags', '+faststart',
            //     'output.mp4'
            // ]);




            // 4) Read final
            let mergedData: Uint8Array;
            try {
                mergedData = (await ffmpegInstance.readFile(finalFileName)) as Uint8Array;
            } catch (error) {
                console.error("Error reading output.mp4:", error);
                throw error; // Re-throw the error after logging it
            }
            const blob = new Blob([mergedData as unknown as BlobPart], { type: "video/mp4" });
            setDownloadProcessedUrl(blob)
            setProcessedDownloadSize(Math.round((blob.size / (1024 * 1024))))
            // Download
            // const link = document.createElement("a");
            // link.href = URL.createObjectURL(blob);
            // link.download = "edited_video.mp4";
            // link.innerText = "Download"
            // document.getElementById("alertBox")?.appendChild(link);
            // link.click();
            // document.getElementById("alertBox")?.removeChild(link);
            // setShowDownloadBox(false)
            // const downloadUrl = URL.createObjectURL(blob);
            // setDownloadProcessedUrl(downloadUrl);
            // Revoke the object URL when the component unmounts
            setProcessingVideo(false);
            setDownloadUrls(Array(numParts).fill(""));
            setLoaderMessage("Completed 100% ✨🪄🎁🎥")
            processVideoRef.current = null
            processFaceVideoRef.current = null
            processVideoMediaRecorderRef.current = null
            processVideoAudioRecorderRef.current = null
            processVideoOriginalAudioRecorderRef.current = null
            processingVideoRef.current = []
            return
        };
        // console.log("645", downloadUrls)
        if (downloadUrls.filter(url => url !== "").length >= numParts) {
            attachAudioAndDownload();

        }
    }, [downloadUrls])

    const generateAndUploadToAcceleratedLink = async () => {
        try {
            if (!downloadProcessedUrl) return
            const outputFile = new File([downloadProcessedUrl], "output.mp4", { type: "video/mp4" });
            const response = await fetch("/api/accelerated-upload-url");
            const { uploadUrl, videoKey } = await response.json();
            // // console.log(569)
            // const upload = await fetch(uploadUrl, {
            //     method: "PUT",
            //     body: outputFile,
            //     headers: {
            //         "Content-Type": "video/mp4",
            //     },
            // });

            const xhr = new XMLHttpRequest();
            xhr.open("PUT", uploadUrl, true);
            xhr.setRequestHeader("Content-Type", "video/mp4");

            xhr.upload.onprogress = (event) => {
                if (event.lengthComputable) {
                    const percentComplete = (event.loaded / event.total) * 100;
                    setLoaderMessage(`Uploading... ${percentComplete.toFixed(2)}%`);
                }
            };

            xhr.onload = async () => {
                if (xhr.status === 200) {
                    const s3Link = `https://cutstudio.s3.amazonaws.com/${videoKey}`;
                    await sendForHLSProcessing(videoKey);
                    return s3Link;
                } else {
                    // // console.log("Error in uploads");
                }
            };

            xhr.onerror = () => {
                // // console.log("Error in uploads");
            };

            xhr.send(outputFile);

            // if (upload.ok) {
            //     const s3Link = `https://cutstudio.s3.amazonaws.com/${videoKey}`;
            //     await sendForHLSProcessing(videoKey)
            //     return s3Link
            // } else {
            //     // // console.log("Error in uploads")
            // }
        } catch (error) {
            // // console.log(`Error in uploads: ${error}`)
        }
    }

    const sendForHLSProcessing = async (videoKey: any) => {
        // 🔹 3️⃣ Call MediaConvert API to generate HLS streaming link
        const convertResponse = await fetch("/api/convert-to-hls", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ videoKey }),
        });

        const convertData = await convertResponse.json();

        if (!convertData.hlsUrl) throw new Error("MediaConvert job failed");
        setSharableLink(convertData.hlsUrl);
        setCurrentHLSJobId(convertData.jobId)
        // // console.log("HLS stream ready:", convertData.hlsUrl, convertData.jobId);

        const checkHLSStatus = async () => {
            try {
                const response = await fetch(`/api/convert-to-hls?jobId=${convertData.jobId}`);
                const data = await response.json();
                // // console.log(data);
                if (data.status === "COMPLETE") {
                    setSharableLinkActive(true)
                    clearInterval(intervalId); // Clear the interval once the HLS stream is active
                    setLoaderMessage(`Your link is ready now! 💯🔗`);
                } else {
                    // Update progress percentage based on job progress
                    if (data.progress) {
                        const progressPercentage = data.progress;
                        setLoaderMessage(`Video transcoding in progress: ${progressPercentage}% complete`);
                    }
                }
            } catch (error) {
                // // console.log("Error checking HLS status:", error);
            }
        };

        const intervalId = setInterval(checkHLSStatus, 5000);

        return convertData.hlsUrl; // Return the .m3u8 link
    }

    const pauseRenderingAndRecording = () => {

        if (processVideoRef.current) {// Pause all video elements
            // // console.log(processVideoRef)
            processVideoRef.current?.pause();
            if (processFaceVideoRef.current) {
                processFaceVideoRef.current.pause();
            }


            // Pause the media recorder if it exists
            if (processVideoMediaRecorderRef.current && processVideoMediaRecorderRef.current.state === "recording") {
                processVideoMediaRecorderRef.current.pause();
            }

            // Pause the audio recorder if it exists
            if (processVideoAudioRecorderRef.current && processVideoAudioRecorderRef.current.state === "recording") {
                processVideoAudioRecorderRef.current.pause();
            }

            if (processVideoOriginalAudioRecorderRef.current && processVideoOriginalAudioRecorderRef.current.state === "recording") {
                processVideoOriginalAudioRecorderRef.current.pause();
            }

            if (processVideoBackgroundAudioRecorderRef.current && processVideoBackgroundAudioRecorderRef.current.state === "recording") {
                processVideoBackgroundAudioRecorderRef.current.pause();
            }

            if (processVideoMusicAudioRecorderRef.current && processVideoMusicAudioRecorderRef.current.state === "recording") {
                processVideoMusicAudioRecorderRef.current.pause();
            }

            setLoaderMessage(loaderMessage + "(Rendering and recording paused.)");

            // // console.log("Rendering and recording paused.", processVideoRef);
        }
    };

    const resumeRenderingAndRecording = () => {
        // Resume all video elements
        if (processVideoRef.current) {
            const [
                loop,
                gl,
                currentVideoRef,
                texture,
                program,
                bgTexture,
                cursorTexture,
                faceVideo,
                facetexture,
                canvas,
                preview,
                index,
                first_run,
                subtitleTexture
            ] = renderAttribute
            if (processFaceVideoRef.current) {
                processFaceVideoRef.current.play();
            }
            processVideoRef.current?.play();
            requestAnimationFrame(() => renderLoop(
                loop,
                836,
                gl as WebGLRenderingContext,
                currentVideoRef,
                texture,
                program,
                bgTexture,
                cursorTexture,
                faceVideo,
                facetexture,
                canvas,
                false,
                index,
                true,
                subtitleTexture
            ))

            // // console.log(processVideoMediaRecorderRef.current)
            // // console.log(processVideoAudioRecorderRef.current)

            // Resume the media recorder if it exists
            if (processVideoMediaRecorderRef.current && processVideoMediaRecorderRef.current.state === "paused") {
                processVideoMediaRecorderRef.current.resume();
            }

            // Resume the audio recorder if it exists
            if (processVideoAudioRecorderRef.current && processVideoAudioRecorderRef.current.state === "paused") {
                processVideoAudioRecorderRef.current.resume();
            }

            if (processVideoOriginalAudioRecorderRef.current && processVideoOriginalAudioRecorderRef.current.state === "paused") {
                processVideoOriginalAudioRecorderRef.current.resume();
            }

            if (processVideoBackgroundAudioRecorderRef.current && processVideoBackgroundAudioRecorderRef.current.state === "paused") {
                processVideoBackgroundAudioRecorderRef.current.resume();
            }

            if (processVideoMusicAudioRecorderRef.current && processVideoMusicAudioRecorderRef.current.state === "paused") {
                processVideoMusicAudioRecorderRef.current.resume();
            }



            // // console.log("Rendering and recording resumed.", processVideoRef);
        }
    };


    const processVideo = async () => {
        const video = videoRef.current
        const canvas = canvasRef.current
        const faceVideo = faceVideoRef.current
        const videoRefs: HTMLVideoElement[] = [];
        const canvasRefs: HTMLCanvasElement[] = [];
        const faceVideoRefs: HTMLVideoElement[] = [];
        setShowDownloadBox(true)
        setProcessingVideo(true);
        setDownloadUrls(Array(numParts).fill(""));
        setProgress(Array(numParts).fill(0));
        setSharableLink("")
        setSharableLinkActive(false)

        processFaceVideoRef.current = null
        processVideoRef.current = null
        processVideoMediaRecorderRef.current = null
        processVideoAudioRecorderRef.current = null
        processVideoOriginalAudioRecorderRef.current = null
        processVideoBackgroundAudioRecorderRef.current = null
        processVideoMusicAudioRecorderRef.current = null
        if (!movieSegments) { return }
        currentTimeReferrence.current = 0
        currentSegmentIndexRef.current = 0

        for (let i = 0; i < numParts; i++) {
            if (canvas && video && movieSegments) {
                const newVideo = document.createElement('video');
                newVideo.src = movieSegments[0].src || "";
                newVideo.preload = "metadata";
                newVideo.muted = !!useTranslatedAudio;
                newVideo.loop = false;
                newVideo.height = newVideo.videoHeight / 5;
                newVideo.width = newVideo.videoWidth / 5;
                newVideo.onloadedmetadata = () => {
                    videoRefs[i] = newVideo;
                    processVideoRef.current = newVideo;
                    processingVideoRef.current.push(newVideo);
                };

                // document.getElementById("webglCANVAS")?.append(newVideo)
                await new Promise<void>((resolve) => {
                    newVideo.onloadedmetadata = () => {
                        videoRefs[i] = newVideo;
                        resolve();
                    };
                });

                const newCanvas = document.createElement('canvas');
                newCanvas.width = canvas.width;
                newCanvas.height = canvas.height;
                canvasRefs[i] = newCanvas;

                const newFaceVideo = document.createElement('video');
                if (faceVideo) {
                    newFaceVideo.src = faceVideo.src;
                    newFaceVideo.preload = "auto"
                    newFaceVideo.width = faceVideo.width;
                    newFaceVideo.muted = true
                    newFaceVideo.height = faceVideo.height;
                    newFaceVideo.crossOrigin = faceVideo.crossOrigin;
                }
                faceVideoRefs[i] = newFaceVideo;
                processFaceVideoRef.current = newFaceVideo;
            }
        }

        const fps = 60;
        // const mediaRecorders: MediaRecorder[] = [];
        const chunkArrays: Blob[][] = Array(numParts).fill(null).map(() => []);

        const audioChunkArrays: Blob[][] = Array(numParts).fill(null).map(() => []);
        setLoaderMessage("Starting the rendering processes...")


        setLoaderMessage("Starting the rendering processes...")
        await canvasRefs.forEach(async (canvas, index) => {
            if (!canvas || !movieSegments) return;
            const webGLInitialisedObjects = initializeWebGL(false, canvas);
            if (!webGLInitialisedObjects) return
            // // // console.log(webGLInitialisedObjects)
            const [gl, program, texture, facetexture, bgTexture, cursorTexture, subtitleTexture, _watermarkTexture] = webGLInitialisedObjects
            // // // console.log(gl, program, texture, facetexture, bgTexture)
            // document.getElementById("webglCANVAS")?.append(canvas)
            const stream = canvas.captureStream(fps);
            const mediaRecorder = new MediaRecorder(stream, { mimeType: "video/mp4", videoBitsPerSecond: 15000000 });
            setMediaRecorders([...mediaRecorders, mediaRecorder]);

            mediaRecorder.ondataavailable = (e) => chunkArrays[index].push(e.data);
            mediaRecorder.onstop = async () => {
                // // console.log("Stopped")
                const webmBlob = new Blob(chunkArrays[index], { type: "video/mp4" });
                const url = URL.createObjectURL(webmBlob);
                await new Promise<void>((resolve) => {
                    setDownloadUrls((prevUrls) => {
                        // // // console.log(index, url);
                        const updatedUrls = [...prevUrls];
                        updatedUrls[index] = url;
                        resolve();
                        return updatedUrls;
                    });
                });

                // setIsProcessing(false);
                // await mergeVideos()
                // setLoadingFromServer(false);
                // // // console.log(1412)
            };

            mediaRecorder.onpause = async () => {
                // // console.log("Paused")
            }
            // // // console.log(videoRefs[index].duration)
            // // // console.log(videoRefs[index].src, videoRefs[index].readyState)
            // videoRefs[index].currentTime = (videoRefs[index].duration / numParts) * index
            // // // console.log(videoRefs[index].currentTime, videoRefs[index].readyState)

            // Seek to the start position of the first segment before playing
            await new Promise<void>((resolve) => {
                const handleSeeked = () => {
                    videoRefs[index].removeEventListener('seeked', handleSeeked);
                    resolve();
                };
                videoRefs[index].addEventListener('seeked', handleSeeked);
                videoRefs[index].currentTime = movieSegments[0].videoStart;

                // Fallback timeout in case seeked doesn't fire
                setTimeout(() => {
                    videoRefs[index].removeEventListener('seeked', handleSeeked);
                    resolve();
                }, 500);
            });

            videoRefs[index].play()
            // // // console.log(index, videoRefs[index].currentTime)
            renderRequestId.current = 984
            // // // console.log(videoRefs[index].paused, videoRefs[index].readyState)
            requestAnimationFrame(() => renderLoop(
                true,
                984,
                gl as WebGLRenderingContext,
                videoRefs[index],
                texture,
                program,
                bgTexture,
                cursorTexture,
                faceVideo,
                facetexture,
                canvas,
                false,
                index,
                true,
                subtitleTexture
            ))

            setRenderAttribute([
                true,
                gl as WebGLRenderingContext,
                videoRefs[index],
                texture,
                program,
                bgTexture,
                cursorTexture,
                faceVideo,
                facetexture,
                canvas,
                false,
                index,
                true,
                subtitleTexture
            ])

            // // // console.log(`Playing the recorder.... ${index}`)
            processVideoMediaRecorderRef.current = mediaRecorder
            processVideoRef.current = videoRefs[index]
            let recordedDuration = movieSegments[movieSegments.length - 1].endTimeline * 1000

            const hasBackgroundAudioTrack = movieSegments.some(segment => segment.audioTracks && segment.audioTracks[0]?.md5HashValue !== "");
            const hasMusicAudioTrack = movieSegments.some(segment => segment.audioTracks && segment.audioTracks[1]?.md5HashValue !== "");
            let audioRecorder: MediaRecorder | null = null;
            let originalAudioRecorder: MediaRecorder | null = null;
            let backgroundAudioRecorder: MediaRecorder | null = null;
            let musicAudioRecorder: MediaRecorder | null = null;

            if (useTranslatedAudio && audioRef.current && speedLog) {
                // audioRef.current.muted = true
                const ctx = new AudioContext();
                const source = ctx.createMediaElementSource(audioRef.current);
                const dest = ctx.createMediaStreamDestination();
                source.connect(dest);
                const currentIndex = speedLog.findIndex(log => log.start <= currentTimeReferrence.current && log.end >= currentTimeReferrence.current);
                audioRef.current.src = speedLog[currentIndex].fileBase64
                audioRef.current.play();

                audioRecorder = new MediaRecorder(dest.stream, { mimeType: 'audio/webm;codecs=opus' });
                processVideoAudioRecorderRef.current = audioRecorder
                const audioChunks: BlobPart[] = []; // Remove undefined since we'll only push defined values
                audioRecorder.ondataavailable = (e) => {
                    if (e.data.size > 0) {
                        audioChunks.push(e.data);
                        // // console.log(887)
                    }
                };
                audioRecorder.onstop = () => {
                    if (audioChunks.length > 0) {
                        const blob = new Blob(audioChunks, { type: "audio/webm" });
                        const url = URL.createObjectURL(blob);
                        setAudioRecordedUrl(url);
                        // // console.log("Recorded Blob:", url);
                    }
                };


            }

            // Record original audio from the video element if not using translated audio
            if (!useTranslatedAudio) {
                console.log("Setting up original audio recording...");
                const ctx = new AudioContext();
                const source = ctx.createMediaElementSource(videoRefs[index]);
                const dest = ctx.createMediaStreamDestination();
                source.connect(dest);
                console.log("AudioContext destination stream tracks:", dest.stream.getAudioTracks().length);

                originalAudioRecorder = new MediaRecorder(dest.stream, { mimeType: 'audio/webm;codecs=opus' });
                processVideoOriginalAudioRecorderRef.current = originalAudioRecorder;
                const audioChunks: BlobPart[] = [];
                originalAudioRecorder.ondataavailable = (e) => {
                    if (e.data.size > 0) {
                        audioChunks.push(e.data);
                        console.log("Original audio chunk received, size:", e.data.size);
                    }
                };
                originalAudioRecorder.onstop = () => {
                    console.log("Original audio recorder stopped, chunks:", audioChunks.length);
                    if (audioChunks.length > 0) {
                        const blob = new Blob(audioChunks, { type: "audio/webm" });
                        const url = URL.createObjectURL(blob);
                        console.log("Original audio recorded URL:", url);
                        setOriginalAudioRecordedUrl(url);
                    } else {
                        console.warn("No audio chunks recorded!");
                    }
                };
            }


            if (hasBackgroundAudioTrack && backgroundAudioRef.current) {
                // audioRef.current.muted = true
                const ctx = new AudioContext();
                const source = ctx.createMediaElementSource(backgroundAudioRef.current);
                const dest = ctx.createMediaStreamDestination();
                source.connect(dest);

                const currentMovieSegment = movieSegments.find(segment => currentTimeReferrence.current >= segment.startTimeline && currentTimeReferrence.current <= segment.endTimeline);
                if (currentMovieSegment && currentMovieSegment.audioTracks && currentMovieSegment.audioTracks.length > 0 && currentMovieSegment.audioTracks[0].md5HashValue != "") {
                    backgroundAudioRef.current.src = currentMovieSegment.audioTracks[0].src;
                    // backgroundAudioRef.current.pause()
                    backgroundAudioRef.current.load();
                    // backgroundAudioRef.current.volume = currentMovieSegment.audioTracks[0].volume
                    backgroundAudioRef.current.oncanplay = () => {
                        backgroundAudioRef.current?.play();
                    };
                }
                backgroundAudioRecorder = new MediaRecorder(dest.stream, { mimeType: 'audio/webm;codecs=opus' });
                processVideoBackgroundAudioRecorderRef.current = backgroundAudioRecorder
                const audioChunks: BlobPart[] = []; // Remove undefined since we'll only push defined values
                backgroundAudioRecorder.ondataavailable = (e) => {
                    if (e.data.size > 0) {
                        audioChunks.push(e.data);
                        // // console.log(887)
                    }
                };
                backgroundAudioRecorder.onstop = () => {
                    if (audioChunks.length > 0) {
                        const blob = new Blob(audioChunks, { type: "audio/webm" });
                        const url = URL.createObjectURL(blob);
                        setBackgroundAudioRecordedUrl(url);
                    }
                };


            }

            if (hasMusicAudioTrack && musicAudioRef.current) {
                // audioRef.current.muted = true
                const ctx = new AudioContext();
                const source = ctx.createMediaElementSource(musicAudioRef.current);
                const dest = ctx.createMediaStreamDestination();
                source.connect(dest);
                const currentMovieSegment = movieSegments.find(segment => currentTimeReferrence.current >= segment.startTimeline && currentTimeReferrence.current <= segment.endTimeline);
                if (currentMovieSegment && currentMovieSegment.audioTracks && currentMovieSegment.audioTracks.length > 1 && currentMovieSegment.audioTracks[1].md5HashValue != "") {
                    musicAudioRef.current.src = currentMovieSegment.audioTracks[1].src;
                    // musicAudioRef.current.pause()
                    musicAudioRef.current.load();
                    // musicAudioRef.current.volume = currentMovieSegment.audioTracks[1].volume
                    musicAudioRef.current.oncanplay = () => {
                        musicAudioRef.current?.play();
                    };
                }

                musicAudioRecorder = new MediaRecorder(dest.stream, { mimeType: 'audio/webm;codecs=opus' });
                processVideoMusicAudioRecorderRef.current = musicAudioRecorder
                const audioChunks: BlobPart[] = []; // Remove undefined since we'll only push defined values
                musicAudioRecorder.ondataavailable = (e) => {
                    if (e.data.size > 0) {
                        audioChunks.push(e.data);
                        // // console.log(887)
                    }
                };
                musicAudioRecorder.onstop = () => {
                    if (audioChunks.length > 0) {
                        const blob = new Blob(audioChunks, { type: "audio/webm" });
                        const url = URL.createObjectURL(blob);
                        setMusicAudioRecordedUrl(url);
                    }
                };

            }


            if (audioRecorder || originalAudioRecorder || backgroundAudioRecorder || musicAudioRecorder) {
                mediaRecorder.start()
                if (audioRecorder) {
                    (audioRecorder as MediaRecorder).start()
                }
                if (originalAudioRecorder) {
                    (originalAudioRecorder as MediaRecorder).start()
                }
                if (backgroundAudioRecorder) {
                    (backgroundAudioRecorder as MediaRecorder).start()
                }
                if (musicAudioRecorder) {
                    (musicAudioRecorder as MediaRecorder).start()
                }
                while (currentTimeReferrence.current + 1 < (recordedDuration / 1000)) {
                    // // // console.log(videoRefs[index].currentTime, recordedDuration/1000)
                    const percentage = ((currentTimeReferrence.current / (recordedDuration / 1000)) * 100).toFixed(2);
                    setLoaderMessage(`Processing... ${percentage}% 🎥`);
                    await new Promise(resolve => setTimeout(resolve, 100)); // Check every 100ms
                }
                if (audioRecorder) {
                    (audioRecorder as MediaRecorder).stop()
                }
                if (originalAudioRecorder) {
                    (originalAudioRecorder as MediaRecorder).stop()
                }
                if (backgroundAudioRecorder) {
                    (backgroundAudioRecorder as MediaRecorder).stop()
                }
                if (musicAudioRecorder) {
                    (musicAudioRecorder as MediaRecorder).stop()
                }
                mediaRecorder.stop()

                // Recreate audio elements after export completes
                // AudioContext.createMediaElementSource() permanently disconnects audio from speakers
                // So we need to recreate the elements to restore normal audio playback

                if (useTranslatedAudio && speedLog && speedLog.length > 0 && audioRef.current) {
                    const newAudio = document.createElement("audio");
                    newAudio.muted = false;
                    if (speedLog[0].fileBase64) {
                        newAudio.src = speedLog[0].fileBase64;
                    }
                    audioRef.current = newAudio;
                }

                if (hasBackgroundAudioTrack) {
                    const currentMovieSegment = movieSegments.find(segment => currentTimeReferrence.current >= segment.startTimeline && currentTimeReferrence.current <= segment.endTimeline);
                    if (currentMovieSegment && currentMovieSegment.audioTracks && currentMovieSegment.audioTracks.length > 0 && currentMovieSegment.audioTracks[0].md5HashValue != "") {
                        const newBackgroundAudio = document.createElement("audio");
                        newBackgroundAudio.loop = true;
                        newBackgroundAudio.muted = false;
                        newBackgroundAudio.src = currentMovieSegment.audioTracks[0].src;
                        newBackgroundAudio.volume = currentMovieSegment.audioTracks[0].volume * backgroundAudioVolumeMultiplier;
                        backgroundAudioRef.current = newBackgroundAudio;
                    }
                }

                if (hasMusicAudioTrack) {
                    const currentMovieSegment = movieSegments.find(segment => currentTimeReferrence.current >= segment.startTimeline && currentTimeReferrence.current <= segment.endTimeline);
                    if (currentMovieSegment && currentMovieSegment.audioTracks && currentMovieSegment.audioTracks.length > 1 && currentMovieSegment.audioTracks[1].md5HashValue != "") {
                        const newMusicAudio = document.createElement("audio");
                        newMusicAudio.loop = true;
                        newMusicAudio.muted = false;
                        newMusicAudio.src = currentMovieSegment.audioTracks[1].src;
                        newMusicAudio.volume = currentMovieSegment.audioTracks[1].volume * musicAudioVolumeMultiplier;
                        musicAudioRef.current = newMusicAudio;
                    }
                }

                // // console.log("Audio recorded")
                return
            }

            mediaRecorder.start()
            while (currentTimeReferrence.current + 1 < (recordedDuration / 1000)) {
                // // // console.log(videoRefs[index].currentTime, recordedDuration/1000)
                // // // console.log(currentTimeReferrence.current, recordedDuration / 1000)
                const percentage = ((currentTimeReferrence.current / (recordedDuration / 1000)) * 100).toFixed(2);
                setLoaderMessage(`Processing... ${percentage}% 🎥`);
                await new Promise(resolve => setTimeout(resolve, 100)); // Check every 100ms
            }
            // // console.log("Done waiting")
            mediaRecorder.stop()
            setLoaderMessage(`Completed 100% ✨🪄🎁🎥`);
        });



    }

    const renderLoop = async (
        loop = true,
        cnt = 0,
        gl = glRef.current,
        video = videoRef.current,
        texture = textureRef.current,
        program = programRef.current,
        bgTxture = backgroundTextureRef.current,
        cursorTexture = cursorTextureRef.current,
        faceVideo = faceVideoRef.current,
        faceTexture = faceTextureRef.current,
        canvas = canvasRef.current,
        preview = true,
        index = 0,
        first_run = false,
        subTex = subtitleTextureRef.current,
        forceRender = false

    ) => {
        // console.log(cnt, video.readyState)
        if (!gl || !video || !texture || !program || !canvas) return;
        // // // console.log(video.currentTime, video.readyState)
        // if (!glRef.current || !videoRef.current || !textureRef.current || !programRef.current || !canvasRef.current) return;
        // const gl = glRef.current;
        // const video = videoRef.current;
        // const texture = textureRef.current;
        // const program = programRef.current;
        const scaleLocation = gl.getUniformLocation(program, "scale");
        const roundLocation = gl.getUniformLocation(program, "uRoundEdges");
        const borderRadiusLocation = gl.getUniformLocation(program, "borderRadius");
        const translationLocation = gl.getUniformLocation(program, "translation");
        // // // console.log(cnt, video.readyState, video.paused)
        if (video.paused && !forceRender) {
            // Pause all audio elements when video is paused
            if (audioRef.current && !audioRef.current.paused) {
                audioRef.current.pause();
            }
            if (backgroundAudioRef.current && !backgroundAudioRef.current.paused) {
                backgroundAudioRef.current.pause();
            }
            if (musicAudioRef.current && !musicAudioRef.current.paused) {
                musicAudioRef.current.pause();
            }
            return
        }

        // console.log(video.readyState)

        // // console.log( backgroundAudioRef.current)
        if (movieSegments && movieSegments.length > 0) {
            if (!backgroundAudioRef.current) {
                const backGroundAudio = document.createElement("audio");
                backgroundAudioRef.current = backGroundAudio;
                backgroundAudioRef.current.loop = true;
                backgroundAudioRef.current.muted = false;
            }
            const currentMovieSegment = movieSegments.find(segment => currentTimeReferrence.current >= segment.startTimeline && currentTimeReferrence.current <= segment.endTimeline);

            if (!currentMovieSegment?.audioTracks || currentMovieSegment.audioTracks[0] && currentMovieSegment.audioTracks[0].md5HashValue == "") {
                backgroundAudioRef.current.pause();
                backgroundAudioRef.current.src = "";
                ;
            }
            else if (currentMovieSegment && currentMovieSegment.audioTracks && currentMovieSegment.audioTracks.length > 0 && currentMovieSegment.audioTracks[0].md5HashValue != "") {
                if (backgroundAudioRef.current.volume!= currentMovieSegment.audioTracks[0].volume * backgroundAudioVolumeMultiplier) {
                    backgroundAudioRef.current.volume = currentMovieSegment.audioTracks[0].volume * backgroundAudioVolumeMultiplier
                }
                if (backgroundAudioRef.current.src != currentMovieSegment.audioTracks[0].src) {
                    backgroundAudioRef.current.src = currentMovieSegment.audioTracks[0].src;
                    backgroundAudioRef.current.pause()
                    backgroundAudioRef.current.load();
                    backgroundAudioRef.current.volume = currentMovieSegment.audioTracks[0].volume * backgroundAudioVolumeMultiplier
                    backgroundAudioRef.current.oncanplay = () => {
                        backgroundAudioRef.current?.play();
                    };
                }
            }


            if (!musicAudioRef.current) {
                const musicAudio = document.createElement("audio");
                musicAudioRef.current = musicAudio;
                musicAudioRef.current.loop = true;
                musicAudioRef.current.muted = false;
            }

            if (!currentMovieSegment?.audioTracks || currentMovieSegment?.audioTracks.length <= 1 || currentMovieSegment.audioTracks[1] && currentMovieSegment.audioTracks[1].md5HashValue == "") {
                musicAudioRef.current.pause();
                musicAudioRef.current.src = "";
            }
            else if (currentMovieSegment && currentMovieSegment.audioTracks && currentMovieSegment.audioTracks.length > 0 && currentMovieSegment.audioTracks[1].md5HashValue != "") {
                if (musicAudioRef.current.volume != currentMovieSegment.audioTracks[1].volume * musicAudioVolumeMultiplier) {
                    musicAudioRef.current.volume = currentMovieSegment.audioTracks[1].volume * musicAudioVolumeMultiplier
                }
                if (musicAudioRef.current.src != currentMovieSegment.audioTracks[1].src) {
                    musicAudioRef.current.src = currentMovieSegment.audioTracks[1].src;
                    musicAudioRef.current.pause()
                    musicAudioRef.current.load();
                    musicAudioRef.current.volume = currentMovieSegment.audioTracks[1].volume * musicAudioVolumeMultiplier
                    musicAudioRef.current.oncanplay = () => {
                        musicAudioRef.current?.play();
                    };
                }
            }
        }

        // console.log(video.readyState)

        if (useTranslatedAudio) {
            if (speedLog) {
                const relevantSpeedLog = speedLog.find(
                    (log) => video.currentTime + 0.05 >= log.start && video.currentTime < log.end
                );

                if (relevantSpeedLog && audioRef.current) {
                    const originalDuration = relevantSpeedLog.original_duration;
                    const adjustedDuration = relevantSpeedLog.audio_original_duration;
                    let playbackRate = (originalDuration / adjustedDuration);
                    if (audioRef.current.src != relevantSpeedLog.fileBase64) {
                        if (audioRef.current) {
                            audioRef.current.pause()
                            audioRef.current.src = relevantSpeedLog.fileBase64;
                            audioRef.current.load();
                            audioRef.current.oncanplay = () => {
                                audioRef.current?.play();
                            };
                            // // console.log("updated");
                        }

                    }
                    if (relevantSpeedLog.original_duration == relevantSpeedLog.audio_original_duration) {
                        playbackRate = 1
                    }
                    // playbackRate = Math.min(playbackRate, 1)

                    if (video.playbackRate != playbackRate) {
                        video.playbackRate = playbackRate;
                        // // // console.log(audioRef.current, audioRef.current.paused, audioRef.current.currentTime, audioRef.current.src)
                        if (audioRef.current.paused) {
                            audioRef.current.play()
                        }


                    }
                }
            }
        } else {
            if (video.playbackRate != 1) {
                video.playbackRate = 1
            }
        }

        // // console.log(canvasRef.current)
        // console.log(video.readyState)

        gl.clearColor(0, 0, 0, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);

        // Draw background first, if available
        if (bgTxture && useBackground && BGImageCache) {
            gl.uniform1i(roundLocation, 0);
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, bgTxture);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, BGImageCache);
            gl.uniform2fv(scaleLocation, [1, 1]); // Full screen
            gl.uniform2fv(translationLocation, [0, 0]); // No translation
            gl.drawArrays(gl.TRIANGLES, 0, 6);
        }
        // // // console.log(video.readyState)

        if (video.readyState >= 2) {
            gl.bindTexture(gl.TEXTURE_2D, texture);
            gl.texImage2D(
                gl.TEXTURE_2D,
                0,
                gl.RGB,
                gl.RGB,
                gl.UNSIGNED_BYTE,
                video
            );
            // Compute aspect ratios
            // const canvas = canvasRef.current;
            if (canvas && useBackground) {
                const canvasAspect = canvas.width / canvas.height;
                const videoAspect = video.videoWidth / video.videoHeight;

                // Initialize scale factors to 1
                let scaleX = 1.0, scaleY = 1.0;

                // Adjust scale factors so the video is not stretched.
                // For example, if the video is wider than the canvas, we scale down Y.
                if (videoAspect > canvasAspect) {
                    scaleY = canvasAspect / videoAspect;
                } else {
                    scaleX = videoAspect / canvasAspect;
                }

                // If you still want to apply an overall scale (from your props), multiply here.
                // (Assuming the "scale" prop is your intended multiplier)
                const finalScale: [number, number] = [scale * scaleX, scale * scaleY];

                // Pass the vec2 to the shader

                gl.uniform2fv(scaleLocation, finalScale);
                gl.uniform1i(roundLocation, 1);
                gl.uniform1f(borderRadiusLocation, 0.015);
                gl.uniform2fv(translationLocation, [0, 0]); // No translation
                gl.drawArrays(gl.TRIANGLES, 0, 6);
            }          // Scale video to half size (centered)
            else {
                gl.uniform1i(roundLocation, 0);
                gl.uniform2fv(scaleLocation, [1, 1]);
                gl.uniform2fv(translationLocation, [0, 0]); // No translation
                gl.drawArrays(gl.TRIANGLES, 0, 6);
                // gl.uniform1f(borderRadiusLocation, 0);
            }
            // Enable rounded mask for video
            // Adjust border radius (0.1 is an example)

        } else {
            return
            // // // console.log("Not ready")
            // video.load();
            // video.onloadeddata = () => {
            //     video.play()
            //     // video.currentTime = currentTime
            //     requestAnimationFrame(() => renderLoop(true, cnt, gl, video, texture, program, bgTxture, cursorTexture, faceVideo, faceTexture, canvas, preview, index, first_run, subTex))
            //     if (useTranslatedAudio && audioRef.current) {
            //         audioRef.current.pause()
            //     }

            // }

        }


        const relevantCursorData = cursorEvenData?.find(event =>
            event.timestamp >= video.currentTime
        );

        if (showAnnotation) {
            if (guideBoxTextureRef.current && relevantCursorData && relevantCursorData.rectanglePosition) {

                // // console.log(relevantCursorData.rectanglePosition)

                // // console.log(canvas.width, canvas.height)
                // Draw a box with only red borders at the center of the canvas
                const boxCanvas = document.createElement('canvas');
                boxCanvas.width = relevantCursorData.rectanglePosition.width * canvas.width * scale;
                boxCanvas.height = relevantCursorData.rectanglePosition.height * canvas.height * scale;



                // // console.log(boxCanvas.width, boxCanvas.height)
                const boxCtx = boxCanvas.getContext('2d');
                if (!boxCtx) return;

                // Clear canvas and draw only red borders
                boxCtx.clearRect(0, 0, boxCanvas.width, boxCanvas.height);
                boxCtx.strokeStyle = 'red';
                boxCtx.lineWidth = 10;
                boxCtx.strokeRect(0, 0, boxCanvas.width, boxCanvas.height);



                // Upload to WebGL texture
                gl.activeTexture(gl.TEXTURE0);
                gl.bindTexture(gl.TEXTURE_2D, guideBoxTextureRef.current);
                gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, boxCanvas);

                // Convert from normalized coordinates (0-1) to WebGL coordinates (-1 to 1)
                let boxScaleX = relevantCursorData.rectanglePosition.width
                let boxScaleY = relevantCursorData.rectanglePosition.height
                let translationX = ((relevantCursorData.rectanglePosition.x + (boxScaleX / 2)) * 2) - 1;
                let translationY = 1 - ((relevantCursorData.rectanglePosition.y + (boxScaleY / 2)) * 2); // Y is inverted in WebGL

                if (useBackground) {
                    boxScaleX = boxScaleX * scale
                    boxScaleY = boxScaleY * scale
                    translationX = translationX * scale
                    translationY = translationY * scale
                }

                // Set scale and position for center of canvas
                gl.uniform2fv(scaleLocation, [boxScaleX, boxScaleY]); // Adjust size as needed
                gl.uniform2fv(translationLocation, [translationX, translationY]); // Center position
                gl.drawArrays(gl.TRIANGLES, 0, 6);
            }
        }

        // MARK: Cursor Logic
        if (showCursor && cursorEvenData && cursorImageCache) {
            const dataPoint = cursorEvenData.find(
                (point) => Math.abs(point.timestamp - video.currentTime) < 0.05
            );
            const dataPointIndex = cursorEvenData.findIndex(
                (point) => Math.abs(point.timestamp - video.currentTime) < 0.05
            );
            const nextDataPoint = cursorEvenData.find(point => point.timestamp > video.currentTime);


            // // // console.log(cursorImageCacheDict)
            let currentCursor = cursorImageCache

            const recentEntries = cursorEvenData.slice(
                Math.min(cursorEvenData.length, dataPointIndex + 40),
                dataPointIndex + 1
            );

            const hasRecentBeam = recentEntries.some(entry =>
                entry.cursorType.toLowerCase().includes("beam")
            );

            const hasRecentHand = recentEntries.some(entry =>
                entry.cursorType.toLowerCase().includes("hand") || entry.cursorType.toLowerCase().includes("button")
            );

            // Check if the current cursor type includes "beam"
            if (dataPoint?.cursorType.toLowerCase().includes("beam") || hasRecentBeam) {
                if (cursorImageCacheDict["textcursor"]) {
                    currentCursor = cursorImageCacheDict["textcursor"];
                }
            } else if (dataPoint?.cursorType.toLowerCase().includes("hand") || dataPoint?.cursorType.toLowerCase().includes("button") || hasRecentHand) {
                if (cursorImageCacheDict["handpointing"]) {
                    currentCursor = cursorImageCacheDict["handpointing"];
                }
            }
            // const canvas = canvasRef.current;
            gl.bindTexture(gl.TEXTURE_2D, cursorTexture);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, currentCursor);
            gl.uniform1i(roundLocation, 0);
            gl.activeTexture(gl.TEXTURE0);

            const canvasAspect = canvas.width / canvas.height;
            const videoAspect = currentCursor?.width / currentCursor?.height;
            const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
            let cursorScale = 0.05
            if (cursorEvenData[dataPointIndex]?.clickType == "leftDown") {
                const duration = cursorEvenData[dataPointIndex + 1].timestamp - cursorEvenData[dataPointIndex].timestamp
                const progress = (video.currentTime - cursorEvenData[dataPointIndex].timestamp) / (duration);
                cursorScale = Math.min(Math.abs(0.05 + (0.075 - 0.05) * easeOutCubic(progress)), 0.075);
                // cursorScale = 0.05 + 0.015 * ((video.currentTime - cursorEvenData[dataPointIndex].timestamp) / duration) 
            }
            // if (cursorEvenData[dataPointIndex]?.clickType == "leftUp") {
            //     const duration = cursorEvenData[dataPointIndex + 1].timestamp - cursorEvenData[dataPointIndex].timestamp
            //     const progress = (video.currentTime - cursorEvenData[dataPointIndex].timestamp) / (duration);
            //     cursorScale = 0.065 - (0.065 - 0.05) * easeOutCubic(progress);

            //     // cursorScale = 0.1 - 0.015* ((video.currentTime - cursorEvenData[dataPointIndex].timestamp)/(cursorEvenData[dataPointIndex+1].timestamp - cursorEvenData[dataPointIndex].timestamp )) 
            // }


            let scaleX = 1.0, scaleY = 1.0;
            if (videoAspect > canvasAspect) {
                scaleY = canvasAspect / videoAspect;
            } else {
                scaleX = videoAspect / canvasAspect;
            }

            const finalScale: [number, number] = [cursorScale * scaleX, cursorScale * scaleY];

            gl.uniform2fv(scaleLocation, finalScale);
            let cursorTranslation = [0, 0]
            if (dataPoint)
                cursorTranslation = dataPoint.position
            else if (nextDataPoint) {
                const frameRate = 30;
                const frameDuration = 1 / frameRate;

                const timeDelta = nextDataPoint.timestamp - video.currentTime;
                const interpolationFactor = Math.min(timeDelta / frameDuration, 1);

                const [nextX, nextY] = nextDataPoint.position;
                const interpolatedX = nextX * interpolationFactor + 0.5 * (1 - interpolationFactor);
                const interpolatedY = nextY * interpolationFactor + 0.5 * (1 - interpolationFactor);
                cursorTranslation = [interpolatedX, interpolatedY]
            }
            else {
                cursorTranslation = [0, 0];
            } // No translation
            const cursowWidthValue = currentCursor.width / video.videoWidth
            const cursorHeightValue = currentCursor.height / video.videoHeight
            cursorTranslation = [cursorTranslation[0] + cursowWidthValue * finalScale[0], cursorTranslation[1] - cursorHeightValue * finalScale[1]]
            cursorTranslation = [cursorTranslation[0], cursorTranslation[1]]
            if (useBackground) {
                const canvasAspect = canvas.width / canvas.height;
                const videoAspect = video.videoWidth / video.videoHeight;

                // Calculate scale factors so the video isn’t stretched
                let scaleX = 1.0, scaleY = 1.0;
                if (videoAspect > canvasAspect) {
                    scaleY = canvasAspect / videoAspect;
                } else {
                    scaleX = videoAspect / canvasAspect;
                }

                // Scale the cursor translation and compute the correct offsets
                const offsetX = (1 - scale * scaleX) / 2;
                const offsetY = (1 - scale * scaleY) / 2;
                cursorTranslation = cursorTranslation.map(coord => coord * scale);
                cursorTranslation = [
                    offsetX + cursorTranslation[0],
                    offsetY + cursorTranslation[1]
                ];
            }

            gl.uniform2fv(translationLocation, cursorTranslation.map(coord => coord * 2 - 1))
            gl.drawArrays(gl.TRIANGLES, 0, 6);
        }




        let zoomScale = 1
        const relevantDirectorSegmentFiltered = zoomDirectorSegments ? zoomDirectorSegments
            .filter(segment => segment.dirStartTime <= video.currentTime) : []; // Filter applicable segments

        if (zoomDirectorSegments && relevantDirectorSegmentFiltered.length > 0 && applyZoomDirector) {
            // const relevantDirectorSegment = relevantDirectorSegmentFiltered.reduce((latest, segment) =>
            //     segment.dirStartTime > latest.dirEndTime ? segment : latest
            // ); // Initialize with `null` to handle an empty array gracefully
            const relevantDirectorSegment = relevantDirectorSegmentFiltered[relevantDirectorSegmentFiltered.length - 1];

            const dirStartTime = relevantDirectorSegment.dirStartTime; // Zoom starts at 5 seconds
            const dirEndTime = relevantDirectorSegment.dirEndTime; // Zoom ecnds at 10 seconds
            const targetZoomLevel = relevantDirectorSegment.targetZoomLevel; // 2x zoom
            const previousSegment = zoomDirectorSegments.indexOf(relevantDirectorSegment) === 0
                ? null
                : zoomDirectorSegments[zoomDirectorSegments.indexOf(relevantDirectorSegment) - 1];
            const currentZoomLevel = previousSegment ? previousSegment.targetZoomLevel : 1;

            const initialFocalPoint = relevantDirectorSegment.initialFocalPoint; // Center of the video
            const newFocalPoint = relevantDirectorSegment.newFocalPoint; // New focal point after 10th second


            // Calculate current zoom level
            const zcurrentTime = video.currentTime;
            zoomScale = currentZoomLevel; // Default zoom is 1x (no zoom)
            // Smoothly transition the focal point after the focalPointChangeTime
            let focalPointX = initialFocalPoint.x;
            let focalPointY = initialFocalPoint.y;
            // // // console.log(relevantDirectorSegment.motionDescription)

            let transLoc = [0, 0]
            let scaleVal = [1, 1]

            if (relevantDirectorSegment.motionDescription === "zoomIn") {
                const elapsed = zcurrentTime - dirStartTime;
                const duration = 0.75; // Duration in seconds
                const progress = elapsed / duration;

                // Ease-out cubic (fast start, slow end)
                const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
                zoomScale = Math.min(1 + (targetZoomLevel - 1) * easeOutCubic(progress), targetZoomLevel);

                // Convert focal point from canvas (0,0 top-left) to NDC (–1 to 1, with Y up)
                const ndcX = focalPointX * 2 - 1;
                const ndcY = 1 - focalPointY * 2; // flip Y

                // Use this formula if your vertex shader does: gl_Position = aPosition * uScale + uTranslation;
                const translationX = ndcX * (1 - zoomScale);
                const translationY = ndcY * (1 - zoomScale);

                // Update texture and uniforms
                gl.bindTexture(gl.TEXTURE_2D, texture);
                gl.texImage2D(
                    gl.TEXTURE_2D,
                    0,
                    gl.RGB,
                    gl.RGB,
                    gl.UNSIGNED_BYTE,
                    canvas
                );

                scaleVal = [zoomScale, zoomScale]
                // gl.uniform2fv(scaleLocation, [zoomScale, zoomScale]);
                // // // console.log([translationX, translationY])
                // // // console.log([focalPointX, focalPointY])
                transLoc = [translationX, translationY]
                // gl.uniform2fv(translationLocation, [translationX, translationY]);

                // gl.clearColor(0, 0, 0, 1);
                // gl.clear(gl.COLOR_BUFFER_BIT);
                // gl.drawArrays(gl.TRIANGLES, 0, 6);
            }


            else if (relevantDirectorSegment.motionDescription == "zoomOut") {

                const elapsed = zcurrentTime - dirStartTime;
                const duration = 0.75; // Duration for the zoom-out effect (e.g., 3 seconds)
                const progress = Math.min(elapsed / duration, 1);

                // Ease-out cubic: faster start and slower end.
                const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

                // Interpolate scale from targetZoomLevel back down to 1.
                // When progress is 0, zoomScale is targetZoomLevel; when progress is 1, zoomScale is 1.

                zoomScale = Math.max(
                    currentZoomLevel - (currentZoomLevel - 1) * easeOutCubic(progress),
                    1
                );

                // Convert focal point from [0, 1] to Normalized Device Coordinates (NDC).
                // For example: if focalPointX = 0.3 then ndcX = 0.3 * 2 - 1 = -0.4.
                const ndcX = focalPointX * 2 - 1;
                const ndcY = (1 - focalPointY) * 2 - 1;

                // Calculate translation to keep the focal point fixed.
                // This works for both zoom-in and zoom-out.
                const final_X = ndcX * (1 - zoomScale);
                const final_Y = ndcY * (1 - zoomScale);

                // Update the texture with the current canvas frame.
                gl.bindTexture(gl.TEXTURE_2D, texture);
                gl.texImage2D(
                    gl.TEXTURE_2D,
                    0,
                    gl.RGB,
                    gl.RGB,
                    gl.UNSIGNED_BYTE,
                    canvas
                );

                // Set uniforms for scale and translation.
                scaleVal = [zoomScale, zoomScale]
                transLoc = [final_X, final_Y]
                // gl.uniform2fv(scaleLocation, [zoomScale, zoomScale]);
                // gl.uniform2fv(translationLocation, [final_X, final_Y]);

                // Clear the canvas to avoid artifacts from previous frames.
                // gl.clearColor(0, 0, 0, 1);
                // gl.clear(gl.COLOR_BUFFER_BIT);

                // Draw the final zoomed-out frame.
                // gl.drawArrays(gl.TRIANGLES, 0, 6);
            }

            else if (relevantDirectorSegment.motionDescription == "move") {
                const elapsed = zcurrentTime - dirStartTime;
                const duration = 0.75; // Duration for the pan movement (in seconds)
                const progress = Math.min(elapsed / duration, 1);

                // Ease-out cubic for smooth panning.
                const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
                const easedProgress = easeOutCubic(progress);

                // Interpolate between the current focal point and the new focal point.
                // Both are in [0, 1] coordinate space.
                const interpX = focalPointX + (newFocalPoint.x - focalPointX) * easedProgress;
                const interpY = (1 - focalPointY) + ((1 - newFocalPoint.y) - (1 - focalPointY)) * easedProgress;

                // Convert the interpolated focal point to Normalized Device Coordinates (NDC) in [-1, 1].
                const ndcX = interpX * 2 - 1;
                const ndcY = interpY * 2 - 1;

                // With a given zoomScale, compute the translation to keep the focal point fixed.
                // The formula: translation = focalPoint_in_NDC * (1 - zoomScale)
                const translationX = ndcX * (1 - zoomScale);
                const translationY = ndcY * (1 - zoomScale);

                // Update the texture with the current frame.
                gl.bindTexture(gl.TEXTURE_2D, texture);
                gl.texImage2D(
                    gl.TEXTURE_2D,
                    0,
                    gl.RGB,
                    gl.RGB,
                    gl.UNSIGNED_BYTE,
                    canvas
                );

                scaleVal = [zoomScale, zoomScale]
                transLoc = [translationX, translationY]

                // Pass in the zoom scale (remains fixed during the pan).
                // gl.uniform2fv(scaleLocation, [zoomScale, zoomScale]);

                // Pass in the new translation so that the interpolated focal point remains fixed.
                // gl.uniform2fv(translationLocation, [translationX, translationY]);

                // Clear the canvas to remove any remnants from previous frames.
                // gl.clearColor(0, 0, 0, 1);
                // gl.clear(gl.COLOR_BUFFER_BIT);

                // Draw the scene.
                // gl.drawArrays(gl.TRIANGLES, 0, 6);

                // Optionally update the current focal point once the pan is complete.
                if (progress === 1) {
                    focalPointX = newFocalPoint.x;
                    focalPointY = (1 - newFocalPoint.y);
                }
            }




            gl.uniform2fv(scaleLocation, scaleVal);
            gl.uniform2fv(translationLocation, transLoc);
            gl.clearColor(0, 0, 0, 1);
            gl.clear(gl.COLOR_BUFFER_BIT);
            gl.drawArrays(gl.TRIANGLES, 0, 6);

        }
        else
            gl.drawArrays(gl.TRIANGLES, 0, 6);

        // MARK: Face Logic
        if (showFace && faceVideoFile && faceVideo && !useTranslatedAudio) {
            // Use segment-relative video time for sync
            const videoDelta = Math.abs(video.duration - faceVideo.duration);
            let targetFaceTime = video.currentTime;
            
            // Apply offset if enabled
            if (useFaceVideoOffset) {
                if (video.duration - faceVideo.duration > 0) {
                    targetFaceTime = video.currentTime - videoDelta;
                } else {
                    targetFaceTime = video.currentTime + videoDelta;
                }
            }
            
            if (faceVideo.paused) {
                faceVideo.currentTime = targetFaceTime;
                faceVideo.play();
            }

            // Sync check with reasonable tolerance
            if (Math.abs(faceVideo.currentTime - targetFaceTime) > videoDelta + 0.15) {
                faceVideo.currentTime = targetFaceTime;
            }


            // Only update texture if video frame has changed
            frameCountRef.current++;
            const shouldUpdateTexture = frameCountRef.current % 2 === 0 && faceVideo.currentTime !== faceVideoLastTimeRef.current;
            
            if (shouldUpdateTexture) {
                faceVideoLastTimeRef.current = faceVideo.currentTime;
                gl.bindTexture(gl.TEXTURE_2D, faceTexture);
                gl.texImage2D(
                    gl.TEXTURE_2D,
                    0,
                    gl.RGB, // Use RGB instead of RGBA for lighter processing
                    gl.RGB,
                    gl.UNSIGNED_BYTE,
                    faceVideo
                );
            } else {
                gl.bindTexture(gl.TEXTURE_2D, faceTexture);
            }
            // Compute aspect ratios
            const faceVideoAspectRatio = faceVideo.videoWidth / faceVideo.videoHeight;
            const canvasAspectRatio = canvas.width / canvas.height;
            let scaleX = 0.15, scaleY = 0.15;

            scaleY *= canvasAspectRatio / faceVideoAspectRatio;

            scaleX = Math.min(scaleX, 0.15 / zoomScale);
            scaleY = Math.min(scaleY, 0.15 / zoomScale * (canvasAspectRatio / faceVideoAspectRatio));
            gl.uniform2fv(scaleLocation, [scaleX, scaleY]);
            gl.uniform1f(borderRadiusLocation, 0.25);
            gl.uniform1i(roundLocation, 1);             // Enable rounded mask for video
            // Adjust border radius (0.1 is an example)
            gl.uniform2fv(translationLocation, [-0.9 + scaleX, -0.9 + scaleY]); // No translation
            gl.drawArrays(gl.TRIANGLES, 0, 6);
        }
        if (isSubtitlePreview) {
            // Use video.currentTime for subtitle timing (works correctly with splits/deletions)
            // This matches how cursor events work and ensures subtitles sync with actual video position
            const currentSubtitle = transcriptSubtitles.find(
                (subtitle) =>
                    video.currentTime + 0.1 >= subtitle.start && video.currentTime + 0.1 <= subtitle.end
            );

            const currentWord = transcriptWords.find(
                (word) =>
                    video.currentTime + 0.1 >= word.start && video.currentTime + 0.1 <= word.end
            );

            if (currentSubtitle && currentSubtitle.text != "") {
                // Default subtitle config with fallbacks
                const defaultConfig = {
                    size: 1,
                    wordsPerLine: 7,
                    color: "#FFFFFF",
                    backgroundColor: "#000000",
                    backgroundOpacity: 0.7,
                    outlineColor: "#000000",
                    outlineWidth: 2,
                    fontFamily: "Arial",
                    fontWeight: "bold",
                    alignment: "center"
                };
                
                const config = subtitleConfig || defaultConfig;
                
                // Calculate optimal line length based on a fixed number of words per line
                const maxWordsPerLine = config.wordsPerLine;

                const words = currentSubtitle.text.split(' ');
                const lines = [];
                let currentLine: string[] = [];

                words.forEach(word => {
                    currentLine.push(word);
                    if (currentLine.length >= maxWordsPerLine) {
                        lines.push(currentLine.join(' '));
                        currentLine = [];
                    }
                });

                if (currentLine.length > 0) {
                    lines.push(currentLine.join(' '));
                }

                const textCanvas = document.createElement('canvas');

                // Use a constant font size for subtitles
                const fontSize = 40;

                // Set text canvas dimensions proportional to main canvas
                const textWidthMultiplier = canvas.width / canvas.height > 1 ? 0.8 : 0.9;
                textCanvas.width = canvas.width * textWidthMultiplier;
                textCanvas.height = Math.min(canvas.height * 0.3, fontSize * 1.5 * lines.length);

                const textCtx = textCanvas.getContext('2d');
                if (!textCtx) return;

                textCtx.clearRect(0, 0, textCanvas.width, textCanvas.height);
                
                // Apply user-defined styles from config
                const bgColor = config.backgroundColor;
                const textColor = config.color;
                const bgOpacity = config.backgroundOpacity;
                const outlineColor = config.outlineColor;
                const outlineWidth = config.outlineWidth;
                const fontFamily = config.fontFamily;
                const fontWeight = config.fontWeight;
                const alignment = config.alignment;
                
                // Apply background color and opacity
                const bgRgb = parseInt(bgColor.slice(1), 16);
                const bgR = (bgRgb >> 16) & 255;
                const bgG = (bgRgb >> 8) & 255;
                const bgB = bgRgb & 255;
                textCtx.fillStyle = `rgba(${bgR}, ${bgG}, ${bgB}, ${bgOpacity})`;
                textCtx.fillRect(0, 0, textCanvas.width, textCanvas.height);
                
                // Apply text color
                textCtx.fillStyle = textColor;
                
                // Apply font family and weight
                textCtx.font = `${fontWeight} ${fontSize}px ${fontFamily}, sans-serif`;
                
                // Apply text alignment
                textCtx.textAlign = alignment as CanvasTextAlign;
                textCtx.textBaseline = 'middle';

                // Apply outline color and width
                textCtx.lineWidth = outlineWidth;
                textCtx.strokeStyle = outlineColor;

                // Calculate x position based on alignment
                let xPosition: number;
                if (alignment === 'left') {
                    xPosition = 20;
                } else if (alignment === 'right') {
                    xPosition = textCanvas.width - 20;
                } else {
                    xPosition = textCanvas.width / 2;
                }

                // Draw each line separately with proper alignment
                lines.forEach((line, index) => {
                    const yPosition = (textCanvas.height / (lines.length + 1)) * (index + 1);
                    
                    if (outlineWidth > 0) {
                        textCtx.strokeText(line, xPosition, yPosition);
                    }
                    textCtx.fillText(line, xPosition, yPosition);
                });

                gl.uniform1i(roundLocation, 0);
                gl.activeTexture(gl.TEXTURE0);
                gl.bindTexture(gl.TEXTURE_2D, subTex);
                gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, textCanvas);

                // Adjust scale for subtitle size based on aspect ratio
                const textAspectRatio = textCanvas.width / textCanvas.height;
                const canvasAspectRatio = canvas.width / canvas.height;

                // Base scale that adapts to canvas aspect ratio
                let subtitleScaleX = canvasAspectRatio > 1 ? 0.6 : 0.8;
                let subtitleScaleY = canvasAspectRatio > 1 ? 0.2 : 0.3;

                // Adjust scale to maintain text aspect ratio
                if (textAspectRatio > canvasAspectRatio) {
                    subtitleScaleY = subtitleScaleX * (canvasAspectRatio / textAspectRatio);
                } else {
                    subtitleScaleX = subtitleScaleY * (textAspectRatio / canvasAspectRatio);
                }

                const subtitleScale = [
                    subtitleScaleX * config.size,
                    subtitleScaleY * config.size
                ];

                // Position subtitles at bottom with appropriate margin based on aspect ratio
                const yPosition = canvasAspectRatio > 1 ? -0.85 : -0.75;
                const subtitleTranslation = [0, yPosition];

                gl.uniform2fv(scaleLocation, subtitleScale);
                gl.uniform2fv(translationLocation, subtitleTranslation);
                gl.drawArrays(gl.TRIANGLES, 0, 6);
            }
        }

        if (!isProjectPaid && canvas && watermarkTextureRef.current) {
            const baseWidth = canvas.width;
            const baseHeight = canvas.height;
            const watermarkCanvas = watermarkCanvasRef.current ?? document.createElement("canvas");
            watermarkCanvasRef.current = watermarkCanvas;

            const text = "directstudio.io";
            const targetHeight = Math.max(24, Math.round(baseWidth * 0.06));
            const fontSize = Math.max(14, Math.round(targetHeight * 0.5));
            const horizontalPadding = Math.max(8, Math.round(targetHeight * 0.35));
            const verticalPadding = Math.max(6, Math.round(targetHeight * 0.25));

            const preMeasureContext = watermarkCanvas.getContext("2d");
            const measuredWidth = preMeasureContext
                ? (() => {
                    preMeasureContext.font = `${fontSize}px 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`;
                    const metrics = preMeasureContext.measureText(text).width;
                    return metrics || fontSize * text.length * 0.6;
                })()
                : fontSize * text.length * 0.6;
            const targetWidth = Math.max(
                Math.round(measuredWidth) + horizontalPadding * 2,
                Math.round(baseWidth * 0.18),
                targetHeight * 3
            );

            const needsRedraw =
                !watermarkCacheRef.current ||
                watermarkCacheRef.current.width !== targetWidth ||
                watermarkCacheRef.current.height !== targetHeight ||
                watermarkCacheRef.current.fontSize !== fontSize;

            if (needsRedraw) {
                watermarkCanvas.width = targetWidth;
                watermarkCanvas.height = targetHeight;
                const ctx = watermarkCanvas.getContext("2d");
                if (ctx) {
                    ctx.clearRect(0, 0, targetWidth, targetHeight);
                    ctx.fillStyle = "rgba(15, 15, 15, 0.85)";
                    ctx.fillRect(0, 0, targetWidth, targetHeight);

                    ctx.font = `${fontSize}px 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`;
                    ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
                    ctx.textAlign = "center";
                    ctx.textBaseline = "middle";
                    ctx.fillText(text, targetWidth / 2, targetHeight / 2);

                    watermarkCacheRef.current = { width: targetWidth, height: targetHeight, fontSize };
                }
            }

            const widthFraction = targetWidth / baseWidth;
            const heightFraction = targetHeight / baseHeight;
            const marginXPx = baseWidth * 0.018 + horizontalPadding / 2;
            const marginYPx = baseWidth * 0.018 + verticalPadding / 2;
            const marginX = marginXPx / baseWidth;
            const marginY = marginYPx / baseHeight;
            const translationX = 1 - marginX - widthFraction;
            const translationY = -1 + marginY + heightFraction;

            gl.uniform1i(roundLocation, 0);
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, watermarkTextureRef.current);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, watermarkCanvas);
            gl.uniform2fv(scaleLocation, [widthFraction, heightFraction]);
            gl.uniform2fv(translationLocation, [translationX, translationY]);
            gl.drawArrays(gl.TRIANGLES, 0, 6);
        }

        if (previewCanvasRef.current && preview) {
            const ctx = previewCanvasRef.current.getContext("2d", { willReadFrequently: true });
            if (ctx) {
                ctx.clearRect(0, 0, previewCanvasRef.current.width, previewCanvasRef.current.height);
                ctx.drawImage(canvas, 0, 0, previewCanvasRef.current.width, previewCanvasRef.current.height);
            }
        }



        if (preview && movieSegments && !isSeekingRef.current) {
            if (movieSegments.length == 1) {
                // Update currentTime continuously for smooth marker movement
                setCurrentTimeHandler(video.currentTime)
            }
            else {
                setCurrentTimeHandler(movieSegments[currentSegmentIndexRef.current].startTimeline + video.currentTime - movieSegments[currentSegmentIndexRef.current].videoStart)

            }
            currentTimeReferrence.current = movieSegments[currentSegmentIndexRef.current].startTimeline + video.currentTime - movieSegments[currentSegmentIndexRef.current].videoStart
            // // console.log(cnt, loop)
            if (!video.paused && loop) {
                if (movieSegments && movieSegments.length > 1) {
                    // console.log(1753, video.paused, video.readyState, currentTimeReferrence.current, movieSegments[currentSegmentIndexRef.current].endTimeline)
                    if (currentTimeReferrence.current >= movieSegments[currentSegmentIndexRef.current].endTimeline - 0.4) {
                        // console.log(1753, video.paused, video.readyState)
                        const nextIndex = (currentSegmentIndexRef.current + 1) % movieSegments.length;
                        // console.log(1753, video.paused, video.readyState)

                        switchToSegment(nextIndex, video, [], cnt);
                        return; // Prevent overlapping renders
                    } else {
                        // console.log(videoRef.current?.readyState)
                        // console.log(1957, video.paused, video.readyState)
                        if (renderRequestId.current == cnt) {
                            // console.log(videoRef.current?.readyState)
                            requestAnimationFrame(() => renderLoop(true, cnt));
                        }
                        else {
                            return
                        }
                    }

                }
                else {
                    requestAnimationFrame(() => renderLoop(true, cnt));
                }
            }
        } else {
            if (movieSegments && movieSegments.length > 0 && !isSeekingRef.current) {
                // // console.log(1807, movieSegments[currentSegmentIndexRef.current].startTimeline, video.currentTime)
                currentTimeReferrence.current = movieSegments[currentSegmentIndexRef.current].startTimeline + video.currentTime - movieSegments[currentSegmentIndexRef.current].videoStart
            }

            // // console.log(currentTimeReferrence.current)
            if (!video.paused && (loop || first_run)) {
                // // // console.log(907)

                const renderArgs = [
                    true,
                    cnt,
                    gl,
                    video,
                    texture,
                    program,
                    bgTxture,
                    cursorTexture,
                    faceVideo,
                    faceTexture,
                    canvas,
                    false,
                    index,
                    false,
                    subTex]
                if (movieSegments) {
                    // // console.log(currentTimeReferrence.current, movieSegments[currentSegmentIndexRef.current].endTimeline - 0.4)
                    if (currentTimeReferrence.current >= movieSegments[currentSegmentIndexRef.current].endTimeline - 0.4) {
                        const nextIndex = (currentSegmentIndexRef.current + 1) % movieSegments.length;
                        // // console.log(1781, nextIndex, currentSegmentIndexRef.current)
                        if (nextIndex > currentSegmentIndexRef.current) {
                            switchToSegment(nextIndex, video, renderArgs, cnt);
                            // // console.log("1877")
                            return; // Prevent overlapping renders
                        }
                        else {
                            // // console.log("1880")
                            return; // Prevent overlapping renders
                        }
                    } else {
                        // // console.log(1801, video.paused, video.readyState, currentSegmentIndexRef.current , currentTimeReferrence.current)
                        requestAnimationFrame(() => renderLoop(
                            true,
                            cnt,
                            gl,
                            video,
                            texture,
                            program,
                            bgTxture,
                            cursorTexture,
                            faceVideo,
                            faceTexture,
                            canvas,
                            false,
                            index,
                            false,
                            subTex
                        ));


                    }

                }
            }
        }
    };
    const renderOnce = async () => {
        if (videoRef.current) {
            // Always call switchToSegment to ensure we're on the right segment
            await switchToSegment(-1, videoRef.current, [], 1844, true);
            
            const originalMuteState = videoRef.current.muted;
            videoRef.current.muted = true;
            
            // Wait for video to be ready if needed
            if (videoRef.current.readyState < 2) {
                await new Promise<void>((resolve) => {
                    const timeout = setTimeout(() => resolve(), 200);
                    videoRef.current!.onloadeddata = () => {
                        clearTimeout(timeout);
                        resolve();
                    };
                });
            }
            
            // Force a render
            renderLoop(false, 1782, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, true); // forceRender=true
            videoRef.current.pause();
            videoRef.current.muted = originalMuteState;
            if (useTranslatedAudio && audioRef.current) {
                audioRef.current.pause();
            }
            if (backgroundAudioRef.current) {
                backgroundAudioRef.current.pause();
            }
            if (musicAudioRef.current) {
                musicAudioRef.current.pause();
            }

            // Return the canvas element
            if (canvasRef.current) {
                try {
                    // Get the canvas element
                    const canvas = canvasRef.current;

                    // Log or return the canvas element
                    // // // console.log("Canvas element:", canvas);
                    return canvas;
                } catch (error) {
                    // console.error("Error accessing canvas:", error);
                }
            } else {
                // console.warn("Canvas reference is not available");
            }
        }
        return null;
    }

    const [currentSegmentIndex, setCurrentSegmentIndex] = useState(0);
    const currentSegmentIndexRef = useRef(0);
    const renderRequestId = useRef<number | null>(null);
    const isSeekingRef = useRef<boolean>(false);
    const seekLockTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        currentSegmentIndexRef.current = currentSegmentIndex;
    }, [currentSegmentIndex]);

    const switchToSegment = async (
        index: number,
        videoRefValue = videoRef.current,
        renderArgs: any[] = [],
        cnt = 0,
        renderOnce = false
    ) => {
        // // console.log("In STS:", cnt)
        let residualTime = 0
        if (index == -1) {
            // Find the appropriate segment index based on current time
            if (movieSegments && movieSegments.length > 0) {
                index = movieSegments.findIndex(segment => currentTimeReferrence.current >= segment.startTimeline && currentTimeReferrence.current < segment.endTimeline)
                residualTime = currentTimeReferrence.current - movieSegments[index].startTimeline + movieSegments[index].videoStart
            }

        } else {
            // When index is explicitly provided, calculate residualTime from segment start
            if (movieSegments && movieSegments[index]) {
                residualTime = movieSegments[index].videoStart;
            }
        }


        // // console.log(index, residualTime, currentTime)
        currentSegmentIndexRef.current = index
        if (!videoRefValue || !movieSegments || !movieSegments[index]) return;
        const segment = movieSegments[index];
        // const video = document.createElement("video");

        const video = videoRefValue;
        video.onloadeddata = null;

        const waitForCanPlay = new Promise<void>((resolve) => {
            video.oncanplay = () => {
                // Only play if isPlayingParent is true
                if (isPlayingParent) {
                    video.play();
                }
                // console.log("Render 8")
                // Cancel any existing animation frame before starting a new one

                renderRequestId.current = 1839
                if (renderArgs.length > 0) {
                    requestAnimationFrame(() => renderLoop(
                        ...renderArgs
                    ));
                }
                else {
                    if (!renderOnce) {

                        requestAnimationFrame(() => renderLoop(true, 1839));
                    }
                    else {
                        // Don't render here since renderOnce() will handle it
                        // requestAnimationFrame(() => renderLoop(false, 1941));
                    }
                }
                video.oncanplay = null;
                resolve();
            };
        });


        if (video.src != segment.src) {
            video.pause();
            video.src = segment.src;
            video.currentTime = residualTime;
            // // // console.log(video.src, segment.src)
            video.load();
        } else {
            // For renderOnce, wait for the seek to complete
            if (renderOnce) {
                await new Promise<void>((resolve) => {
                    const handleSeeked = () => {
                        video.removeEventListener('seeked', handleSeeked);
                        resolve();
                    };
                    video.addEventListener('seeked', handleSeeked);
                    video.currentTime = residualTime;
                    // Fallback in case seeked doesn't fire
                    setTimeout(() => {
                        video.removeEventListener('seeked', handleSeeked);
                        resolve();
                    }, 100);
                });
            } else {
                video.currentTime = residualTime;
            }
        }

        if (renderOnce) {
            await waitForCanPlay;
        }

        setCurrentSegmentIndex(index);
    };

    const togglePlayPause = (playVal: boolean = true) => {
        if (!videoRef.current) return;
        if (!isPlayingParent) {
            renderLoop(false, 1807)
            videoRef.current.pause();
            if (audioRef && audioRef.current && useTranslatedAudio) {
                videoRef.current.muted = true
                audioRef.current.pause();
            }


            if (backgroundAudioRef.current) {
                backgroundAudioRef.current.pause();
                backgroundAudioRef.current.src = "";
            }

            if (musicAudioRef.current) {
                musicAudioRef.current.pause();
                musicAudioRef.current.src = "";
            }

            // stopRecording()
        } else {
            // console.log(audioRef.current)
            if (musicAudioRef.current) {
                musicAudioRef.current.muted = false;
            }
            if (backgroundAudioRef.current) {
                backgroundAudioRef.current.muted = false;
            }
            if (audioRef && audioRef.current && useTranslatedAudio) {
                // // console.log("FLAG3")
                videoRef.current.muted = true
                audioRef.current.muted = false;
                if (speedLog) {
                    const relevantSpeedLog = speedLog.find(
                        (log) => videoRef.current!.currentTime >= log.start && videoRef.current!.currentTime < log.end
                    );
                    // // console.log("FLAG4")
                    if (relevantSpeedLog) {
                        const totalAdjustedDuration = speedLog.reduce((sum, log) => {
                            if (log.start < relevantSpeedLog.start) {
                                return sum + (log.end - log.start);
                            }

                            // else if (log.start === relevantSpeedLog.start) {
                            //     const proportionCompleted = (videoRef.current!.currentTime - log.start) / (log.end - log.start);
                            //     return sum + (log.adjusted_duration * proportionCompleted);
                            // }

                            return sum;
                        }, 0);
                        // // console.log("FLAG5")

                        // videoRef.current.currentTime = totalAdjustedDuration;

                        audioRef.current.src = relevantSpeedLog.fileBase64;
                        audioRef.current.currentTime = ((videoRef.current.currentTime - relevantSpeedLog.start) / relevantSpeedLog.original_duration) * relevantSpeedLog.audio_original_duration;



                    }
                }
                else {
                    audioRef.current.currentTime = videoRef.current.currentTime
                }
                audioRef.current.play();
            }
            else {
                videoRef.current.muted = false
            }
            // // console.log("FLAG6")
            // // console.log(videoRef.current.readyState)
            if (videoRef.current.readyState < 2) {
                switchToSegment(-1)
                return
            } else {
                videoRef.current.play()
            }
            // Generate a random number for unique identification or tracking purposes
            // const randomId = Math.floor(Math.random() * 1000000);
            // // // console.log(videoRef.current.src)
            if (Math.abs(videoRef.current.currentTime - currentTime) < 1) {
                // switchToSegment(-1)
                // // console.log(2017)
                renderRequestId.current = 1901
                requestAnimationFrame(() => renderLoop(true, 1901));
            } else {
                // // console.log(2021)
                switchToSegment(-1)
            }

            // switchToSegment(-1)

            // startRecording()
        }
        setIsPlaying(!isPlayingParent);
    };


    return (
        <main id="webglCANVAS" className="">
            <AlertDialog open={showDownloadBox} onOpenChange={setShowDownloadBox} >
                {/* <AlertDialogTrigger>Open</AlertDialogTrigger> */}
                <AlertDialogContent onClick={(e) => e.stopPropagation()}>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            <div className="text-center text-lg font-semibold">{loaderMessage}</div>

                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            {!processingVideo && downloadProcessedUrl ? (
                                <div id="alertBox" className="space-y-4">
                                    <Button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            // console.log(downloadProcessedUrl)
                                            const link = document.createElement('a')
                                            // console.log(link)
                                            link.href = URL.createObjectURL(downloadProcessedUrl);
                                            // console.log(link.href)
                                            link.download = 'processed_video.mp4';
                                            // console.log(link.download)
                                            document.body.appendChild(link);
                                            // console.log(document.body.appendChild(link))
                                            link.click();
                                            // console.log(link.click())
                                            document.body.removeChild(link);
                                        }}
                                        className="w-full inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                    >
                                        <DownloadIcon /> Save ({processedDownloadSize} MB)
                                    </Button>
                                    <Button className="w-full" onClick={(e) => {
                                        e.stopPropagation();
                                        e.currentTarget.disabled = true;
                                        generateAndUploadToAcceleratedLink()
                                    }}>
                                        <LinkIcon /> Get a sharable Link
                                    </Button>
                                    {sharableLink && (
                                        <div>
                                            {(sharableLink && !sharableLinkActive) ? (
                                                <div className="text-sm text-gray-500">
                                                    We are processing the video for fast loading like YouTube ⚡️. Please wait...
                                                </div>
                                            ) :
                                                <div className="text-sm text-green-800 font-semibold" >Success! We are ready to go! 🙌</div>

                                            }
                                            <div className="flex items-center space-x-2 mt-2">
                                                <input
                                                    type="text"
                                                    readOnly
                                                    value={`${window.location.origin}/player/?videoUrl=${sharableLink
                                                        .replaceAll("https://direct-studio-public.s3.amazonaws.com/hls/", "")
                                                        .replaceAll("_video.mp4.m3u8", "")}`}
                                                    className="flex-1 p-2 border rounded"
                                                    style={{ overflowX: "auto" }}
                                                />

                                                <Button
                                                    disabled={!sharableLinkActive}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        
                                                        navigator.clipboard.writeText(`${window.location.origin}/player/?videoUrl=${sharableLink
                                                            .replaceAll("https://direct-studio-public.s3.amazonaws.com/hls/", "")
                                                            .replaceAll("_video.mp4.m3u8", "")}`)

                                                        toast({
                                                            title: "Copied",
                                                            description: "Sharable link copied to clipboard",
                                                        });
                                                    }}
                                                >
                                                    Copy
                                                </Button>

                                            </div>

                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div>
                                    {processingVideo ? (<div>

                                        Please &nbsp;
                                        <b className="text-red-500">don't leave the page</b>
                                        &nbsp; while the video is processing 🙏



                                    </div>) : (
                                        <div>
                                            Nothing here yet, start the download process to see the latest exports or processing here.
                                        </div>
                                    )}


                                </div>
                            )}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        {!processingVideo && (<AlertDialogCancel>Close</AlertDialogCancel>)}
                        {/* <AlertDialogAction>Continue</AlertDialogAction> */}
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
            {/* <Timeline videoRef={videoRef } onTimeChange={setCurrentTimeHandler}  /> */}
            <canvas
                key={`canvas-${customSize ? canvasWidth : canvasWidth}`}
                hidden={!showPreview}
                ref={canvasRef}
                width={(customSize ? canvasWidth : canvasWidth)}
                height={(customSize ? canvasHeight : canvasHeight)}
                onClick={() => {
                    // alert(showPreview)
                    if (!processingVideo) {
                        parentIsPlaying(!isPlayingParent)
                        // Show play/pause indicator in fullscreen
                        if (showPreview) {
                            setShowPlayPauseIndicator(true)
                            setTimeout(() => setShowPlayPauseIndicator(false), 800)
                        }
                    }
                }}
                className="border border-gray-400 mb-4 "
                style={{
                    position: "fixed",  // Positions the canvas relative to the viewport.
                    top: 0,             // Aligns the canvas to the top of the screen.
                    left: 0,            // Aligns the canvas to the left of the screen.
                    width: "100vw",     // Makes the canvas span the full width of the viewport.
                    height: "100vh",    // Makes the canvas span the full height of the viewport.
                    margin: 0,
                    padding: 0,
                    border: "none",     // Optional: Remove the border for a cleaner look.
                    zIndex: 9999       // Optional: Ensure it's on top of other elements.
                }}
            />
            {/* Play/Pause Indicator Overlay for Fullscreen */}
            {showPreview && showPlayPauseIndicator && (
                <div
                    style={{
                        position: "fixed",
                        top: "50%",
                        left: "50%",
                        transform: "translate(-50%, -50%)",
                        zIndex: 10000,
                        backgroundColor: "rgba(0, 0, 0, 0.6)",
                        borderRadius: "50%",
                        width: "120px",
                        height: "120px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        pointerEvents: "none",
                        transition: "opacity 0.3s ease-in-out",
                        opacity: showPlayPauseIndicator ? 1 : 0
                    }}
                >
                    <div style={{
                        color: "white",
                        fontSize: "60px",
                        lineHeight: 1
                    }}>
                        {isPlayingParent ? "⏸" : "▶"}
                    </div>
                </div>
            )}
            {/* <Button onClick={() => setShowPreview(true)} >Full Screen</Button>
            <Button onClick={() => processVideo()} >Download in Parts</Button> */}
            <canvas
                // hidden = {true}
                onClick={() => parentIsPlaying(!isPlayingParent)}
                ref={previewCanvasRef}
                width={(customSize ? canvasWidth : canvasWidth) * canvasWindowScale * canvasMultiplier}
                height={(customSize ? canvasHeight : canvasHeight) * canvasWindowScale * canvasMultiplier}
                className=" border-2 mb-4 rounded-lg"
                style={{
                    // border: "1px solid black",
                    // borderRadius: "6px",
                    width: `${(customSize ? canvasWidth : canvasWidth) * canvasWindowScale * canvasMultiplier}px`,
                    height: `${(customSize ? canvasHeight : canvasHeight) * canvasWindowScale * canvasMultiplier}px`
                }}
            />

        </main>
    );
})

export default WebGLCanvas;
