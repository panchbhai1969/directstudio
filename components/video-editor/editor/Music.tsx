import React, { useState, useEffect, useRef } from "react";
import { MusicIcon, Play, Pause, Search, Loader2, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { MovieSegment } from "@/types/videoSegemnts";
import { ScrollArea } from "@/components/ui/scroll-area";

interface MusicProps {
    currentNavOption: string;
    hashCalculator: (file: File) => Promise<string>;
    uploadToSignedUrl: (file: File, hash: string, type: string) => void;
    setMovieSegments: React.Dispatch<React.SetStateAction<MovieSegment[]>>;
}

interface MusicTrack {
    id: string;
    title: string;
    filename: string;
    url: string;
    size?: number;
    lastModified?: string;
}

export default function Music(props: MusicProps) {
    const {
        currentNavOption,
        hashCalculator,
        uploadToSignedUrl,
        setMovieSegments
    } = props;

    const [musicLibrary, setMusicLibrary] = useState<MusicTrack[]>([]);
    const [filteredLibrary, setFilteredLibrary] = useState<MusicTrack[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [playingTrackId, setPlayingTrackId] = useState<string | null>(null);
    const [selectedTrackId, setSelectedTrackId] = useState<string | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    // Fetch music library on component mount
    useEffect(() => {
        fetchMusicLibrary();
    }, []);

    // Filter library based on search query
    useEffect(() => {
        if (searchQuery) {
            const filtered = musicLibrary.filter(track => 
                track.title.toLowerCase().includes(searchQuery.toLowerCase())
            );
            setFilteredLibrary(filtered);
        } else {
            setFilteredLibrary(musicLibrary);
        }
    }, [searchQuery, musicLibrary]);

    const fetchMusicLibrary = async () => {
        setIsLoading(true);
        try {
            const response = await fetch('/api/music-library');
            const data = await response.json();
            if (data.tracks) {
                setMusicLibrary(data.tracks);
                setFilteredLibrary(data.tracks);
            }
        } catch (error) {
            console.error('Failed to fetch music library:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const togglePlayPreview = (track: MusicTrack) => {
        if (playingTrackId === track.id) {
            // Stop playing
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current = null;
            }
            setPlayingTrackId(null);
        } else {
            // Start playing new track
            if (audioRef.current) {
                audioRef.current.pause();
            }
            const audio = new Audio(track.url);
            audio.volume = 0.5;
            audio.play();
            audioRef.current = audio;
            setPlayingTrackId(track.id);

            // Auto stop when track ends
            audio.addEventListener('ended', () => {
                setPlayingTrackId(null);
                audioRef.current = null;
            });
        }
    };

    const selectTrackFromLibrary = async (track: MusicTrack) => {
        setSelectedTrackId(track.id);
        
        // Fetch the audio file to process it
        try {
            const response = await fetch(track.url);
            const blob = await response.blob();
            const file = new File([blob], track.filename, { type: 'audio/mpeg' });
            
            const mh5hashvalue = await hashCalculator(file);
            uploadToSignedUrl(file, mh5hashvalue, "mp3");

            const audioElement = document.createElement('audio');
            audioElement.src = track.url;
            audioElement.onloadedmetadata = () => {
                const duration = audioElement.duration;
                console.log(`Audio duration: ${duration} seconds`);
                
                const reader = new FileReader();
                reader.readAsDataURL(blob);
                reader.onloadend = () => {
                    let base64String = reader.result?.toString();

                    setMovieSegments(prev => {
                        const updatedMovieSegments = [...prev];
                        updatedMovieSegments.forEach(segment => {
                            if (segment.audioTracks && segment.audioTracks.length > 1) {
                                segment.audioTracks[1].md5HashValue = mh5hashvalue;
                                segment.audioTracks[1].src = base64String || "";
                            } else {
                                segment.audioTracks = [{
                                    md5HashValue: "",
                                    src: "",
                                    start: 0,
                                    end: 0,
                                    volume: 0.15
                                }, {
                                    md5HashValue: mh5hashvalue,
                                    src: base64String || "",
                                    start: 0,
                                    end: duration,
                                    volume: 0.15
                                }];
                            }
                        });
                        return updatedMovieSegments;
                    });
                };
            };
        } catch (error) {
            console.error('Failed to select track:', error);
        }
    };
    return(
        <span className={currentNavOption === "music" ? "visible" : "hidden"}>
        <h1 className="h-text-lg font-bold mb-4"> <MusicIcon className="w-6 h-6" /> Music </h1>
        <div className="space-y-6">
            {/* Music Library Section */}
            <div className="space-y-4">
                <div className="flex items-center justify-end">
                    <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={fetchMusicLibrary}
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            "Refresh"
                        )}
                    </Button>
                </div>
                
                {/* Search Bar */}
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                        type="text"
                        placeholder="Search music..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                    />
                </div>

                {/* Music List */}
                <ScrollArea className="h-64 rounded-md border">
                    {isLoading ? (
                        <div className="flex items-center justify-center h-32">
                            <Loader2 className="w-6 h-6 animate-spin" />
                        </div>
                    ) : filteredLibrary.length === 0 ? (
                        <div className="flex items-center justify-center h-32 text-gray-500">
                            {searchQuery ? "No tracks found" : "No music available"}
                        </div>
                    ) : (
                        <div className="p-2">
                            {filteredLibrary.map((track) => (
                                <div
                                    key={track.id}
                                    className={`flex items-center gap-2 p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors ${
                                        selectedTrackId === track.id ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                                    }`}
                                >
                                    <input
                                        type="checkbox"
                                        checked={selectedTrackId === track.id}
                                        onChange={() => {
                                            // Stop any playing audio when selecting/deselecting
                                            if (audioRef.current) {
                                                audioRef.current.pause();
                                                audioRef.current = null;
                                                setPlayingTrackId(null);
                                            }
                                            
                                            if (selectedTrackId === track.id) {
                                                // Deselect if already selected
                                                setSelectedTrackId(null);
                                                setMovieSegments(prev => {
                                                    const updatedMovieSegments = [...prev];
                                                    updatedMovieSegments.forEach(segment => {
                                                        if (segment.audioTracks && segment.audioTracks.length > 1) {
                                                            segment.audioTracks[1].md5HashValue = "";
                                                            segment.audioTracks[1].src = "";
                                                        }
                                                    });
                                                    return updatedMovieSegments;
                                                });
                                            } else {
                                                // Select the track
                                                selectTrackFromLibrary(track);
                                            }
                                        }}
                                        className="w-4 h-4 text-blue-600 cursor-pointer"
                                    />
                                    <Button
                                        size="sm"
                                        variant="ghost"
                                        className="p-1"
                                        onClick={() => togglePlayPreview(track)}
                                    >
                                        {playingTrackId === track.id ? (
                                            <Pause className="w-4 h-4" />
                                        ) : (
                                            <Play className="w-4 h-4" />
                                        )}
                                    </Button>
                                    <div 
                                        className="flex items-center gap-2 flex-1 min-w-0 cursor-pointer"
                                        onClick={() => {
                                            // Stop any playing audio when selecting/deselecting
                                            if (audioRef.current) {
                                                audioRef.current.pause();
                                                audioRef.current = null;
                                                setPlayingTrackId(null);
                                            }
                                            
                                            if (selectedTrackId === track.id) {
                                                // Deselect if already selected
                                                setSelectedTrackId(null);
                                                setMovieSegments(prev => {
                                                    const updatedMovieSegments = [...prev];
                                                    updatedMovieSegments.forEach(segment => {
                                                        if (segment.audioTracks && segment.audioTracks.length > 1) {
                                                            segment.audioTracks[1].md5HashValue = "";
                                                            segment.audioTracks[1].src = "";
                                                        }
                                                    });
                                                    return updatedMovieSegments;
                                                });
                                            } else {
                                                // Select the track
                                                selectTrackFromLibrary(track);
                                            }
                                        }}
                                    >
                                        <Volume2 className="w-4 h-4 text-gray-400 flex-shrink-0" />
                                        <span className="text-sm truncate">
                                            {track.title}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </ScrollArea>
            </div>
            {/* Background Sounds Section */}
            <Card hidden={true}>
                <CardContent className="p-4">
                    <h2 className="text-lg font-semibold mb-3">Background Sounds</h2>
                    <div className="space-y-4">
                        <div>
                            <Label htmlFor="background-audio-upload" className="block text-sm font-medium mb-2">
                                Upload Background Audio
                            </Label>
                            <Input
                                id="background-audio-upload"
                                type="file"
                                accept="audio/*"
                                className="w-full"
                                onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                        const mh5hashvalue = await hashCalculator(file);

                                    }
                                }}
                            />
                        </div>
                        <div hidden={true} >
                            <Label htmlFor="background-audio-prompt" className="block text-sm font-medium mb-2">
                                Generate Background Audio
                            </Label>
                            <Textarea
                                id="background-audio-prompt"
                                placeholder="Describe the background sounds you want to generate..."
                                className="w-full h-20"
                            />
                            <Button className="mt-2 w-full" onClick={() => { }}>
                                Generate Background Audio
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Music Section */}
            <Card>
                <CardContent className="p-4">
                    <h2 className="text-lg font-semibold mb-3">Music</h2>
                    <div className="space-y-4">
                        <div>
                            <Label htmlFor="music-upload" className="block text-sm font-medium mb-2">
                                Upload Music
                            </Label>
                            <Input
                                id="music-upload"
                                type="file"
                                accept="audio/*"
                                className="w-full"
                                onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                        const mh5hashvalue = await hashCalculator(file);
                                        console.log(mh5hashvalue)
                                        uploadToSignedUrl(file, mh5hashvalue, "mp3")

                                        const audioElement = document.createElement('audio');
                                        audioElement.src = URL.createObjectURL(file);
                                        audioElement.onloadedmetadata = () => {
                                            const duration = audioElement.duration;
                                            console.log(`Audio duration: ${duration} seconds`);
                                            const reader = new FileReader();
                                            reader.readAsDataURL(file);
                                            reader.onloadend = () => {
                                                console.log("Loaded Reader")
                                                let base64String = reader.result?.toString();

                                                setMovieSegments(prev => {
                                                    console.log("iterating")
                                                    const updatedMovieSegments = [...prev];
                                                    updatedMovieSegments.forEach(segment => {
                                                        if (segment.audioTracks && segment.audioTracks.length > 1) {
                                                            segment.audioTracks[1].md5HashValue = mh5hashvalue;
                                                            segment.audioTracks[1].src = base64String || "";
                                                        }
                                                        else {
                                                            segment.audioTracks = [{
                                                                md5HashValue: "",
                                                                src: "",
                                                                start: 0,
                                                                end: 0,
                                                                volume: 0.15
                                                            }, {
                                                                md5HashValue: mh5hashvalue,
                                                                src: base64String || "",
                                                                start: 0,
                                                                end: duration,
                                                                volume: 0.15
                                                            }];
                                                        }
                                                    });

                                                    return updatedMovieSegments;


                                                }

                                                );
                                                console.log("Loaded Music")
                                            };
                                        };



                                    }
                                }}
                            />
                        </div>
                        
                    </div>
                </CardContent>
                <CardFooter>
                    <Button variant="destructive" className="w-full" onClick={() => {
                        setMovieSegments(prev => {
                            const updatedMovieSegments = [...prev];
                            updatedMovieSegments.forEach(segment => {
                                if (segment.audioTracks && segment.audioTracks.length > 1) {
                                    segment.audioTracks[1].md5HashValue = "";
                                    segment.audioTracks[1].src = "";
                                }
                            });
                            return updatedMovieSegments;
                        });
                    }}>
                        Delete Background Music
                    </Button>
                </CardFooter>
            </Card>
        </div>
    </span>
    );
}