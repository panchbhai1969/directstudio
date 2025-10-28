import React from "react";
import { ZoomIn } from "lucide-react";
import { Field, Switch, Label } from "@headlessui/react";
import { Button } from "@/components/ui/button";
import { ZoomDirectorSegment, CursorEvent } from "@/types/videoSegemnts";
import ZoomSegmentEditor from "@/components/ZoomSegmentEditor";
import DownloadApp from "@/components/DownloadApp";

interface ZoomDirectorProps {
    currentNavOption: string;
    cursorEvenData: CursorEvent[] | null;
    applyZoomDirector: boolean;
    setApplyZoomDirector: (apply: boolean) => void;
    selectedDirMotionDesc: string;
    handleFormSubmit: (event: React.FormEvent) => void;
    formData: any;
    handleInputChange: (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
    zoomDirectorSegments: ZoomDirectorSegment[];
    setZoomDirectorSegments: (segments: ZoomDirectorSegment[]) => void;
    boxPositionX: number;
    setBoxPositionX: (x: number) => void;
    boxPositionY: number;
    setBoxPositionY: (y: number) => void;
    boxZoom: number;
    setBoxZoom: (zoom: number) => void;
    setBoxShow: (show: boolean) => void;
    setCurrentTime: (time: number) => void;
    currentTime: number;
    setApplyZoomDirectorPreview: (preview: boolean) => void;
}

export default function ZoomDirector(props: ZoomDirectorProps) {
    const {
        currentNavOption,
        cursorEvenData,
        applyZoomDirector,
        setApplyZoomDirector,
        selectedDirMotionDesc,
        handleFormSubmit,
        formData,
        handleInputChange,
        zoomDirectorSegments,
        setZoomDirectorSegments,
        boxPositionX,
        setBoxPositionX,
        boxPositionY,
        setBoxPositionY,
        boxZoom,
        setBoxZoom,
        setBoxShow,
        setCurrentTime,
        currentTime,
        setApplyZoomDirectorPreview
    } = props;
    return (
        <span className={currentNavOption === "zoom-director" ? "visible" : "hidden"}>
                                                        <h1 className="h-text-lg font-bold mb-4" > <ZoomIn className="w-6 h-6" /> Zoom Direction</h1>
                                                        {cursorEvenData ? (<div className="p-4">

                                                            <Field className="flex items-center mb-4">
                                                                <Switch
                                                                    checked={applyZoomDirector}
                                                                    onChange={

                                                                        () => {
                                                                            setApplyZoomDirector(!applyZoomDirector)
                                                                        }

                                                                    }
                                                                    // disabled={!videoSrc}
                                                                    className="group relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 data-[checked]:bg-green-600"
                                                                >
                                                                    <span
                                                                        aria-hidden="true"
                                                                        className="pointer-events-none inline-block size-5 transform rounded-full shadow ring-0 transition duration-200 ease-in-out group-data-[checked]:translate-x-5"
                                                                    />
                                                                </Switch>
                                                                <Label className="ml-3 text-sm">
                                                                    <span className="font-medium">Use Zoom Direction ({applyZoomDirector ? "on" : "off"})</span>
                                                                </Label>
                                                            </Field>

                                                            <div className="border-t" style={{ margin: "1rem 0" }}></div>



                                                            <h1 hidden className="text-sm font-bold mb-4 mt-4">Zoom Director Form</h1>
                                                            <form hidden onSubmit={handleFormSubmit} className="mb-8 space-y-4">

                                                                <div>
                                                                    <label className="text-sm">Motion Direction:</label>
                                                                    <select
                                                                        required
                                                                        name="motionDescription"
                                                                        defaultValue={"Select the motion"}
                                                                        // defaultValue={formData.motionDescription}
                                                                        onChange={(e) => { handleInputChange(e); }}
                                                                        className="border rounded px-2 py-1 w-full"
                                                                    >
                                                                        <option disabled>Select the motion</option>
                                                                        <option>zoomIn</option>
                                                                        <option>zoomOut</option>
                                                                        <option>move</option>
                                                                    </select>
                                                                </div>

                                                                {selectedDirMotionDesc != "none" && (<span>
                                                                    <div>
                                                                        <label>Start Time:</label>
                                                                        <input
                                                                            type="number"
                                                                            name="dirStartTime"
                                                                            value={formData.dirStartTime}
                                                                            onChange={handleInputChange}
                                                                            className="border rounded px-2 py-1 w-full"
                                                                        />
                                                                    </div>
                                                                    <div>
                                                                        <label>End Time:</label>
                                                                        <input
                                                                            type="number"
                                                                            name="dirEndTime"
                                                                            value={formData.dirEndTime}
                                                                            onChange={handleInputChange}
                                                                            className="border rounded px-2 py-1 w-full"
                                                                        />
                                                                    </div>
                                                                </span>)}

                                                                {selectedDirMotionDesc == "zoomIn" && (<span>

                                                                    <div>
                                                                        <label>Target Zoom Level:</label>
                                                                        <input
                                                                            type="number"
                                                                            name="targetZoomLevel"
                                                                            value={formData.targetZoomLevel}
                                                                            onChange={handleInputChange}
                                                                            className="border rounded px-2 py-1 w-full"
                                                                        />
                                                                    </div>
                                                                    <div>
                                                                        <label>Initial Focal Point (X, Y):</label>
                                                                        <div className="flex space-x-2">
                                                                            <input
                                                                                type="number"
                                                                                name="initialFocalPoint.x"
                                                                                value={formData.initialFocalPoint.x}
                                                                                onChange={handleInputChange}
                                                                                className="border rounded px-2 py-1 w-full"
                                                                                placeholder="X"
                                                                            />
                                                                            <input
                                                                                type="number"
                                                                                name="initialFocalPoint.y"
                                                                                value={formData.initialFocalPoint.y}
                                                                                onChange={handleInputChange}
                                                                                className="border rounded px-2 py-1 w-full"
                                                                                placeholder="Y"
                                                                            />
                                                                        </div>
                                                                    </div>
                                                                </span>)}
                                                                {selectedDirMotionDesc == "move" && (<span>
                                                                    <div>
                                                                        <label>New Focal Point (X, Y):</label>
                                                                        <div className="flex space-x-2">
                                                                            <input
                                                                                type="number"
                                                                                name="newFocalPoint.x"
                                                                                value={formData.newFocalPoint.x}
                                                                                onChange={handleInputChange}
                                                                                className="border rounded px-2 py-1 w-full"
                                                                                placeholder="X"
                                                                            />
                                                                            <input
                                                                                type="number"
                                                                                name="newFocalPoint.y"
                                                                                value={formData.newFocalPoint.y}
                                                                                onChange={handleInputChange}
                                                                                className="border rounded px-2 py-1 w-full"
                                                                                placeholder="Y"
                                                                            />
                                                                        </div>
                                                                    </div>

                                                                </span>)}

                                                                {selectedDirMotionDesc != "none" && (<div>
                                                                    <label>Start Segment Time:</label>
                                                                    <input
                                                                        type="number"
                                                                        name="startSegmentTime"
                                                                        value={formData.startSegmentTime}
                                                                        onChange={handleInputChange}
                                                                        className="border rounded px-2 py-1 w-full"
                                                                    />
                                                                </div>)}
                                                                <Button type="submit" variant={"outline"} className=" px-4 py-2 rounded ">
                                                                    Add Segment
                                                                </Button>
                                                            </form>

                                                            <h2 className="text-sm font-bold mb-4">Zoom Director Segments</h2>
                                                           
                                                            {zoomDirectorSegments && (
                                                                <ZoomSegmentEditor
                                                                    key={zoomDirectorSegments.length} // Key forces re-render
                                                                    zoomDirectorSegments={zoomDirectorSegments}

                                                                    onUpdate={(segments) => {
                                                                        setZoomDirectorSegments(segments)
                                                                    }}
                                                                    posX={boxPositionX}
                                                                    posY={boxPositionY}
                                                                    boxZ={boxZoom}
                                                                    setPosX={setBoxPositionX}
                                                                    setPosY={setBoxPositionY}
                                                                    setBoxZ={setBoxZoom}
                                                                    setShowBZ={setBoxShow}
                                                                    setCurrT={setCurrentTime}
                                                                    CurrT={currentTime}
                                                                    setApplyZDir={setApplyZoomDirector}
                                                                    applyZDir={applyZoomDirector}
                                                                    previewMode={setApplyZoomDirectorPreview}

                                                                />)}
                                                            
                                                        </div>) : (<div> ⚠️ No Cursor Data Loaded, <b>No Cool Zooms for you 😝. </b>
                                                            <DownloadApp />
                                                        </div>)}
                                                    </span>
    );
}