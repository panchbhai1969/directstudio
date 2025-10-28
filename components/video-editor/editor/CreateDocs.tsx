import React, { useRef, MutableRefObject } from "react";
import { DocumentIcon } from "@heroicons/react/20/solid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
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
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "@/hooks/use-toast";
import { WordInfo, CursorEvent, Slide } from "@/types/videoSegemnts";
import DownloadApp from "@/components/DownloadApp";
import SlidePDFExporter from "./SlidePDFExporter";

interface CreateDocsProps {
    currentNavOption: string;
    transcriptWords: WordInfo[];
    markdownSummary: string | null;
    setMarkdownSummary: (summary: string) => void;
    markdownPreviewMode: boolean;
    setMarkdownPreviewMode: (mode: boolean) => void;
    renderWithVideos: (content: string) => React.ReactNode;
    cursorEvenData: CursorEvent[] | null;
    setCurrentSlide: (slide: number) => void;
    setCurrentSlideIndex: (index: number) => void;
    setCurrentSlideCaption: (caption: string) => void;
    slides: Slide[];
    slideImageRef: MutableRefObject<HTMLImageElement | null>;
    slideTitle: string | null;
    setSlideTitle: (title: string) => void;
    processSlidesInBatches: () => void;
    slidePreparationProcessing: boolean;
    isAnnotating: boolean;
    slidePreparationProgressPercentage: string;
    showAnnotation: boolean;
    processAllAnnotations: () => void;
    annotationProgress: number;
    saveSlideAndShareLink: () => void;
    isSavingSlides: boolean;
    sharableSlidesLink: string;
    handleNextSlide: (index: number) => void;
    setIsEditingCaption: (editing: boolean) => void;
    isEditingCaption: boolean;
    editedCaption: string;
    setEditedCaption: (caption: string) => void;
    setSlides: (slides: Slide[]) => void;
    currentSlideIndex: number;
    currentSlideCaption: string;
    processAllSlidesWithAnnotation: () => void;
    isProcessingAllSlides: boolean;
    processAllStatus: string;
    processAllPhase: "idle" | "annotating" | "processing";
    isPDFExporterOpen: boolean;
    setIsPDFExporterOpen: (open: boolean) => void;
    toast: any;
}

export default function CreateDocs(props: CreateDocsProps) {
    const {
        currentNavOption,
        transcriptWords,
        markdownSummary,
        setMarkdownSummary,
        markdownPreviewMode,
        setMarkdownPreviewMode,
        renderWithVideos,
        cursorEvenData,
        setCurrentSlide,
        setCurrentSlideIndex,
        setCurrentSlideCaption,
        slides,
        slideImageRef,
        slideTitle,
        setSlideTitle,
        processSlidesInBatches,
        slidePreparationProcessing,
        isAnnotating,
        slidePreparationProgressPercentage,
        showAnnotation,
        processAllAnnotations,
        annotationProgress,
        saveSlideAndShareLink,
        isSavingSlides,
        sharableSlidesLink,
        handleNextSlide,
        setIsEditingCaption,
        isEditingCaption,
        editedCaption,
        setEditedCaption,
        setSlides,
        currentSlideIndex,
        currentSlideCaption,
        processAllSlidesWithAnnotation,
        isProcessingAllSlides,
        processAllStatus,
        processAllPhase,
        isPDFExporterOpen,
        setIsPDFExporterOpen,
        toast
    } = props;
    return(
        <span className={currentNavOption === "create-docs" ? "visible" : "hidden"}>
        <h1 className="h-text-lg font-bold mb-4"> <DocumentIcon className="w-6 h-6" /> Documentation </h1>
        {transcriptWords.length > 0 ? <div>
            
            <div className="mt-4">
                <h2 className="text-lg font-bold mb-2">Generated Summary</h2>

                {markdownSummary && <AlertDialog >
                    <AlertDialogTrigger className="px-4 py-2 rounded">
                        Preview and Edit Doc
                    </AlertDialogTrigger>
                    <AlertDialogContent className="w-screen h-screen  max-w-full shadow-xl rounded-lg p-6 bg-white">
                        <AlertDialogHeader>
                            <AlertDialogTitle className="text-xl font-bold">
                                <div className="flex justify-between">
                                    <span>Document</span>
                                    <AlertDialogCancel className="mr-2">Close</AlertDialogCancel>
                                </div>
                            </AlertDialogTitle>
                            <AlertDialogDescription className="  mt-4 text-sm text-gray-700">
                                <div className="flex items-center mb-2">
                                    <label className="mr-2">Preview Mode</label>
                                    <input
                                        type="checkbox"
                                        checked={markdownPreviewMode}
                                        onChange={() => setMarkdownPreviewMode(!markdownPreviewMode)}
                                    />
                                </div>

                                {markdownPreviewMode ? (
                                    <div className="bg-gray-100 p-4 rounded-lg h-[80vh] overflow-y-auto">
                                        <div className="prose prose-lg prose-blue prose-headings:font-bold prose-headings:text-gray-900 overflow-y-auto">
                                           

                                            {renderWithVideos(markdownSummary)}
                                        </div>
                                    </div>
                                ) : (
                                    <textarea
                                        className="w-full p-2 border h-[80vh] border-gray-300 rounded-lg overflow-y-auto"
                                        value={markdownSummary}
                                        onChange={(e) => setMarkdownSummary(e.target.value)}
                                    />
                                )}


                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        {/* <AlertDialogFooter className="mt-4">
                            
                            
                        </AlertDialogFooter> */}
                    </AlertDialogContent>
                </AlertDialog>}



            </div>
        </div> :

            <div>

             

            </div>}

        {(cursorEvenData && cursorEvenData.length > 0) ? (
            <AlertDialog >
                <AlertDialogTrigger
                    className="px-4 py-2 rounded w-full mt-4"
                    onClick={() => {
                        setCurrentSlide(-1)
                        setCurrentSlideIndex(-1)
                        setCurrentSlideCaption(" ")
                        if (slides.length > 0) {
                            if (slideImageRef.current) {
                                slideImageRef.current.src = slides[0].base64Image;
                            }
                            setCurrentSlideCaption(slides[0].caption)
                        }

                    }}
                >
                    <Button className="w-full">
                        Generate Slides
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="w-[1200px] h-[800px] max-w-full shadow-xl rounded-lg p-6">
                    <AlertDialogHeader>
                        <AlertDialogTitle className="text-xl font-bold">
                            <div className="flex justify-between">

                                <div className="flex items-center">
                                    <span className="mr-2">✏️</span>
                                    <Input
                                        type="text"
                                        defaultValue={slideTitle ? slideTitle : "Presentation Title"}
                                        onInput={(e) => setSlideTitle((e.target as HTMLInputElement).value)}
                                        className="text-xl font-bold p-2 rounded-lg"
                                    />
                                </div>
                                <div>
                                    <Button
                                        onClick={() => {
                                            if (slides.length > 0) {
                                                const userConfirmed = window.confirm("Your current slides will be erased if you proceed. Do you want to continue?");
                                                if (!userConfirmed) {
                                                    return;
                                                }
                                            }
                                            processAllSlidesWithAnnotation();
                                        }}
                                        disabled={isProcessingAllSlides || slidePreparationProcessing || isAnnotating}
                                        variant="link"
                                        className="text-xs">
                                        {isProcessingAllSlides ? 
                                            (processAllPhase === "annotating" ? 
                                                `Annotating... (${annotationProgress}%)` : 
                                                `Processing... ${slidePreparationProgressPercentage}`
                                            ) : 
                                            "Annotate and Create Slides"
                                        }
                                    </Button>
                                    <Button
                                        onClick={() => {
                                            if (slides.length > 0) {
                                                const userConfirmed = window.confirm("Your current slides will be erased if you proceed. Do you want to continue?");
                                                if (!userConfirmed) {
                                                    return;
                                                }
                                            }
                                            processSlidesInBatches();
                                        }}
                                        disabled={slidePreparationProcessing || isAnnotating}
                                        variant="link"
                                        className="text-xs">
                                        {slidePreparationProcessing || isAnnotating ? `Processing... ${isAnnotating ? "" : slidePreparationProgressPercentage}` : "Process Slides"}
                                    </Button>
                                    <Button
                                        onClick={() => setIsPDFExporterOpen(true)}
                                        disabled={slides.length === 0}
                                        variant="link"
                                        className="text-xs">
                                        📄 Download as DOCX/PDF
                                    </Button>
                                    {!showAnnotation ? (<Button
                                        disabled={isAnnotating}
                                        onClick={() => {
                                            if (slides.length > 0) {
                                                const userConfirmed = window.confirm("Your current slides will be erased if you proceed. Do you want to continue?");
                                                if (!userConfirmed) {
                                                    return;
                                                }
                                            }
                                            setSlides([])
                                            setCurrentSlide(-1)
                                            setCurrentSlideCaption(" ")
                                            processAllAnnotations()

                                        }} variant="link" className="text-xs">
                                        {isAnnotating ? `Annotating... (${annotationProgress}%)` : "Annotate clicks (Red Boxes)"}
                                    </Button>) : (
                                        <Button
                                            disabled={true}
                                            variant="link" className="text-xs">
                                            ✅ Annotations Complete
                                        </Button>
                                    )}

                                    <Button onClick={() => saveSlideAndShareLink()} disabled={isSavingSlides} variant="link" className="text-xs">

                                        {isSavingSlides ? 'Saving...' : '🔗 Save & Share Link'}

                                    </Button>
                                    {sharableSlidesLink != "" && (
                                        <Button onClick={() => {
                                            navigator.clipboard.writeText(sharableSlidesLink);
                                            toast({
                                                title: "Link copied to clipboard",
                                            });
                                        }} variant="link" className="text-xs"> 🔗 Copy Sharable Link</Button>
                                    )}
                                    {sharableSlidesLink != "" && (
                                        <Button onClick={() => {
                                            navigator.clipboard.writeText(sharableSlidesLink + "&embed=true");
                                            toast({
                                                title: "Link copied to clipboard",
                                            });
                                        }} variant="link" className="text-xs"> 🔗 Copy Embed Link</Button>
                                    )}
                                    <AlertDialogCancel className="mr-2">Close</AlertDialogCancel>
                                </div>

                            </div>
                        </AlertDialogTitle>
                        <AlertDialogDescription className="mt-4 text-sm">
                            <div className="flex justify-center items-center w-full">
                                {/* First Column: Slide Elements */}
                                <div className="flex text-primary flex-col items-center w-1/4 space-y-4 overflow-y-auto h-[700px]" >
                                    <span>Slides ({currentSlideIndex + 1}/{slides.length})</span>
                                    {slides && slides.map((slide, index) => (
                                        <Card
                                            key={index}
                                            className={`w-full max-w-xs ${index === currentSlideIndex ? 'border-4' : ''}`}
                                            onClick={() => {
                                                handleNextSlide(index);
                                                setIsEditingCaption(false)
                                            }}>
                                            <CardContent className="flex justify-center items-center">
                                                <img src={slide.base64Image} className="w-full h-auto object-contain mt-4" alt={`Slide ${index}`} />
                                            </CardContent>
                                            <CardFooter>
                                                <div className="text-sm font-medium mt-2">
                                                    <b># Step {index + 1} </b>
                                                    <br />
                                                    <b># Original ID: {slide.index}</b>
                                                    <br />
                                                    <div className="relative group mt-2">
                                                        <span >{slide.caption}</span>

                                                    </div>

                                                    <div className="flex justify-between items-center">
                                                        <small>⏳ {slide.timestamp.toFixed(2)}s </small>
                                                        <div>
                                                            {/* <Button onClick={() => {
                                                                // Logic to edit the slide caption
                                                                const newCaption = prompt("Edit the caption:", slide.caption);
                                                                if (newCaption !== null) {
                                                                    const updatedSlides = slides.map((s, i) => i === index ? { ...s, caption: newCaption } : s);
                                                                    setSlides(updatedSlides);
                                                                }
                                                            }} variant="link" className="ml-2">✏️ Edit</Button> */}
                                                            <Button onClick={() => {
                                                                const updatedSlides = slides.filter((_, i) => i !== index);
                                                                setSlides(updatedSlides);
                                                                
                                                                // Determine which slide to show after deletion
                                                                if (updatedSlides.length > 0) {
                                                                    let newIndex;
                                                                    
                                                                    if (index === currentSlideIndex) {
                                                                        // If deleting the currently viewed slide
                                                                        // If we're deleting from the beginning, stay at 0 to show next slide
                                                                        // Otherwise try to maintain position or go to previous if last
                                                                        if (currentSlideIndex === 0) {
                                                                            newIndex = 0; // Stay at first position to show what was slide 2
                                                                            // Force a state change by temporarily setting to -1
                                                                            setCurrentSlideIndex(-1);
                                                                            setCurrentSlideCaption("");
                                                                            if (slideImageRef.current) {
                                                                                slideImageRef.current.src = "";
                                                                            }
                                                                            // Then immediately set to correct values
                                                                            setTimeout(() => {
                                                                                setCurrentSlideIndex(0);
                                                                                const newSlide = updatedSlides[0];
                                                                                if (newSlide) {
                                                                                    setCurrentSlideCaption(newSlide.caption);
                                                                                    if (slideImageRef.current) {
                                                                                        slideImageRef.current.src = newSlide.base64Image;
                                                                                    }
                                                                                }
                                                                            }, 0);
                                                                            toast({
                                                                                title: `Slide with orignal ID ${slide.index} deleted!`,
                                                                                variant: "destructive"
                                                                            });
                                                                            return; // Exit early for index 0 case
                                                                        } else {
                                                                            newIndex = Math.min(currentSlideIndex, updatedSlides.length - 1);
                                                                        }
                                                                    } else if (index < currentSlideIndex) {
                                                                        // If deleting a slide before current, adjust index down
                                                                        newIndex = currentSlideIndex - 1;
                                                                    } else {
                                                                        // If deleting a slide after current, keep current index
                                                                        newIndex = currentSlideIndex;
                                                                    }
                                                                    
                                                                    // Force immediate update of the display
                                                                    setCurrentSlideIndex(newIndex);
                                                                    if (updatedSlides[newIndex]) {
                                                                        const newSlide = updatedSlides[newIndex];
                                                                        setCurrentSlideCaption(newSlide.caption);
                                                                        if (slideImageRef.current) {
                                                                            // Force refresh the image
                                                                            slideImageRef.current.src = "";
                                                                            setTimeout(() => {
                                                                                if (slideImageRef.current) {
                                                                                    slideImageRef.current.src = newSlide.base64Image;
                                                                                }
                                                                            }, 10);
                                                                        }
                                                                    }
                                                                } else {
                                                                    // No slides left, clear everything
                                                                    if (slideImageRef.current) {
                                                                        slideImageRef.current.src = "";
                                                                    }
                                                                    setCurrentSlideCaption("");
                                                                    setCurrentSlideIndex(-1);
                                                                }
                                                                
                                                                toast({
                                                                    title: `Slide with orignal ID ${slide.index} deleted!`,
                                                                    variant: "destructive"
                                                                })
                                                            }} variant="link" className="ml-2">🗑️ Delete</Button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </CardFooter>
                                        </Card>
                                    ))}
                                </div>
                                {/* Second Column: Current Slide Card */}
                                <div className="flex flex-col items-center w-3/4 overflow-y-auto h-[700px] ml-4">
                                    <Card className={"w-full max-w-4xl"}>
                                        <CardContent>
                                            <img ref={slideImageRef} className="w-full h-auto mt-4" />
                                        </CardContent>
                                        {currentSlideIndex >= 0 && (<CardFooter>
                                            {currentSlideCaption !== "" ? (
                                                <div className="text-center text-xl font-bold mt-4 w-full">
                                                    {isEditingCaption ? (
                                                        <div className="w-full">
                                                            <div className="flex items-center mt-2 w-full space-x-2 text-xl">
                                                                <Textarea
                                                                    value={editedCaption}
                                                                    onChange={(e) => setEditedCaption(e.target.value)}
                                                                    className="flex-grow w-4/5"
                                                                />
                                                                <Button
                                                                    onClick={() => {
                                                                        if (slidePreparationProcessing) {
                                                                            toast({
                                                                                title: "Please wait for all the slides to be generated",
                                                                                variant: "destructive"
                                                                            })
                                                                            setIsEditingCaption(false);
                                                                            return;
                                                                        }
                                                                        console.log("Updating...")
                                                                        const updatedSlides = slides.map((slide, index) =>
                                                                            index === currentSlideIndex ? { ...slide, caption: editedCaption } : slide
                                                                        );
                                                                        // console.log(updatedSlides[currentSlideIndex])

                                                                        setSlides(updatedSlides);
                                                                        setIsEditingCaption(false);
                                                                        setCurrentSlideCaption(editedCaption)

                                                                    }}
                                                                    className="w-1/5"
                                                                >
                                                                    Save
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <div
                                                            onClick={() => {
                                                                setEditedCaption(currentSlideCaption);
                                                                setIsEditingCaption(true);
                                                            }}
                                                        >

                                                            {currentSlideCaption}

                                                        </div>
                                                    )}
                                                </div>
                                            ) : (
                                                <div className="flex flex-col items-center">
                                                    <Skeleton className=" w-full rounded-xl mt-4" />
                                                    <div className="space-y-2">
                                                        <Skeleton className="h-4 w-[250px]" />
                                                        <Skeleton className="h-4 w-[200px]" />
                                                    </div>
                                                </div>
                                            )}
                                        </CardFooter>)}
                                    </Card>
                                    {currentSlideIndex >= 0 ? (<div className="flex space-x-4 mt-2">
                                        <Button
                                            variant="link"
                                            onClick={() => {
                                                handleNextSlide(currentSlideIndex - 1 >= 0 ? currentSlideIndex - 1 : 0)
                                            }}
                                            disabled={currentSlideIndex - 1 < 0}
                                        >
                                            Previous
                                        </Button>
                                        <Button
                                            variant="link"
                                            onClick={() => {
                                                handleNextSlide(currentSlideIndex + 1 < slides.length ? currentSlideIndex + 1 : slides.length - 1)
                                            }}
                                            disabled={currentSlideIndex + 1 >= slides.length}
                                        >
                                            Next
                                        </Button>
                                        {!isEditingCaption && (
                                            <Button
                                                onClick={() => {
                                                    setEditedCaption(currentSlideCaption);
                                                    setIsEditingCaption(true);
                                                }}
                                                variant="link"
                                            >
                                                ✏️ Edit Caption
                                            </Button>)}
                                    </div>) :

                                        <div className="flex justify-center items-center h-full">
                                            {slides.length > 0 && !slidePreparationProcessing && !isProcessingAllSlides ? (<Button
                                                onClick={() => {
                                                    handleNextSlide(0)
                                                }}
                                            >
                                                Start from first slide 🙋‍♀️
                                            </Button>) : (<Button
                                                onClick={() => {
                                                    if (slides.length > 0) {
                                                        const userConfirmed = window.confirm("Your current slides will be erased if you proceed. Do you want to continue?");
                                                        if (!userConfirmed) {
                                                            return;
                                                        }
                                                    }
                                                    processAllSlidesWithAnnotation();
                                                }}
                                                disabled={isProcessingAllSlides || slidePreparationProcessing || isAnnotating}
                                                variant="outline">
                                                {isProcessingAllSlides ? 
                                                    (processAllPhase === "annotating" ? 
                                                        `Annotating... (${annotationProgress}%)` : 
                                                        `Processing... ${slidePreparationProgressPercentage}`
                                                    ) : 
                                                    (slidePreparationProcessing ? 
                                                        `Processing... ${slidePreparationProgressPercentage}` : 
                                                        "Annotate and Create Slides"
                                                    )
                                                }
                                            </Button>)}

                                            {((slidePreparationProcessing || isProcessingAllSlides) && slides.length === 0) && (<div>
                                                <span className="text-sm"></span>
                                            </div>)}
                                        </div>

                                    }
                                </div>
                            </div>
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    {/* <AlertDialogFooter className="mt-4">
                            
                            
                        </AlertDialogFooter> */}
                </AlertDialogContent>
            </AlertDialog>) : (<div> ⚠️ No Cursor Data Loaded, <b>Automatic slides not available. </b>
                <DownloadApp />
            </div>)}
            
            {/* PDF Exporter Modal */}
            <SlidePDFExporter
                slides={slides}
                slideTitle={slideTitle}
                isOpen={isPDFExporterOpen}
                onClose={() => setIsPDFExporterOpen(false)}
                toast={toast}
            />
    </span>
    );
}