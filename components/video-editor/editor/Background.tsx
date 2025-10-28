import { Switch, Field, Label } from "@headlessui/react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";

interface BackgroundProps {
    currentNavOption: string;
    useBackground: boolean;
    setUseBackground: (value: boolean) => void;
    BGImageCache: HTMLImageElement | undefined;
    setBGImageCache: (image: HTMLImageElement) => void;
    setCustomSize: (value: boolean) => void;
    videoSrc: string | null;
    scaleDownFactorBG: number;
    setScaleDownFactorBG: (value: number) => void;
    WebGLCanvasRef: React.RefObject<any>;
    BGFiles: Array<{ source: string; title: string; size?: string }>;
}

export default function Background({
    currentNavOption,
    useBackground,
    setUseBackground,
    BGImageCache,
    setBGImageCache,
    setCustomSize,
    videoSrc,
    scaleDownFactorBG,
    setScaleDownFactorBG,
    WebGLCanvasRef,
    BGFiles
}: BackgroundProps) {
    return (
        <span className={currentNavOption === "background" ? "visible" : "hidden"}>


        <div className="mt-8" >
            <Field className="flex items-center">
                <Switch
                    checked={useBackground}
                    onChange={() => {
                        setCustomSize(false);
                        if (!BGImageCache) {
                            const background = new Image();
                            background.src = "bgoptions/bg.jpg";
                            background.onload = () => {
                                setBGImageCache(background);
                                console.log(BGImageCache);
                            };
                        }
                        setUseBackground(!useBackground);
                    }}
                    disabled={!videoSrc}
                    className="group relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent bg-primary transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 data-[checked]:bg-primary"
                >
                    <span
                        aria-hidden="true"
                        className="pointer-events-none inline-block size-5 transform rounded-full bg-background shadow ring-0 transition duration-200 ease-in-out group-data-[checked]:translate-x-5"
                    />
                </Switch>
                <Label className="ml-3 text-sm">
                    <span className="font-medium text-primary">Use Background</span>
                </Label>
            </Field>

           


            <div className="mt-8 mb-10">
                <label className="block text-sm font-medium">
                    Video Scale Factor ({scaleDownFactorBG})
                </label>
                <Slider
                    value={[scaleDownFactorBG]}
                    min={0}
                    max={3}
                    step={0.01}
                    onValueChange={(value) => { setScaleDownFactorBG(value[0]); WebGLCanvasRef.current?.renderOnce() }}
                    className="mt-2"
                />
            </div>

            <ul role="list" className="grid w-full">
                {BGFiles.map((BGfile) => (
                    <li key={BGfile.source} className="relative col-span-2 sm:col-span-1 mt-4">
                        <div className="group overflow-hidden rounded-lg bg-background ring-2 ring-offset-2 ring-offset-background focus-within:ring-primary"
                            onClick={() => {
                                const background = new Image();
                                background.src = BGfile.source;
                                background.onload = () => {
                                    setBGImageCache(background);
                                    console.log(background);
                                };
                            }}>
                            <img
                                alt=""
                                src={BGfile.source}
                                className="pointer-events-none aspect-10/7 object-cover group-hover:opacity-75"
                            />
                            <Button variant="ghost" className="absolute inset-0 focus:outline-none">
                                <span className="sr-only">View details for {BGfile.title}</span>
                            </Button>
                        </div>
                        {/* <p className="pointer-events-none mt-2 block truncate text-sm font-medium text-primary">{BGfile.title}</p> */}
                        {/* <p className="pointer-events-none block text-sm font-medium text-secondary">{BGfile.size}</p> */}
                    </li>
                ))}
            </ul>


        </div>

    </span>
    )
}