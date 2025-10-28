import React from "react";
import { FaceSmileIcon } from "@heroicons/react/20/solid";
import { Field, Switch, Label } from "@headlessui/react";
import DownloadApp from "@/components/DownloadApp";

interface FaceCameraProps {
    currentNavOption: string;
    faceFiles: File[];
    showFace: boolean;
    setShowFace: (show: boolean) => void;
    useFaceVideoOffset: boolean;
    setUseFaceVideoOffset: (use: boolean) => void;
    handleFaceVideoUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function FaceCamera(props: FaceCameraProps) {
    const {
        currentNavOption,
        faceFiles,
        showFace,
        setShowFace,
        useFaceVideoOffset,
        setUseFaceVideoOffset,
        handleFaceVideoUpload
    } = props;
    return(
        <span className={currentNavOption === "face-camera" ? "visible" : "hidden"}>
                                                        <h1 className="h-text-lg font-bold mb-4"> <FaceSmileIcon className="w-6 h-6" /> Face Camera </h1>

                                                        {faceFiles.length > 0 ? (<Field className="flex items-center mb-4">
                                                            <Switch
                                                                checked={showFace}
                                                                onChange={

                                                                    () => {
                                                                        // console.log("showFace", showFace)
                                                                        setShowFace(!showFace)
                                                                    }

                                                                }
                                                                // disabled={!videoSrc}
                                                                className="group relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent bg-gray-200 transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2 data-[checked]:bg-indigo-600"
                                                            >
                                                                <span
                                                                    aria-hidden="true"
                                                                    className="pointer-events-none inline-block size-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out group-data-[checked]:translate-x-5"
                                                                />
                                                            </Switch>
                                                            <Label className="ml-3 text-sm">
                                                                <span className="font-medium text-gray-900">Show Face Camera</span>
                                                            </Label>
                                                        </Field>) : (<div>⚠️ No Face Files Uploaded

                                                            <DownloadApp />
                                                        </div>)}
                                                        
                                                        {faceFiles.length > 0 && (<Field className="flex items-center mb-4">
                                                            <Switch
                                                                checked={useFaceVideoOffset}
                                                                onChange={() => setUseFaceVideoOffset(!useFaceVideoOffset)}
                                                                className="group relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent bg-gray-200 transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2 data-[checked]:bg-indigo-600"
                                                            >
                                                                <span
                                                                    aria-hidden="true"
                                                                    className="pointer-events-none inline-block size-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out group-data-[checked]:translate-x-5"
                                                                />
                                                            </Switch>
                                                            <Label className="ml-3 text-sm">
                                                                <span className="font-medium text-gray-900">Apply Sync Offset</span>
                                                            </Label>
                                                        </Field>)}
                                                        
                                                        {faceFiles.length < 1 ? (<label>
                                                            Upload Face-Camera Recording:
                                                            <input type="file" accept="video/*" onChange={handleFaceVideoUpload} />
                                                        </label>) : (<div>✅ 🤩 Face files uploaded </div>)}

                                                    </span>
    );
}