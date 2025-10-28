'use client'

import { useEffect, useState } from 'react';

interface DownloadAppProps {
    mode?: 'default' | 'large';
    onDownloadClick?: (platform: 'mac' | 'windows' | 'chrome') => void;
}

const DownloadApp = ({ mode = 'default', onDownloadClick }: DownloadAppProps) => {
    const [downloadURL, setDownloadURL] = useState<string | null>(null);

    useEffect(() => {
        const fetchDownloadURL = async () => {
            try {
                const response = await fetch('https://version.directstudio.io/current.json');
                const data = await response.json();
                setDownloadURL(data.downloadURL);
            } catch (error) {
                console.error('Failed to fetch download URL:', error);
            }
        };

        fetchDownloadURL();
    }, []);

    const userPlatform = typeof window !== 'undefined' ? navigator.platform : '';
    const isMac = userPlatform.includes('Mac');
    const isWindows = userPlatform.includes('Win');

    if (mode === 'large') {
        return (
            <div className="w-full">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Mac App */}
                    <button
                        id="mac-app-download"
                        onClick={() => {
                            if (downloadURL) {
                                window.location.href = downloadURL;
                            }
                            if (onDownloadClick) {
                                onDownloadClick('mac');
                            }
                        }}
                        className={`relative group rounded-xl p-6 text-left transition-all border-2 ${
                            isMac
                                ? 'bg-primary text-primary-foreground border-primary shadow-lg'
                                : 'bg-card hover:bg-accent border-border hover:border-border/80'
                        }`}
                    >
                        {isMac && (
                            <span className="absolute top-3 right-3 bg-green-500 text-white text-xs px-2 py-1 rounded-md font-medium">
                                Recommended
                            </span>
                        )}
                        <div className="flex items-center gap-3 mb-2">
                            <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
                            </svg>
                            <div>
                                <h3 className="font-semibold text-lg">Mac App</h3>
                                <p className={`text-xs ${isMac ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}>
                                    Full features
                                </p>
                            </div>
                        </div>
                    </button>

                    {/* Windows App */}
                    <button
                        id="windows-app-download"
                        onClick={() => {
                            window.location.href = "https://direct-studio-public.s3.us-east-1.amazonaws.com/windows/setup.exe";
                            if (onDownloadClick) {
                                onDownloadClick('windows');
                            }
                        }}
                        className={`relative group rounded-xl p-6 text-left transition-all border-2 ${
                            isWindows
                                ? 'bg-primary text-primary-foreground border-primary shadow-lg'
                                : 'bg-card hover:bg-accent border-border hover:border-border/80'
                        }`}
                    >
                        {isWindows && (
                            <span className="absolute top-3 right-3 bg-green-500 text-white text-xs px-2 py-1 rounded-md font-medium">
                                Recommended
                            </span>
                        )}
                        <div className="flex items-center gap-3 mb-2">
                            <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M0 3.449L9.75 2.1v9.451H0m10.949-9.602L24 0v11.4H10.949M0 12.6h9.75v9.451L0 20.699M10.949 12.6H24V24l-12.9-1.801"/>
                            </svg>
                            <div>
                                <h3 className="font-semibold text-lg">Windows App</h3>
                                <p className={`text-xs ${isWindows ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}>
                                    Full features
                                </p>
                            </div>
                        </div>
                    </button>

                    {/* Chrome Extension */}
                    <button
                        id="chrome-extension-download"
                        onClick={() => {
                            window.open('https://chromewebstore.google.com/detail/nhnogdhfhomlcjflhmjdhdehidhelceo', '_blank');
                            if (onDownloadClick) {
                                onDownloadClick('chrome');
                            }
                        }}
                        className="relative group rounded-xl p-6 text-left transition-all border-2 bg-card hover:bg-orange-50 dark:hover:bg-orange-950/30 border-orange-200 dark:border-orange-800 hover:border-orange-300 dark:hover:border-orange-700"
                    >
                        <span className="absolute top-3 right-3 bg-orange-500 text-white text-xs px-2 py-1 rounded-md font-medium">
                            Limited
                        </span>
                        <div className="flex items-center gap-3 mb-4">
                            <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 0C8.21 0 4.831 1.757 2.632 4.501l3.953 6.848A5.454 5.454 0 0 1 12 6.545h10.691A12 12 0 0 0 12 0zM1.931 5.47A11.943 11.943 0 0 0 0 12c0 6.012 4.42 10.991 10.189 11.864l3.953-6.847a5.45 5.45 0 0 1-6.865-2.29zm13.342 2.166a5.446 5.446 0 0 1 1.45 5.109l.002.015h7.975c.093-.672.141-1.356.141-2.052 0-2.148-.565-4.165-1.554-5.912zm-2.652 13.854A11.95 11.95 0 0 0 24 12v-.09h-7.975c.016.075.028.15.04.225a5.456 5.456 0 0 1-4.578 6.304z"/>
                            </svg>
                            <div>
                                <h3 className="font-semibold text-lg">Chrome Extension</h3>
                                <p className="text-xs text-muted-foreground">
                                    Browser tabs only
                                </p>
                            </div>
                        </div>

                        {/* Feature comparison list */}
                        <div className="space-y-1.5 text-xs">
                            <div className="flex items-center gap-2">
                                <span className="text-green-600">✅</span>
                                <span className="text-foreground">Browser tab recording</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-green-600">✅</span>
                                <span className="text-foreground">Microphone audio</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-red-500">❌</span>
                                <span className="text-muted-foreground">No face camera</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-red-500">❌</span>
                                <span className="text-muted-foreground">No animated cursor</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-red-500">❌</span>
                                <span className="text-muted-foreground">No system audio</span>
                            </div>
                        </div>
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="col-span-full mt-4 p-4 rounded-lg border border-border">
            <h3 className="text-center font-medium text-primary mb-4">Download Direct Studio</h3>
            <div className="flex flex-col gap-3">
                {/* Mac App */}
                <button
                    id="mac-app-download"
                    onClick={() => {
                        if (downloadURL) {
                            window.location.href = downloadURL;
                        }
                    }}
                    className={`relative rounded-lg p-3 text-center transition-all border ${
                        isMac
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'bg-card hover:bg-accent border-border'
                    }`}
                >
                    {isMac && (
                        <span className="absolute top-1 right-1 bg-green-500 text-white text-[10px] px-1.5 py-0.5 rounded font-medium">
                            For you
                        </span>
                    )}
                    <div className="text-2xl mb-1">🍎</div>
                    <div className="font-medium text-sm">Mac App</div>
                    <div className={`text-[10px] ${isMac ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
                        Full features
                    </div>
                </button>

                {/* Windows App */}
                <button
                    id="windows-app-download"
                    onClick={() => {
                        window.location.href = "https://direct-studio-public.s3.us-east-1.amazonaws.com/windows/setup.exe";
                    }}
                    className={`relative rounded-lg p-3 text-center transition-all border ${
                        isWindows
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'bg-card hover:bg-accent border-border'
                    }`}
                >
                    {isWindows && (
                        <span className="absolute top-1 right-1 bg-green-500 text-white text-[10px] px-1.5 py-0.5 rounded font-medium">
                            For you
                        </span>
                    )}
                    <div className="text-2xl mb-1">🪟</div>
                    <div className="font-medium text-sm">Windows App</div>
                    <div className={`text-[10px] ${isWindows ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
                        Full features
                    </div>
                </button>

                {/* Chrome Extension */}
                <button
                    id="chrome-extension-download"
                    onClick={() => {
                        window.open('https://chromewebstore.google.com/detail/nhnogdhfhomlcjflhmjdhdehidhelceo', '_blank');
                    }}
                    className="w-full relative rounded-lg p-3 text-left transition-all border bg-card hover:bg-orange-50 dark:hover:bg-orange-950/30 border-orange-200 dark:border-orange-800"
                >
                    <span className="absolute top-1 right-1 bg-orange-500 text-white text-[10px] px-1.5 py-0.5 rounded font-medium">
                        Limited
                    </span>
                    <div className="flex items-center gap-2 mb-2">
                        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 0C8.21 0 4.831 1.757 2.632 4.501l3.953 6.848A5.454 5.454 0 0 1 12 6.545h10.691A12 12 0 0 0 12 0zM1.931 5.47A11.943 11.943 0 0 0 0 12c0 6.012 4.42 10.991 10.189 11.864l3.953-6.847a5.45 5.45 0 0 1-6.865-2.29zm13.342 2.166a5.446 5.446 0 0 1 1.45 5.109l.002.015h7.975c.093-.672.141-1.356.141-2.052 0-2.148-.565-4.165-1.554-5.912zm-2.652 13.854A11.95 11.95 0 0 0 24 12v-.09h-7.975c.016.075.028.15.04.225a5.456 5.456 0 0 1-4.578 6.304z"/>
                        </svg>
                        <div>
                            <div className="font-medium text-sm">Chrome Extension</div>
                            <div className="text-[10px] text-muted-foreground">Browser only</div>
                        </div>
                    </div>

                    {/* Feature list inside the card */}
                    <div className="space-y-1 text-[10px] mt-2">
                        <div className="flex items-center gap-1">
                            <span className="text-green-600">✅</span>
                            <span className="text-foreground">Browser tab recording</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <span className="text-green-600">✅</span>
                            <span className="text-foreground">Microphone audio</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <span className="text-red-500">❌</span>
                            <span className="text-muted-foreground">No face camera</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <span className="text-red-500">❌</span>
                            <span className="text-muted-foreground">No animated cursor</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <span className="text-red-500">❌</span>
                            <span className="text-muted-foreground">No system audio</span>
                        </div>
                    </div>
                </button>
            </div>
        </div>
    );
};

export default DownloadApp;
