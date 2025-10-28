export interface CursorEvent {
    position: [number, number];
    timestamp: number;
    cursorType: string;
    clickType: string;
    rectanglePosition: { x: number, y: number, width: number, height: number } | null;
}

/** Represents a "kept" segment of the video [start..end]. */
export interface Segment {
    id: number;
    start: number;
    end: number;
    src: string;
    offset: number;
    timelineStart: number;
    timelineEnd: number;
    timelineOffset: number;
}

/** For Undo/Redo snapshots. */
export type SegmentsSnapshot = MovieSegment[];

/** For word-level transcripts. */
export interface WordInfo {
    id: number;
    text: string;
    start: number;
    end: number;
    speaker: number;
    speaker_confidence: number,
    deleted: boolean
}

export interface FileUrls {
    videoUrl: string;
    jsonUrl: string;
    videoBlobUrl: string;
    jsonBlobUrl: string;
}

export interface ZoomDirectorSegment {
    motionDescription: string;
    dirStartTime: number; // Zoom starts at 5 seconds
    dirEndTime: number; // Zoom ecnds at 10 seconds
    targetZoomLevel: number; // 2x zoom
    initialFocalPoint: { x: number, y: number }; // Center of the video
    newFocalPoint: { x: number, y: number }; // New focal point after 10th second
    startSegmentTime: number;
}

export interface SubtitleInfo {
    id: number;
    text: string;
    start: number;
    end: number;
}

export interface SubtitleConfig {
    size: number;
    wordsPerLine: number;
    color: string;
    backgroundColor: string;
    backgroundOpacity: number;
    outlineColor: string;
    outlineWidth: number;
    fontFamily: string;
    fontWeight: string;
    alignment: string;
}

// --------------- Image Segments ---------------------
export interface ImageSegment {
    id: number;
    start: number;
    end: number;
    imgsrc: string;
    offset: number;
    direction: string;
    transition: string;
    scaleFactor: number;
    positionX: number;
    positionY: number;
    imageWidth: number;
    imageHeight: number;
    removeBackground: boolean;
}


export interface Sentence {
    text: string;
    end: number;
    start: number;
    type?: 'sentence' | 'silence';
    text_hindi?: string;
    characterName?: string;
};


export interface SpeedLog {
    start: any;
    end: any;
    original_duration: any;
    adjusted_duration: any;
    audio_original_duration: any;
    fileBase64: any;
}

export interface Slide {
    base64Image: string;
    caption: string;
    timestamp: number;
    index: number;
}

export interface Conversation {
    author: string;
    type: "text" | "image";
    value: string;
    timestamp: number;
    src: string;
}

export interface MovieSegment {
    type: "video" | "image";
    videoStart: number;
    videoEnd: number;
    src: string;
    imageDuration: number;
    screenRecording: boolean;
    narration?: {
        actorName: string,
        text: string,
    }[] | null;
    startTimeline: number;
    endTimeline: number;
    md5HashValue: string;
    audioTracks: {
        start: number;
        end: number;
        src: string;
        md5HashValue: string;
        volume: number;
    }[] | null;
    originalImageSrc: string;
    originalImageMD5Hash: string;
    AIGeneratedVideosMD5Hash: {
        MD5Hash: string;
        prompt: string;
    } [];
    AIGeneratedImagesMD5Hash: {
        MD5Hash: string;
        prompt: string;
        conversationId: string;
    } [];
}

export interface DirectorNotes {
    dialog: {
        "question": string;
        "answer": any[];
        "answerTypeExpected": string;
        "needUserFeedback": boolean;
    }[],
    config: any[];
}


export interface Ticket {
    title: string;
    description: string;
    status: string;
    priority: string;
    type: string;
    assignee: string;
    movieID: string;
    mediaID: string;
}


export interface ImageSegment {
    id: number;
    start: number;
    end: number;
    imgsrc: string;
    offset: number;
    direction: string;
    transition: string;
    scaleFactor: number;
    positionX: number;
    positionY: number;
    imageWidth: number;
    imageHeight: number;
    removeBackground: boolean;
}


export interface WebGLCanvasHandle {
    processVideo: () => void;
    setShowPreview: (x: boolean) => void;
    toggleFullScreen: () => void;
    setShowDownloadBox: (x: boolean) => void;
    renderOnce: () => Promise<HTMLCanvasElement | null>;
    seekToTime: (time: number) => void;
    // Add other properties or methods as needed
}