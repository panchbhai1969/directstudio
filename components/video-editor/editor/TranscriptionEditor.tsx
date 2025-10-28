"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@headlessui/react";
import { Label } from "@/components/ui/label";
import { Field } from "@headlessui/react";
import { SubtitleInfo, WordInfo, SubtitleConfig } from "@/types/videoSegemnts";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface TranscriptionEditorProps {
    currentNavOption: string;
    handleAudioExtractionAndTranscription: () => void;
    isExtractingAudio: boolean;
    isTranscribing: boolean;
    videoSrc: string | null;
    isLoaded: boolean;
    transcriptWordsNoDel: WordInfo[];
    editTranscription: boolean;
    setEditTranscription: (editTranscription: boolean) => void;
    isSubtitlePreview: boolean;
    toggleSubtitlePreview: () => void;
    transcriptSubtitles: SubtitleInfo[];
    containerRef: React.RefObject<HTMLDivElement>;
    selectedSegment: any;
    currentTime: number;
    focusWordID: number | null;
    setFocusWordID: React.Dispatch<React.SetStateAction<number>>;
    openPopoverId: string | null;
    setOpenPopoverId: (id: string | null) => void;
    setTranscriptWordsNoDel: (words: WordInfo[]) => void;
    WebGLCanvasRef: React.RefObject<any>;
    showSubtitleStyle: boolean;
    subtitleRefs: React.RefObject<{ [key: number]: HTMLDivElement | null }>;
    classNames: (...classes: string[]) => string;
    subtitleConfig: SubtitleConfig;
    setSubtitleConfig: React.Dispatch<React.SetStateAction<SubtitleConfig>>;
}

export default function TranscriptionEditor(props: TranscriptionEditorProps) {
    const {
        currentNavOption,
        handleAudioExtractionAndTranscription,
        isExtractingAudio,
        isTranscribing,
        videoSrc,
        isLoaded,
        transcriptWordsNoDel,
        editTranscription,
        setEditTranscription,
        isSubtitlePreview,
        toggleSubtitlePreview,
        transcriptSubtitles,
        containerRef,
        selectedSegment,
        currentTime,
        focusWordID,
        setFocusWordID,
        openPopoverId,
        setOpenPopoverId,
        setTranscriptWordsNoDel,
        WebGLCanvasRef,
        showSubtitleStyle,
        subtitleRefs,
        classNames,
        subtitleConfig,
        setSubtitleConfig
    } = props;

    const [activeTab, setActiveTab] = useState<"editor" | "subtitle">("editor");
    const [editingWordId, setEditingWordId] = useState<number | null>(null);

    const handleWordEdit = (wordId: number, newText: string) => {
        const updatedWords = transcriptWordsNoDel.map(word =>
            word.id === wordId ? { ...word, text: newText } : word
        );
        setTranscriptWordsNoDel(updatedWords);
        setEditingWordId(null);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLSpanElement>, wordId: number) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            const target = e.currentTarget;
            handleWordEdit(wordId, target.textContent || '');
            target.blur();
        } else if (e.key === 'Escape') {
            e.preventDefault();
            const target = e.currentTarget;
            const originalWord = transcriptWordsNoDel.find(w => w.id === wordId);
            if (originalWord) {
                target.textContent = originalWord.text;
            }
            target.blur();
            setEditingWordId(null);
        }
    };

    if (currentNavOption !== "word-editor") {
        return null;
    }

    return (
        <div className="h-full">
            <div className="sticky">
                <h2 className="text-lg w-100 font-semibold m-2">Audio Transcription</h2>

                <Button
                    onClick={() => handleAudioExtractionAndTranscription()}
                    disabled={isExtractingAudio || isTranscribing || !videoSrc || !isLoaded}
                    className="mt-4 w-full"
                >
                    {isExtractingAudio
                        ? "Extracting Audio..."
                        : isTranscribing
                            ? "Transcribing..."
                            : "Extract & Transcribe ⚡️"}
                </Button>

                {transcriptWordsNoDel.length > 0 && (
                    <div className="flex gap-2 mt-4">
                        <button
                            onClick={() => setActiveTab("editor")}
                            className={`flex-1 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                                activeTab === "editor"
                                    ? "bg-primary text-primary-foreground"
                                    : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                            }`}
                        >
                            Editor
                        </button>
                        <button
                            onClick={() => setActiveTab("subtitle")}
                            className={`flex-1 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                                activeTab === "subtitle"
                                    ? "bg-primary text-primary-foreground"
                                    : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                            }`}
                        >
                            Subtitles
                        </button>
                    </div>
                )}
            </div>

            {transcriptWordsNoDel.length === 0 && (
                <div className="text-sm text-gray-400 mt-4">
                    {(isExtractingAudio || isTranscribing) ? (
                        <div className="flex flex-col space-y-3">
                            <Skeleton className="h-full w-full rounded-xl" />
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-[250px]" />
                                <Skeleton className="h-4 w-[200px]" />
                            </div>
                        </div>
                    ) : (
                        <span className="mt-4">No words yet.</span>
                    )}
                </div>
            )}

            {transcriptWordsNoDel.length > 0 && activeTab === "editor" && (
                <Field className="flex items-center mb-4 mt-4">
                    <Switch
                        checked={editTranscription}
                        onChange={() => setEditTranscription(!editTranscription)}
                        className="group relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 data-[checked]:bg-indigo-600"
                    >
                        <span
                            aria-hidden="true"
                            className="pointer-events-none inline-block size-5 transform rounded-full shadow ring-0 transition duration-200 ease-in-out group-data-[checked]:translate-x-5"
                        />
                    </Switch>
                    <Label className="ml-3 text-sm">
                        <span className="font-medium">Show Transcription</span>
                    </Label>
                </Field>
            )}

            {transcriptWordsNoDel.length > 0 && activeTab === "subtitle" && (
                <Field className="flex items-center mb-4 mt-4">
                    <Switch
                        checked={isSubtitlePreview}
                        onChange={() => {
                            toggleSubtitlePreview()
                            setTimeout(() => {
                                WebGLCanvasRef.current?.renderOnce()
                                WebGLCanvasRef.current?.renderOnce()
                            }, 0)
                        }}
                        disabled={transcriptSubtitles.length === 0}
                        className="group disabled relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent bg-background transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 data-[checked]:bg-primary"
                    >
                        <span
                            aria-hidden="true"
                            className="pointer-events-none inline-block size-5 transform rounded-full bg-foreground shadow ring-0 transition duration-200 ease-in-out group-data-[checked]:translate-x-5"
                        />
                    </Switch>
                    <Label className="ml-3 text-sm">
                        <span className="font-medium">Show Subtitles on Video</span>
                    </Label>
                </Field>
            )}

            {activeTab === "editor" && editTranscription && (
                <div ref={containerRef} className="overflow-y-auto flex-wrap gap-2 text-justify justify-evenly mt-4">
                    {transcriptWordsNoDel.map((w) => (
                        <React.Fragment key={w.id}>
                            <span data-id={w.id}>
                                <span
                                    className={`text-lg p-1 ${w.deleted ? "line-through text-red-500" : ""} ${selectedSegment && w.start < (currentTime + selectedSegment.start - selectedSegment.timelineStart) && w.end > (currentTime + selectedSegment.start - selectedSegment.timelineStart) ? "rounded" : ""}`}
                                    title={`${w.start.toFixed(2)} - ${w.end.toFixed(2)} (Speaker ${w.speaker} | ${w.id})`}
                                >
                                    {["uh", "um", "mhmm", "mm-mm", "uh-uh", "uh-huh", "nuh-uh"].includes(w.text) ? (
                                        "[filler]"
                                    ) : w.text !== "silence" ? (
                                        <span
                                            contentEditable
                                            suppressContentEditableWarning
                                            onBlur={(e) => handleWordEdit(w.id, e.currentTarget.textContent || '')}
                                            onKeyDown={(e) => handleKeyDown(e, w.id)}
                                            onFocus={() => setEditingWordId(w.id)}
                                            className="cursor-text hover:bg-primary/10 focus:bg-primary/20 focus:outline-none focus:ring-2 focus:ring-primary/50 rounded px-0.5 transition-colors"
                                        >
                                            {w.text}
                                        </span>
                                    ) : (
                                        ""
                                    )}
                                </span>
                                <span className="animate-blink">{w.id === focusWordID ? "|" : ""}</span>
                            </span>
                            {w.text.includes('.') ? <span><br /><br /></span> : ""}
                        </React.Fragment>
                    ))}
                </div>
            )}

            {activeTab === "subtitle" && transcriptSubtitles.length > 0 && (
                <div>
                    <Accordion type="single" defaultValue="styling" collapsible className="mt-4">
                        <AccordionItem value="styling">
                            <AccordionTrigger>Subtitle Styling</AccordionTrigger>
                            <AccordionContent>
                                <div className="space-y-4">
                                    {/* Size & Layout Section */}
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-xs font-medium mb-1.5 block text-muted-foreground">
                                                Size: {subtitleConfig.size.toFixed(1)}
                                            </label>
                                            <Slider
                                                value={[subtitleConfig.size]}
                                                onValueChange={(value) => {
                                                    setSubtitleConfig(prev => ({ ...prev, size: value[0] }))
                                                    WebGLCanvasRef.current?.renderOnce()
                                                }}
                                                min={0.5}
                                                max={4}
                                                step={0.1}
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs font-medium mb-1.5 block text-muted-foreground">
                                                Words/Line: {subtitleConfig.wordsPerLine}
                                            </label>
                                            <Slider
                                                value={[subtitleConfig.wordsPerLine]}
                                                onValueChange={(value) => {
                                                    setSubtitleConfig(prev => ({ ...prev, wordsPerLine: value[0] }))
                                                    WebGLCanvasRef.current?.renderOnce()
                                                }}
                                                min={1}
                                                max={10}
                                                step={1}
                                            />
                                        </div>
                                    </div>

                                    {/* Typography Section */}
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-xs font-medium mb-1.5 block text-muted-foreground">Font</label>
                                            <Select value={subtitleConfig.fontFamily} onValueChange={(value) => {
                                                setSubtitleConfig(prev => ({ ...prev, fontFamily: value }))
                                                WebGLCanvasRef.current?.renderOnce()
                                            }}>
                                                <SelectTrigger className="h-9">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="Arial">Arial</SelectItem>
                                                    <SelectItem value="Helvetica">Helvetica</SelectItem>
                                                    <SelectItem value="Times New Roman">Times New Roman</SelectItem>
                                                    <SelectItem value="Georgia">Georgia</SelectItem>
                                                    <SelectItem value="Courier New">Courier New</SelectItem>
                                                    <SelectItem value="Verdana">Verdana</SelectItem>
                                                    <SelectItem value="Impact">Impact</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div>
                                            <label className="text-xs font-medium mb-1.5 block text-muted-foreground">Weight</label>
                                            <Select value={subtitleConfig.fontWeight} onValueChange={(value) => {
                                                setSubtitleConfig(prev => ({ ...prev, fontWeight: value }))
                                                WebGLCanvasRef.current?.renderOnce()
                                            }}>
                                                <SelectTrigger className="h-9">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="normal">Normal</SelectItem>
                                                    <SelectItem value="bold">Bold</SelectItem>
                                                    <SelectItem value="lighter">Light</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>

                                    {/* Colors Section */}
                                    <div className="pt-2 border-t">
                                        <div className="grid grid-cols-3 gap-3 mb-4">
                                            <div>
                                                <label className="text-xs font-medium mb-1.5 block text-muted-foreground">Text</label>
                                                <input
                                                    type="color"
                                                    value={subtitleConfig.color}
                                                    onChange={(e) => {
                                                        setSubtitleConfig(prev => ({ ...prev, color: e.target.value }))
                                                        WebGLCanvasRef.current?.renderOnce()
                                                    }}
                                                    className="w-full h-9 rounded cursor-pointer border"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-xs font-medium mb-1.5 block text-muted-foreground">Background</label>
                                                <input
                                                    type="color"
                                                    value={subtitleConfig.backgroundColor}
                                                    onChange={(e) => {
                                                        setSubtitleConfig(prev => ({ ...prev, backgroundColor: e.target.value }))
                                                        WebGLCanvasRef.current?.renderOnce()
                                                    }}
                                                    className="w-full h-9 rounded cursor-pointer border"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-xs font-medium mb-1.5 block text-muted-foreground">Outline</label>
                                                <input
                                                    type="color"
                                                    value={subtitleConfig.outlineColor}
                                                    onChange={(e) => {
                                                        setSubtitleConfig(prev => ({ ...prev, outlineColor: e.target.value }))
                                                        WebGLCanvasRef.current?.renderOnce()
                                                    }}
                                                    className="w-full h-9 rounded cursor-pointer border"
                                                />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="text-xs font-medium mb-1.5 block text-muted-foreground">
                                                    BG Opacity: {subtitleConfig.backgroundOpacity.toFixed(2)}
                                                </label>
                                                <Slider
                                                    value={[subtitleConfig.backgroundOpacity]}
                                                    onValueChange={(value) => {
                                                        setSubtitleConfig(prev => ({ ...prev, backgroundOpacity: value[0] }))
                                                        WebGLCanvasRef.current?.renderOnce()
                                                    }}
                                                    min={0}
                                                    max={1}
                                                    step={0.01}
                                                />
                                            </div>
                                            <div>
                                                <label className="text-xs font-medium mb-1.5 block text-muted-foreground">
                                                    Outline: {subtitleConfig.outlineWidth}px
                                                </label>
                                                <Slider
                                                    value={[subtitleConfig.outlineWidth]}
                                                    onValueChange={(value) => {
                                                        setSubtitleConfig(prev => ({ ...prev, outlineWidth: value[0] }))
                                                        WebGLCanvasRef.current?.renderOnce()
                                                    }}
                                                    min={0}
                                                    max={10}
                                                    step={1}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </AccordionContent>
                        </AccordionItem>
                    </Accordion>

                    {!showSubtitleStyle ? (
                        <div className="overflow-y-auto px-4">
                            {transcriptSubtitles.map((w, activityItemIdx) => (
                                <ul role="list" className="space-y-6 mt-4" key={w.id}>
                                    <li className="relative flex gap-x-4">
                                        <div
                                            className={classNames(
                                                activityItemIdx === transcriptSubtitles.length - 1 ? 'border-b-2 border-primary' : '-bottom-6',
                                                'absolute left-0 top-0 flex w-6 justify-center',
                                            )}
                                        >
                                            <div className="w-px bg-border" />
                                        </div>
                                        <div className="relative flex size-6 flex-none items-center justify-center bg-background">
                                            <div className="size-1.5 rounded-full bg-muted ring-1 ring-border" />
                                        </div>
                                        <div className="mt-6 flex gap-x-3">
                                            <div
                                                ref={(el) => {
                                                    subtitleRefs.current[w.id] = el;
                                                }}
                                                className={`overflow-hidden rounded-lg px-3 py-1.5 outline outline-1 -outline-offset-1 outline-border focus-within:outline focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-primary ${w.start < currentTime && w.end > currentTime ? "bg-accent" : ""}`}
                                            >
                                                {w.text}<br />
                                                <div className="flex justify-between items-center">
                                                    <small>⏳ {w.start.toFixed(2)}s - {w.end.toFixed(2)}s</small>
                                                </div>
                                            </div>
                                        </div>
                                    </li>
                                </ul>
                            ))}
                        </div>
                    ) : (
                        <div>
                            <div
                                className="flex items-center justify-center relative"
                                style={{
                                    width: '100%',
                                    height: '100%',
                                    overflow: 'hidden',
                                    position: 'relative',
                                }}
                            >
                                <div
                                    style={{
                                        maxWidth: '100%',
                                        maxHeight: '100%',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    }}
                                >
                                    <label>
                                        Subtitle Position: Hover over the image and move the red dot to change position
                                    </label>
                                </div>
                            </div>

                            <ul role="list" className="divide-y divide-border mt-10">
                                <li className="py-4">
                                    <span
                                        style={{
                                            fontSize: '20px',
                                            color: 'var(--text-color)',
                                            textAlign: 'center',
                                            verticalAlign: 'bottom',
                                            fontFamily: 'Arial, sans-serif',
                                            backgroundColor: "rgba(0, 0, 0, 0.7)",
                                            padding: "5px"
                                        }}
                                    >
                                        Subtitle
                                    </span>
                                </li>
                            </ul>
                        </div>
                    )}
                </div>
            )}

            {activeTab === "subtitle" && transcriptSubtitles.length === 0 && (
                <div>
                    ⚠️ No Transcript Loaded, <b>Transribe to proceed.</b>
                    <Button
                        onClick={() => handleAudioExtractionAndTranscription()}
                        disabled={isExtractingAudio || isTranscribing || !videoSrc || !isLoaded}
                        className="w-full rounded-md border border-primary px-3 py-2 text-sm font-semibold shadow-sm hover:bg-primary/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary mb-7 mt-4"
                    >
                        {isExtractingAudio
                            ? "Extracting Audio..."
                            : isTranscribing
                                ? "Transcribing..."
                                : "Extract & Transcribe ⚡️"}
                    </Button>
                </div>
            )}
        </div>
    );
}