import React from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import WebGLCanvas from "@/components/WebGLCanvas";
import { 
    MovieSegment, 
    SubtitleInfo, 
    WordInfo, 
    ZoomDirectorSegment, 
    SpeedLog,
    CursorEvent,
    WebGLCanvasHandle,
    SubtitleConfig
} from "@/types/videoSegemnts";

interface VideoPlayerProps {
    // Video state
    videoSrc: string | null;
    videoSrcDev: string | null;
    videoRef: React.RefObject<HTMLVideoElement>;
    videoRefDev: React.RefObject<HTMLVideoElement>;
    setIsPlaying: (value: boolean) => void;
    isPlaying: boolean;
    handleLoadedMetadata: () => void;
    
    // Canvas and display settings
    canvasWidth: number;
    canvasHeight: number;
    canvasWindowScale: number;
    canvasMultiplier: number;
    customSize: boolean;
    
    // WebGL and rendering
    WebGLCanvasRef: React.RefObject<WebGLCanvasHandle>;
    canvasRef2: React.RefObject<HTMLCanvasElement>;
    
    // Video data
    videos: File[];
    movieSegments: MovieSegment[];
    currentTime: number;
    setCurrentTime: (time: number) => void;
    currentTimeReferrence: React.MutableRefObject<number>;
    handlePlayPause: () => void;
    
    // Background and effects
    BGImageCache: string | null;
    scaleDownFactorBG: number;
    useBackground: boolean;
    
    // Cursor and zoom
    cursorEvenData: CursorEvent[];
    zoomDirectorSegments: ZoomDirectorSegment[] | null;
    applyZoomDirector: boolean;
    
    // Face video
    faceFiles: File[];
    showFace: boolean;
    useFaceVideoOffset: boolean;
    
    // Processing states
    setIsProcessing: (value: boolean) => void;
    setLoadingFromServerMessage: (message: string) => void;
    
    // Subtitles and transcription
    isSubtitlePreview: boolean;
    transcriptSubtitles: SubtitleInfo[];
    transcriptWords: WordInfo[];
    subtitleConfig: SubtitleConfig;
    
    // Translation
    translatedAudioUrl: string | null;
    useTranslatedAudio: boolean;
    translationWithSLowDown: boolean;
    
    // Audio settings
    speedLog: SpeedLog[];
    backgroundAudioVolumeMultiplier: number;
    musicAudioVolumeMultiplier: number;
    
    // Other
    showAnnotation: boolean;
    showCursor: boolean;
    loadedLocalSegments: any[];
    replaceHttpSourceWithBlobMovieSegments: () => void;
    isProjectPaid: boolean;
}

export default function VideoPlayer(props: VideoPlayerProps) {
    const {
        videoSrc,
        videoSrcDev,
        videoRef,
        videoRefDev,
        setIsPlaying,
        isPlaying,
        handleLoadedMetadata,
        canvasWidth,
        canvasHeight,
        canvasWindowScale,
        canvasMultiplier,
        customSize,
        WebGLCanvasRef,
        canvasRef2,
        videos,
        movieSegments,
        currentTime,
        setCurrentTime,
        currentTimeReferrence,
        handlePlayPause,
        BGImageCache,
        scaleDownFactorBG,
        useBackground,
        cursorEvenData,
        zoomDirectorSegments,
        applyZoomDirector,
        faceFiles,
        showFace,
        useFaceVideoOffset,
        setIsProcessing,
        setLoadingFromServerMessage,
        isSubtitlePreview,
        transcriptSubtitles,
        transcriptWords,
        subtitleConfig,
        translatedAudioUrl,
        useTranslatedAudio,
        translationWithSLowDown,
        speedLog,
        backgroundAudioVolumeMultiplier,
        musicAudioVolumeMultiplier,
        showAnnotation,
        showCursor,
        loadedLocalSegments,
        replaceHttpSourceWithBlobMovieSegments,
        isProjectPaid
    } = props;
    
    return (
        <div className="flex overflow-y-auto items-center justify-center ">


                                            <div className="flex items-center justify-center">

                                                {/* LEFT MAIN COLUMN: Video Editor */}
                                                <main className="">
                                                    <div className="flex">
                                                        {videoSrc ? (

                                                            <div style={{ textAlign: 'center' }}>
                                                                {/* <h1>Video on Canvas Demo</h1> */}
                                                                <video
                                                                    hidden
                                                                    // key={videoSrc}
                                                                    ref={videoRef}
                                                                    // onLoadedMetadata={handleLoadedMetadata}
                                                                    onPlay={() => setIsPlaying(true)}
                                                                    onPause={() => setIsPlaying(false)}
                                                                    // controls={!hideNativeControls}
                                                                    controls
                                                                    style={{ marginBottom: '1rem' }}
                                                                    className="border border-gray-300 rounded "
                                                                    crossOrigin="anonymous"
                                                                // onEnded={handleVideoEnd}
                                                                >
                                                                    <source key={videoSrc} src={videoSrc} type="video/mp4" />
                                                                    {/* Fallback message */}
                                                                    Your browser does not support the video tag.
                                                                </video>


                                                            </div>



                                                        ) : (
                                                            <p className="text-gray-500"></p>
                                                        )}

                                                        {
                                                            videoSrcDev ? <video
                                                                hidden
                                                                ref={videoRefDev}
                                                                src={videoSrcDev}
                                                                onLoadedMetadata={handleLoadedMetadata}
                                                                controls
                                                                className="border border-gray-300 rounded "
                                                            /> : <div></div>}


                                                        <div>


                                                            {videos.length > 0 && movieSegments.filter(segment => segment.src.startsWith('data:') || segment.src.startsWith('blob:')).length == movieSegments.length ? (
                                                                <div
                                                                    onClick={() => {
                                                                        handlePlayPause()
                                                                    }}
                                                                >
                                                                    <WebGLCanvas
                                                                        // key={`${BGImageCache}-${canvasWindowScale}-${customSize}-${cursorImageCache}-${useBackground}-${applyZoomDirector}-${faceFiles.length}`}
                                                                        key={`${canvasWidth}-${canvasHeight}`}
                                                                        canvasWidth={canvasWidth}
                                                                        canvasHeight={canvasHeight}
                                                                        canvasWindowScale={canvasWindowScale}
                                                                        videoFile={videos[0]}
                                                                        BGImageCache={BGImageCache as unknown as HTMLImageElement | undefined}
                                                                        customSize={customSize}
                                                                        scale={scaleDownFactorBG}
                                                                        isPlayingParent={isPlaying}
                                                                        cursorEvenData={cursorEvenData}
                                                                        useBackground={useBackground}
                                                                        zoomDirectorSegments={zoomDirectorSegments}
                                                                        applyZoomDirector={applyZoomDirector}
                                                                        currentTime={currentTime}
                                                                        setCurrentTimeHandler={setCurrentTime}
                                                                        faceVideoFile={faceFiles[0]}
                                                                        showFace={showFace}
                                                                        useFaceVideoOffset={useFaceVideoOffset}
                                                                        ref={WebGLCanvasRef}
                                                                        setIsProcessing={setIsProcessing}
                                                                        setLoadingFromServerMessage={setLoadingFromServerMessage}
                                                                        isSubtitlePreview={isSubtitlePreview}
                                                                        transcriptSubtitles={transcriptSubtitles}
                                                                        subtitleSize={subtitleConfig.size}
                                                                        subtitleConfig={subtitleConfig}
                                                                        parentIsPlaying={setIsPlaying}
                                                                        transcriptWords={transcriptWords}
                                                                        translatedAudioUrl={translatedAudioUrl}
                                                                        useTranslatedAudio={useTranslatedAudio}
                                                                        speedLog={speedLog}
                                                                    translationWithSLowDown={translationWithSLowDown}
                                                                    showAnnotation={showAnnotation}
                                                                    showCursor={showCursor}
                                                                    movieSegments={movieSegments}
                                                                    currentTimeReferrence={currentTimeReferrence}
                                                                    canvasMultiplier={canvasMultiplier}
                                                                    backgroundAudioVolumeMultiplier={backgroundAudioVolumeMultiplier}
                                                                    musicAudioVolumeMultiplier={musicAudioVolumeMultiplier}
                                                                    isProjectPaid={isProjectPaid}
                                                                    />
                                                                </div>) :

                                                                (
                                                                    videos.length === 0 && movieSegments.length === 0 ? <div className="flex justify-center items-center h-full">
                                                                        <p className="text-center">No video found</p>
                                                                    </div> : (
                                                                        <div className="flex justify-center items-center h-full">
                                                                            {movieSegments.length > 0 ? (
                                                                                <div className="text-center">
                                                                                    <p className="text-center">
                                                                                        Loading your videos: {loadedLocalSegments.length} /{movieSegments.length}
                                                                                    </p>
                                                                                    <Progress value={(loadedLocalSegments.length / movieSegments.length) * 100} className={`w-[${(loadedLocalSegments.length / movieSegments.length) * 100}%]`} />

                                                                                    {/* {JSON.stringify(loadedLocalSegments)} */}
                                                                                    <Button
                                                                                        onClick={() => replaceHttpSourceWithBlobMovieSegments()}
                                                                                        className="mt-4"
                                                                                        variant="link"
                                                                                    >
                                                                                        Loading files....
                                                                                    </Button>
                                                                                </div>
                                                                            ) : (
                                                                                <p className="text-center">No video found</p>
                                                                            )}
                                                                        </div>
                                                                    )
                                                                )

                                                            }

                                                        </div>

                                                        <canvas hidden ref={canvasRef2} style={{ border: "1px solid black" }} />

                                                    </div>


                                                </main>
                                            </div>
                                        </div>
    )
}
