import React from "react";
import { Field, Switch, Label } from "@headlessui/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
    Select as SelectShadCN,
    SelectContent as SelectContentShadCN,
    SelectGroup as SelectGroupShadCN,
    SelectItem as SelectItemShadCN,
    SelectLabel as SelectLabelShadCN,
    SelectTrigger as SelectTriggerShadCN,
    SelectValue as SelectValueShadCN,
} from "@/components/ui/select";
import { WordInfo, Sentence, SpeedLog, SubtitleInfo, MovieSegment } from "@/types/videoSegemnts";

interface TranslateAudioProps {
    currentNavOption: string;
    transcriptWords: WordInfo[];
    translatedSentences: Sentence[] | null;
    setTranslatedSentences: (sentences: Sentence[]) => void;
    translationLanguage: string;
    setTranslationLanguage: (language: string) => void;
    movieSegments: MovieSegment[];
    setTranslatedAudioUrl: (url: string | null) => void;
    setUseTranslatedAudio: (use: boolean) => void;
    fetchTranslation: (generateAudio: boolean) => void;
    translationLoader: boolean;
    generatedAudioLoader: boolean;
    fetchTranslatedAudio: () => void;
    PrevieOriginalText: boolean;
    setPrevieOriginalText: (preview: boolean) => void;
    setTranscriptSubtitles: (subtitles: SubtitleInfo[]) => void;
    setIsSubtitlePreview: (preview: boolean) => void;
    WebGLCanvasRef: React.RefObject<any>;
    setCurrentNavOption: (option: string) => void;
    speedLog: SpeedLog[] | null;
    useTranslatedAudio: boolean;
    editSubtitleIndex: number;
    setEditSubtitleIndex: (index: number) => void;
    setMovieSegments: React.Dispatch<React.SetStateAction<MovieSegment[]>>;
    currentTime: number;
    classNames: (...classes: string[]) => string;
    handleAudioExtractionAndTranscription: () => void;
    isExtractingAudio: boolean;
    isTranscribing: boolean;
    videoSrc: string | null;
    isLoaded: boolean;
}

export default function TranslateAudio(props: TranslateAudioProps) {
    const {
        currentNavOption,
        transcriptWords,
        translatedSentences,
        setTranslatedSentences,
        translationLanguage,
        setTranslationLanguage,
        movieSegments,
        setTranslatedAudioUrl,
        setUseTranslatedAudio,
        fetchTranslation,
        translationLoader,
        generatedAudioLoader,
        fetchTranslatedAudio,
        PrevieOriginalText,
        setPrevieOriginalText,
        setTranscriptSubtitles,
        setIsSubtitlePreview,
        WebGLCanvasRef,
        setCurrentNavOption,
        speedLog,
        useTranslatedAudio,
        editSubtitleIndex,
        setEditSubtitleIndex,
        setMovieSegments,
        currentTime,
        classNames,
        handleAudioExtractionAndTranscription,
        isExtractingAudio,
        isTranscribing,
        videoSrc,
        isLoaded
    } = props;
    
    const [globalSpeaker, setGlobalSpeaker] = React.useState<string>("Leda");
    
    const applyGlobalSpeakerToAll = (speaker: string) => {
        setGlobalSpeaker(speaker);
        if (translatedSentences && translatedSentences.length > 0) {
            const updatedSentences = translatedSentences.map(sentence => ({
                ...sentence,
                characterName: speaker
            }));
            setTranslatedSentences(updatedSentences);
        }
    };
    
    const handleFetchTranslation = async (generateAudio: boolean) => {
        await fetchTranslation(generateAudio);
    };
    
    // Apply global speaker when sentences are first loaded (no characterName set)
    React.useEffect(() => {
        if (translatedSentences && translatedSentences.length > 0) {
            // Only apply if sentences don't have characterName set yet
            const needsUpdate = translatedSentences.some(s => !s.characterName);
            if (needsUpdate) {
                const updatedSentences = translatedSentences.map(sentence => ({
                    ...sentence,
                    characterName: sentence.characterName || globalSpeaker
                }));
                setTranslatedSentences(updatedSentences);
            }
        }
    }, [translatedSentences?.length]); // Only watch the length, not the content
    return(
        <span className={currentNavOption === "translate-audio" ? "visible" : "hidden"}>
                                                        {transcriptWords.length > 0 || (translatedSentences && translatedSentences.length > 0) ? (<div>
                                                            <div className="mt-4">
                                                                <label htmlFor="language" className="block text-sm font-medium text-primary">
                                                                    Select Language:
                                                                </label>
                                                                <SelectShadCN

                                                                    name="language"
                                                                    onValueChange={(value) => setTranslationLanguage(value)}
                                                                    defaultValue="en-US"
                                                                >
                                                                    <SelectTriggerShadCN className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md">
                                                                        <SelectValueShadCN placeholder="Select a language" />
                                                                    </SelectTriggerShadCN>
                                                                    <SelectContentShadCN>
                                                                        <SelectGroupShadCN>
                                                                            <SelectItemShadCN value="de-DE">German (Germany)</SelectItemShadCN>
                                                                            <SelectItemShadCN value="en-AU">English (Australia)</SelectItemShadCN>
                                                                            <SelectItemShadCN value="en-GB">English (United Kingdom)</SelectItemShadCN>
                                                                            <SelectItemShadCN value="en-IN">English (India)</SelectItemShadCN>
                                                                            <SelectItemShadCN value="en-US">English (US)</SelectItemShadCN>
                                                                            <SelectItemShadCN value="es-US">Spanish (United States)</SelectItemShadCN>
                                                                            <SelectItemShadCN value="fr-FR">French (France)</SelectItemShadCN>
                                                                            <SelectItemShadCN value="hi-IN">Hindi (India)</SelectItemShadCN>
                                                                            <SelectItemShadCN value="pt-BR">Portuguese (Brazil)</SelectItemShadCN>
                                                                            <SelectItemShadCN value="ar-XA">Arabic (Generic)</SelectItemShadCN>
                                                                            <SelectItemShadCN value="es-ES">Spanish (Spain)</SelectItemShadCN>
                                                                            <SelectItemShadCN value="fr-CA">French (Canada)</SelectItemShadCN>
                                                                            <SelectItemShadCN value="id-ID">Indonesian (Indonesia)</SelectItemShadCN>
                                                                            <SelectItemShadCN value="it-IT">Italian (Italy)</SelectItemShadCN>
                                                                            <SelectItemShadCN value="ja-JP">Japanese (Japan)</SelectItemShadCN>
                                                                            <SelectItemShadCN value="tr-TR">Turkish (Turkey)</SelectItemShadCN>
                                                                            <SelectItemShadCN value="vi-VN">Vietnamese (Vietnam)</SelectItemShadCN>
                                                                            <SelectItemShadCN value="bn-IN">Bengali (India)</SelectItemShadCN>
                                                                            <SelectItemShadCN value="gu-IN">Gujarati (India)</SelectItemShadCN>
                                                                            <SelectItemShadCN value="kn-IN">Kannada (India)</SelectItemShadCN>
                                                                            <SelectItemShadCN value="ml-IN">Malayalam (India)</SelectItemShadCN>
                                                                            <SelectItemShadCN value="mr-IN">Marathi (India)</SelectItemShadCN>
                                                                            <SelectItemShadCN value="ta-IN">Tamil (India)</SelectItemShadCN>
                                                                            <SelectItemShadCN value="te-IN">Telugu (India)</SelectItemShadCN>
                                                                            <SelectItemShadCN value="ur-IN">Urdu (India)</SelectItemShadCN>
                                                                            <SelectItemShadCN value="nl-BE">Dutch (Belgium)</SelectItemShadCN>
                                                                            <SelectItemShadCN value="nl-NL">Dutch (Netherlands)</SelectItemShadCN>
                                                                            <SelectItemShadCN value="sw-KE">Swahili (Kenya)</SelectItemShadCN>
                                                                            <SelectItemShadCN value="uk-UA">Ukrainian (Ukraine)</SelectItemShadCN>
                                                                            <SelectItemShadCN value="ko-KR">Korean (South Korea)</SelectItemShadCN>
                                                                            <SelectItemShadCN value="cmn-CN">Mandarin Chinese (China)</SelectItemShadCN>
                                                                            <SelectItemShadCN value="pl-PL">Polish (Poland)</SelectItemShadCN>
                                                                            <SelectItemShadCN value="ru-RU">Russian (Russia)</SelectItemShadCN>
                                                                            <SelectItemShadCN value="th-TH">Thai (Thailand)</SelectItemShadCN>
                                                                        </SelectGroupShadCN>
                                                                    </SelectContentShadCN>
                                                                </SelectShadCN>
                                                            </div>
                                                            <div className="mt-4">
                                                                <label htmlFor="speaker" className="block text-sm font-medium text-primary">
                                                                    Select Speaker for All Messages:
                                                                </label>
                                                                <SelectShadCN
                                                                    name="speaker"
                                                                    onValueChange={(value) => applyGlobalSpeakerToAll(value)}
                                                                    value={globalSpeaker}
                                                                >
                                                                    <SelectTriggerShadCN className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md">
                                                                        <SelectValueShadCN placeholder="Select a speaker" />
                                                                    </SelectTriggerShadCN>
                                                                    <SelectContentShadCN>
                                                                        <SelectGroupShadCN>
                                                                            <SelectLabelShadCN>Available Speakers</SelectLabelShadCN>
                                                                            <SelectItemShadCN value="Aoede">Aoede (Female)</SelectItemShadCN>
                                                                            <SelectItemShadCN value="Puck">Puck (Male)</SelectItemShadCN>
                                                                            <SelectItemShadCN value="Charon">Charon (Male)</SelectItemShadCN>
                                                                            <SelectItemShadCN value="Kore">Kore (Female)</SelectItemShadCN>
                                                                            <SelectItemShadCN value="Fenrir">Fenrir (Male)</SelectItemShadCN>
                                                                            <SelectItemShadCN value="Leda">Leda (Female)</SelectItemShadCN>
                                                                            <SelectItemShadCN value="Orus">Orus (Male)</SelectItemShadCN>
                                                                            <SelectItemShadCN value="Zephyr">Zephyr (Female)</SelectItemShadCN>
                                                                        </SelectGroupShadCN>
                                                                    </SelectContentShadCN>
                                                                </SelectShadCN>
                                                            </div>
                                                            <div className="flex flex-col mt-2 space-y-2">
                                                                {!translationLanguage.includes("abcd") && (<Button
                                                                    className="w-full"
                                                                    onClick={() => {
                                                                        if (movieSegments.some(segment => segment.screenRecording)) {
                                                                            setTranslatedSentences([])
                                                                            setTranslatedAudioUrl(null)
                                                                            setUseTranslatedAudio(false)
                                                                            handleFetchTranslation(false);

                                                                        } else {
                                                                            setTranslatedAudioUrl(null)
                                                                            setUseTranslatedAudio(false)
                                                                            handleFetchTranslation(true);
                                                                            setUseTranslatedAudio(true)

                                                                        }
                                                                    }}
                                                                    disabled={translationLoader}
                                                                >
                                                                    <span>{translationLoader ? "Translating..." : `Translate ${!movieSegments.some(segment => segment.screenRecording) ? "Sentences" : "Words"}`}</span>
                                                                </Button>)}
                                                                {(translatedSentences && translatedSentences.length > 0) && (
                                                                    <Button
                                                                        className="w-full"
                                                                        onClick={() => {
                                                                            fetchTranslatedAudio();
                                                                        }}
                                                                        disabled={generatedAudioLoader}
                                                                    >
                                                                        <span>{generatedAudioLoader ? "Generating..." : PrevieOriginalText ? "Generate Original Audio" : "Generate Translated Audio"}</span>
                                                                    </Button>
                                                                )}
                                                                <Button className="w-full" onClick={() => {
                                                                    const populateSubtitleFromTranslations = () => {

                                                                        if (translatedSentences && translatedSentences.length > 0) {
                                                                            const updatedSubtitles = translatedSentences.map((sentence, index) => ({
                                                                                start: sentence.start, // Example start time, adjust as needed
                                                                                end: sentence.end, // Example end time, adjust as needed
                                                                                // text: sentence.text_hindi,
                                                                                id: index,
                                                                                text: PrevieOriginalText ? sentence.text : sentence.text_hindi || ""
                                                                            }));
                                                                            setTranscriptSubtitles(updatedSubtitles as SubtitleInfo[]);
                                                                            setIsSubtitlePreview(true)
                                                                            WebGLCanvasRef.current?.renderOnce()

                                                                        }
                                                                    };

                                                                    populateSubtitleFromTranslations();
                                                                    setCurrentNavOption("subtitle")
                                                                }}>
                                                                    {PrevieOriginalText ? "Add original subtitles" : "Add translated subtitles"}
                                                                </Button>
                                                            </div>

                                                            {(translationLoader || generatedAudioLoader) && (
                                                                <>
                                                                    <Skeleton className="h-full w-full rounded-xl mt-4" />
                                                                    <div className="space-y-2">
                                                                        <Skeleton className="h-4 w-[250px]" />
                                                                        <Skeleton className="h-4 w-[200px]" />
                                                                    </div>
                                                                </>
                                                            )}

                                                            {(speedLog && speedLog.length > 0) && (
                                                                // <audio controls>
                                                                //     <source src={translatedAudioUrl} type="audio/mpeg" />
                                                                //     Your browser does not support the audio element.
                                                                // </audio>
                                                                <div className="flex items-center space-x-2 mt-4">
                                                                    <span>✅</span>
                                                                    <span>Translated Audio Generated</span>
                                                                </div>
                                                            )}

                                                            {(speedLog && speedLog.length > 0) && (<Field className="flex items-center mb-4 mt-4">
                                                                <Switch
                                                                    checked={useTranslatedAudio}
                                                                    onChange={() => setUseTranslatedAudio(!useTranslatedAudio)}
                                                                    className="group relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent bg-gray-200 transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2 data-[checked]:bg-indigo-600"
                                                                >
                                                                    <span
                                                                        aria-hidden="true"
                                                                        className="pointer-events-none inline-block size-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out group-data-[checked]:translate-x-5"
                                                                    />
                                                                </Switch>
                                                                <Label className="ml-3 text-sm">
                                                                    <span className="font-medium">Use Translated Audio</span>
                                                                </Label>
                                                            </Field>)}

                                                            {translatedSentences && translatedSentences.length > 0 && (<AlertDialog open={editSubtitleIndex >= 0} onOpenChange={() => setEditSubtitleIndex(-1)}>
                                                                <AlertDialogContent>
                                                                    <AlertDialogHeader>
                                                                        <AlertDialogTitle>Edit Subtitle</AlertDialogTitle>
                                                                        <AlertDialogDescription>
                                                                            You can edit the subtitle text below.
                                                                        </AlertDialogDescription>
                                                                    </AlertDialogHeader>
                                                                    <div className="p-4">
                                                                        <Input
                                                                            className="w-full border rounded p-2"
                                                                            value={PrevieOriginalText ? translatedSentences[editSubtitleIndex]?.text : translatedSentences[editSubtitleIndex]?.text_hindi || ""}
                                                                            onChange={(e) => {
                                                                                const updatedSentences = [...translatedSentences];
                                                                                if (PrevieOriginalText) {
                                                                                    updatedSentences[editSubtitleIndex].text = e.target.value;
                                                                                    // Update the narration in the movie segment too

                                                                                } else {
                                                                                    updatedSentences[editSubtitleIndex].text_hindi = e.target.value;
                                                                                }
                                                                                setTranslatedSentences(updatedSentences);
                                                                            }}
                                                                        />
                                                                        <div className="mt-4">
                                                                            <label className="block text-sm font-medium text-gray-700">
                                                                                Select Character Name ({translatedSentences[editSubtitleIndex]?.characterName})
                                                                            </label>
                                                                            <SelectShadCN
                                                                                onValueChange={(value) => {
                                                                                    const updatedSentences = [...translatedSentences];
                                                                                    updatedSentences[editSubtitleIndex].characterName = value;
                                                                                    setTranslatedSentences(updatedSentences);


                                                                                }}
                                                                                value={translatedSentences[editSubtitleIndex]?.characterName || ""}
                                                                            >
                                                                                <SelectTriggerShadCN>
                                                                                    <SelectValueShadCN placeholder="Select a character" />
                                                                                </SelectTriggerShadCN>
                                                                                <SelectContentShadCN>
                                                                                    <SelectGroupShadCN>
                                                                                        <SelectLabelShadCN>Characters</SelectLabelShadCN>
                                                                                        {/* <SelectItemShadCN value="">Default</SelectItemShadCN> */}
                                                                                        <SelectItemShadCN value="Aoede">Aoede (Female)</SelectItemShadCN>
                                                                                        <SelectItemShadCN value="Puck">Puck (Male)</SelectItemShadCN>
                                                                                        <SelectItemShadCN value="Charon">Charon (Male)</SelectItemShadCN>
                                                                                        <SelectItemShadCN value="Kore">Kore (Female)</SelectItemShadCN>
                                                                                        <SelectItemShadCN value="Fenrir">Fenrir (Male)</SelectItemShadCN>
                                                                                        <SelectItemShadCN value="Leda">Leda (Female)</SelectItemShadCN>
                                                                                        <SelectItemShadCN value="Orus">Orus (Male)</SelectItemShadCN>
                                                                                        <SelectItemShadCN value="Zephyr">Zephyr (Female)</SelectItemShadCN>
                                                                                    </SelectGroupShadCN>
                                                                                </SelectContentShadCN>
                                                                            </SelectShadCN>
                                                                        </div>
                                                                        {false && movieSegments && movieSegments[editSubtitleIndex] && movieSegments[editSubtitleIndex].audioTracks && movieSegments[editSubtitleIndex].audioTracks?.map((audioTrack, index) => (
                                                                            <div key={`audio-track-${index}`}>
                                                                                <label className="block text-sm font-medium text-gray-700">
                                                                                    Audio {index + 1}
                                                                                </label>
                                                                                <Input
                                                                                    type="range"
                                                                                    min="0"
                                                                                    max="1"
                                                                                    step="0."
                                                                                    value={audioTrack.volume || 1}
                                                                                    onChange={(e) => {
                                                                                        const updatedMovieSegments = [...movieSegments];
                                                                                        const updatedAudioTrack = updatedMovieSegments[editSubtitleIndex].audioTracks ? [...updatedMovieSegments[editSubtitleIndex].audioTracks] : [];
                                                                                        updatedAudioTrack[index].volume = parseFloat(e.target.value);
                                                                                        updatedMovieSegments[editSubtitleIndex].audioTracks = updatedAudioTrack;
                                                                                        setMovieSegments(updatedMovieSegments);
                                                                                    }}
                                                                                />
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                    <AlertDialogFooter>
                                                                        {/* <AlertDialogCancel>Cancel</AlertDialogCancel> */}
                                                                        <AlertDialogAction onClick={async () => {
                                                                            await new Promise(resolve => setTimeout(resolve, 1000));
                                                                            if (movieSegments && movieSegments.length > 0) {
                                                                                const updatedMovieSegments = [...movieSegments];
                                                                                updatedMovieSegments[editSubtitleIndex].narration = [{
                                                                                    actorName: translatedSentences[editSubtitleIndex].characterName || "",
                                                                                    text: translatedSentences[editSubtitleIndex].text
                                                                                }];
                                                                                setMovieSegments(updatedMovieSegments);
                                                                            }
                                                                            setEditSubtitleIndex(-1)
                                                                        }}>Close</AlertDialogAction>
                                                                    </AlertDialogFooter>
                                                                </AlertDialogContent>
                                                            </AlertDialog>)}
                                                            <Field className="flex items-center mb-4 mt-4">
                                                                <Switch
                                                                    checked={!PrevieOriginalText}
                                                                    onChange={() => setPrevieOriginalText(!PrevieOriginalText)}
                                                                    className="group relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent bg-gray-200 transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2 data-[checked]:bg-indigo-600"
                                                                >
                                                                    <span
                                                                        aria-hidden="true"
                                                                        className="pointer-events-none inline-block size-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out group-data-[checked]:translate-x-5"
                                                                    />
                                                                </Switch>
                                                                <Label className="ml-3 text-sm">
                                                                    <span className="font-medium">Preview Translated Txt</span>
                                                                </Label>
                                                            </Field>
                                                            {translatedSentences && (
                                                                <ul role="list" className="space-y-6 mt-4">
                                                                    {translatedSentences.map((w, activityItemIdx) => (
                                                                        <li
                                                                            key={activityItemIdx}
                                                                            className="relative flex gap-x-4">
                                                                    <div
                                                                        className={classNames(
                                                                            activityItemIdx === translatedSentences.length - 1 ? 'h-6' : '-bottom-6',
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
                                                                            onClick={() => {

                                                                                console.log(speedLog && speedLog[activityItemIdx] && speedLog[activityItemIdx].fileBase64)
                                                                                setEditSubtitleIndex(activityItemIdx)
                                                                            }}
                                                                            className={`overflow-hidden rounded-lg px-3 py-1.5 outline outline-1 -outline-offset-1 outline-border focus-within:outline focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-primary ${w.start < currentTime && w.end > currentTime ? "bg-accent border-2 border-primary" : ""}`}>
                                                                            {/* <small className="text-xs">{w.text}</small><hr /> */}
                                                                            {PrevieOriginalText ? w.text : w.text_hindi}
                                                                            <br />
                                                                            <div className="flex justify-between items-center">
                                                                                <small>⏳ {w.start.toFixed(2)}s - {w.end.toFixed(2)}s</small>
                                                                                {speedLog && speedLog.length > 0 && speedLog.length == translatedSentences.length && (

                                                                                    <small>🔉: {speedLog[activityItemIdx] ? speedLog[activityItemIdx].audio_original_duration.toFixed(2) : 'N/A'}s</small>

                                                                                )}
                                                                            </div>

                                                                           


                                                                        </div>
                                                                    </div>
                                                                        </li>
                                                                    ))}
                                                                </ul>
                                                            )}


                                                        </div>) : (<div>⚠️ Transcribe the text, before trying to translate 😁

                                                            <Button
                                                                onClick={() => handleAudioExtractionAndTranscription()}
                                                                disabled={isExtractingAudio || isTranscribing || !videoSrc || !isLoaded}
                                                                className="w-full rounded-md border border-indigo-600 px-3 py-2 text-sm font-semibold shadow-sm hover:bg-indigo-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300 mb-7 mt-4"
                                                            >
                                                                {isExtractingAudio
                                                                    ? "Extracting Audio..."
                                                                    : isTranscribing
                                                                        ? "Transcribing..."
                                                                        : "Extract & Transcribe ⚡️"}
                                                            </Button>
                                                        </div>)}
                                                    </span>
    );
}