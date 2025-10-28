'use client'

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Slide } from '@/types/videoSegemnts';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import ChevronLeftIcon from '@heroicons/react/20/solid/ChevronLeftIcon';
import ChevronRightIcon from '@heroicons/react/20/solid/ChevronRightIcon';
import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from '@/components/ui/carousel';
import { FullscreenIcon } from 'lucide-react';



function SlidesPresenter() {
    const searchParams = useSearchParams();
    const id = searchParams.get('id');
    const embed = searchParams.get('embed');
    const [slides, setSlides] = useState<Slide[]>([]);
    const [currentSlide, setCurrentSlide] = useState<number>(0);
    const [slideTitle, setSlideTitle] = useState<string>("");
    useEffect(() => {
        if (id) {
            fetchSlides(id);
        }
    }, [id]);

    const fetchSlides = async (id: string) => {
        try {
            const response = await fetch(`https://direct-studio-public.s3.us-east-1.amazonaws.com/slides/${id}/slides.json`, { cache: 'no-store' });
            const data = await response.json();
            console.log(`https://direct-studio-public.s3.us-east-1.amazonaws.com/slides/${id}/slides.json`)
            console.log(data);
            setSlideTitle(data.metadata.slideTitle);
            setSlides(data.data);
            console.log(data.data);
        } catch (error) {
            console.error('Failed to fetch slides:', error);
        }
    };

    const handleNextSlide = () => {
        if (currentSlide < slides.length - 1) {
            setCurrentSlide(currentSlide + 1);
        }
    };

    const handlePreviousSlide = () => {
        if (currentSlide > 0) {
            setCurrentSlide(currentSlide - 1);
        }
    };

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'ArrowLeft') {
                handlePreviousSlide();
            } else if (event.key === 'ArrowRight') {
                handleNextSlide();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [currentSlide, slides.length]);

    return (
        <div className={`flex flex-col justify-center items-center w-full h-screen ${embed && embed === "true" ? '' : 'p-10'}`}>
            {/* Header */}
            {(!embed || embed !== "true") && (
                <header className="w-full text-center sticky top-0 bg-white p-4">
                    <h1 className="text-3xl font-bold text-gray-900">{slideTitle}</h1>
                    <p className="text-sm text-gray-500 mt-2">{new Date().toLocaleString()} <Button
                        onClick={() => {
                            const element = document.documentElement;
                            if (element.requestFullscreen) {
                                element.requestFullscreen();
                            }
                        }}
                        variant="link"



                    >
                        <FullscreenIcon /> Full Screen
                    </Button></p>

                </header>
            )}
            <div className="flex w-full h-full">
                {/* First Column: Slide Elements */}
                {(!embed || embed !== "true") && (
                    <div className="flex flex-col items-center w-1/4 space-y-4 overflow-y-auto h-full">
                        {slides.map((slide, index) => (
                            <Card key={index} className="w-full max-w-xs" onClick={() => setCurrentSlide(index)}>
                                <CardContent className="flex justify-center items-center">
                                    <img src={slide.base64Image} className="w-full h-auto object-contain mt-4 rounded-lg" alt={`Slide ${index}`} />
                                </CardContent>
                                <CardFooter className="bg-gray-100">
                                    <div className="text-justify text-sm font-medium text-gray-700 mt-2">
                                        <b># Step {index + 1}:</b> {slide.caption}
                                        <br />
                                        <small>⏳ {slide.timestamp.toFixed(2)}s</small>
                                    </div>
                                </CardFooter>
                            </Card>
                        ))}
                    </div>
                )}
                {/* Second Column: Current Slide Card */}
                <div className={`flex flex-col items-center ${(!embed || embed !== "true") ? 'w-3/4 ml-4' : 'w-full'} overflow-y-auto h-full relative`}>

                    <Carousel className="w-full max-w-4xl">
                        <CarouselContent>
                            {slides.map((slide, index) => (
                                <CarouselItem key={index} >
                                    <div className={`${embed && embed === "true" ? '' : 'p-1'}`}>
                                        <Card>
                                            <CardContent className="relative">
                                                <img src={slide.base64Image} className={`w-full h-auto mt-4 rounded-lg`} alt={`Slide ${index}`} />
                                            </CardContent>
                                            <CardFooter className="bg-gray-100">
                                                <div className={`text-center text-xl font-bold text-gray-900 mt-4`}>
                                                    <b># Step {index + 1}/{slides.length} :</b> {slide.caption}
                                                </div>
                                            </CardFooter>
                                        </Card>
                                    </div>
                                </CarouselItem>
                            ))}
                        </CarouselContent>
                        <CarouselPrevious />
                        <CarouselNext />
                    </Carousel>

                </div>
            </div>
        </div>
    );
};

export default function VideoPlayerPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <SlidesPresenter />
        </Suspense>
    );
}
