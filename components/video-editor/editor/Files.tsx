import React from "react";
import { Button } from "@/components/ui/button";
import { FolderArrowDownIcon, FilmIcon, PhotoIcon } from "@heroicons/react/20/solid";
import { Film, Edit2 } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import DownloadApp from "@/components/DownloadApp";

interface FilesProps {
    currentNavOption: string;
    videos: any[];
    movieId: string;
    setMovieId: (id: string) => void;
    setDialogCreateStory: (open: boolean) => void;
    files: File[];
    handleFileSelect: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function Files(props: FilesProps) {
    const {
        currentNavOption,
        videos,
        movieId,
        setMovieId,
        setDialogCreateStory,
        files,
        handleFileSelect
    } = props;
    return (
        <span className={currentNavOption === "files" ? "visible" : "hidden"}>
                                                        <div className="file-uploader">
                                                            {videos.length < 1 && (
                                                                <div><div className="col-span-full">
                                                                    <div className="mt-2 flex justify-center">
                                                                        <Button
                                                                            id="folder-upload"
                                                                            name="folder-upload"
                                                                            variant="secondary"
                                                                            onClick={() => window.location.href = "?uploadFolder=true"}
                                                                            className="w-full"
                                                                        >
                                                                            <FolderArrowDownIcon /> Open Folder
                                                                        </Button>
                                                                    </div>


                                                                    <DownloadApp />
                                                                </div>
                                                                    {/* Hidden upload section */}
                                                                    <div className="hidden">

                                                                        <div className="col-span-full mt-4">
                                                                            <label htmlFor="cover-photo" className="block font-medium text-primary">
                                                                                Select a video:
                                                                            </label>
                                                                            <div className="mt-2 flex justify-center rounded-lg border border-primary border-dashed border-border px-6 py-10">
                                                                                <div className="text-center">
                                                                                    <PhotoIcon aria-hidden="true" className="mx-auto size-12 " />
                                                                                    <div className="mt-4 flex text-sm/6 ">
                                                                                        <label
                                                                                            htmlFor="file-upload"
                                                                                            className="relative cursor-pointer rounded-md bg-background font-semibold text-link focus-within:ring-2 focus-within:ring-link focus-within:ring-offset-2 focus-within:outline-hidden hover:text-link-hover"
                                                                                        >
                                                                                            <span>Upload a Video</span>
                                                                                            <input id="file-upload" name="file-upload" type="file" accept="video/*" onChange={handleFileSelect} className="sr-only" />
                                                                                        </label>
                                                                                        <p className="pl-1">or drag and drop</p>
                                                                                    </div>
                                                                                    <p className="text-xs/5 ">MP4, WEBM, WAV, AVI... up to 50MB</p>
                                                                                </div>
                                                                            </div>
                                                                        </div>

                                                                    </div></div>)}

                                                            {/* Display the uploaded files */}
                                                            <div className="uploaded-files">
                                                                {files.map((file, index) => {
                                                                    const url = URL.createObjectURL(file);
                                                                    const isImage = file.type.startsWith("image/");
                                                                    const isVideo = file.type.startsWith("video/");

                                                                    return (
                                                                        <div key={index} className="divide-y bordered divide-border overflow-hidden rounded-lg bg-background shadow mt-4">

                                                                            <div className="px-4 py-4 sm:px-6 flex items-center">
                                                                                <Film className="mr-2" />
                                                                                <p className="text-sm mt-2 truncate">{file.name}</p>
                                                                            </div>
                                                                        </div>

                                                                    );
                                                                })}
                                                            </div>
                                                        </div>
                                                    </span>
    );
}