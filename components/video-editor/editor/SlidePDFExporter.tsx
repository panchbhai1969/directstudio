import React, { useState } from "react";
import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Slide } from "@/types/videoSegemnts";

interface SlidePDFExporterProps {
    slides: Slide[];
    slideTitle: string | null;
    isOpen: boolean;
    onClose: () => void;
    toast: any;
}

interface PDFSettings {
    orientation: 'portrait' | 'landscape';
    pageSize: 'a4' | 'letter' | 'legal';
    quality: 'low' | 'medium' | 'high';
    includeNumbers: boolean;
    includeTimestamps: boolean;
    format: 'pdf' | 'docx';
}

export default function SlidePDFExporter({
    slides,
    slideTitle,
    isOpen,
    onClose,
    toast
}: SlidePDFExporterProps) {
    const [isGenerating, setIsGenerating] = useState(false);
    const [progress, setProgress] = useState(0);
    const [currentSlideProcessing, setCurrentSlideProcessing] = useState(0);
    const [statusMessage, setStatusMessage] = useState('');
    const [settings, setSettings] = useState<PDFSettings>({
        orientation: 'landscape',
        pageSize: 'a4',
        quality: 'high',
        includeNumbers: true,
        includeTimestamps: false,
        format: 'pdf'
    });

    const getQualityValue = (quality: string) => {
        switch (quality) {
            case 'low': return 0.5;
            case 'medium': return 0.75;
            case 'high': return 0.98;
            default: return 0.98;
        }
    };

    // Preload all images before generating PDF
    const preloadImages = async (): Promise<(HTMLImageElement | null)[]> => {
        setStatusMessage('Loading slide images...');
        const loadedImages: (HTMLImageElement | null)[] = [];
        let successCount = 0;
        let failedCount = 0;

        for (let i = 0; i < slides.length; i++) {
            const slide = slides[i];
            setStatusMessage(`Loading image ${i + 1} of ${slides.length}...`);
            setProgress((i / slides.length) * 30); // First 30% for loading images

            const img = new Image();
            img.crossOrigin = 'anonymous';
            
            // Set the image source
            if (slide.base64Image.startsWith('data:')) {
                img.src = slide.base64Image;
            } else if (slide.base64Image.startsWith('http')) {
                // Add timestamp to force fresh CORS request
                img.src = slide.base64Image + '?t=' + Date.now();
            } else {
                img.src = `data:image/jpeg;base64,${slide.base64Image}`;
            }

            // Try to load the image with retries
            let loaded = false;
            let retryCount = 0;
            const maxRetries = 3;

            while (!loaded && retryCount < maxRetries) {
                try {
                    await new Promise<void>((resolve, reject) => {
                        const timeout = setTimeout(() => {
                            reject(new Error('Image load timeout'));
                        }, 10000); // 10 second timeout per image

                        img.onload = () => {
                            clearTimeout(timeout);
                            if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                                loaded = true;
                                resolve();
                            } else {
                                reject(new Error('Image loaded but has no dimensions'));
                            }
                        };

                        img.onerror = () => {
                            clearTimeout(timeout);
                            reject(new Error('Image failed to load'));
                        };
                    });

                    if (loaded) {
                        successCount++;
                        loadedImages.push(img);
                        break;
                    }
                } catch (error) {
                    retryCount++;
                    if (retryCount < maxRetries) {
                        setStatusMessage(`Retrying image ${i + 1} (attempt ${retryCount + 1})...`);
                        // If it's a URL, try with a fresh timestamp
                        if (slide.base64Image.startsWith('http')) {
                            img.src = slide.base64Image + '?t=' + Date.now() + '_retry' + retryCount;
                        }
                        await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second before retry
                    } else {
                        console.error(`Failed to load image for slide ${i + 1} after ${maxRetries} attempts:`, error);
                        failedCount++;
                        loadedImages.push(null); // Push null for failed images
                    }
                }
            }
        }

        if (failedCount > 0) {
            toast({
                title: "Warning",
                description: `${failedCount} image(s) could not be loaded. They will appear as placeholders in the PDF.`,
                variant: "default"
            });
        }

        setStatusMessage(`Images loaded: ${successCount} successful, ${failedCount} failed`);
        return loadedImages;
    };

    const createSlideElement = (slide: Slide, index: number): HTMLDivElement => {
        const slideContainer = document.createElement('div');
        slideContainer.className = 'pdf-slide';
        slideContainer.style.cssText = `
            display: block;
            width: 100%;
            min-height: ${settings.orientation === 'portrait' ? '297mm' : '210mm'};
            padding: 20px;
            box-sizing: border-box;
            background: white;
            page-break-after: always;
            page-break-inside: avoid;
        `;
        
        // Content wrapper
        const contentWrapper = document.createElement('div');
        contentWrapper.style.cssText = `
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            height: 100%;
            text-align: center;
        `;

        // Slide number (if enabled)
        if (settings.includeNumbers) {
            const slideNumber = document.createElement('div');
            slideNumber.style.cssText = `
                position: absolute;
                top: 20px;
                right: 30px;
                font-size: 14px;
                color: #666;
                font-family: Arial, sans-serif;
                z-index: 10;
            `;
            slideNumber.textContent = `Slide ${index + 1} of ${slides.length}`;
            slideContainer.appendChild(slideNumber);
        }

        // Slide image
        const img = document.createElement('img');
        img.crossOrigin = 'anonymous';
        
        // Ensure base64 image has proper data URL format
        if (slide.base64Image.startsWith('data:')) {
            img.src = slide.base64Image;
        } else if (slide.base64Image.startsWith('http')) {
            // Add timestamp to force fresh CORS request
            img.src = slide.base64Image + '?t=' + Date.now();
        } else {
            img.src = `data:image/jpeg;base64,${slide.base64Image}`;
        }
        
        img.style.cssText = `
            max-width: 600px;
            max-height: 400px;
            width: auto;
            height: auto;
            object-fit: contain;
            margin: 20px 0;
            border-radius: 8px;
            display: block;
        `;
        contentWrapper.appendChild(img);

        // Slide caption
        const caption = document.createElement('div');
        caption.style.cssText = `
            font-size: 16px;
            color: #333;
            text-align: center;
            max-width: 600px;
            line-height: 1.5;
            font-family: Arial, sans-serif;
            margin: 20px 0;
            padding: 0 20px;
        `;
        caption.textContent = slide.caption;
        contentWrapper.appendChild(caption);

        // Timestamp (if enabled)
        if (settings.includeTimestamps) {
            const timestamp = document.createElement('div');
            timestamp.style.cssText = `
                position: absolute;
                bottom: 20px;
                left: 30px;
                font-size: 12px;
                color: #999;
                font-family: Arial, sans-serif;
                z-index: 10;
            `;
            timestamp.textContent = `Time: ${slide.timestamp.toFixed(2)}s`;
            slideContainer.appendChild(timestamp);
        }
        
        slideContainer.appendChild(contentWrapper);
        return slideContainer;
    };

    // Helper function to wait for images to load
    const waitForImagesToLoad = async (container: HTMLElement): Promise<void> => {
        const images = container.querySelectorAll('img');
        const imagePromises = Array.from(images).map(img => {
            if (img.complete) return Promise.resolve();
            return new Promise<void>((resolve) => {
                img.onload = () => resolve();
                img.onerror = () => resolve(); // Resolve even on error to prevent hanging
                // Timeout after 3 seconds
                setTimeout(() => resolve(), 3000);
            });
        });
        await Promise.all(imagePromises);
    };


    const generateDOCX = async () => {
        if (slides.length === 0) {
            toast({
                title: "No slides to export",
                description: "Please generate some slides first.",
                variant: "destructive"
            });
            return;
        }

        setIsGenerating(true);
        setProgress(0);
        setStatusMessage('Initializing DOCX generation...');

        try {
            const preloadedImages = await preloadImages();
            
            setStatusMessage('Creating DOCX document...');
            setProgress(30);

            const docx = await import('docx');
            const { Document, Paragraph, TextRun, HeadingLevel, AlignmentType, ImageRun, PageBreak } = docx;

            const children: any[] = [];

            children.push(
                new Paragraph({
                    text: slideTitle || 'Presentation',
                    heading: HeadingLevel.HEADING_1,
                    alignment: AlignmentType.CENTER,
                    spacing: { after: 400 }
                }),
                new Paragraph({
                    children: [
                        new TextRun({
                            text: `Generated Presentation • ${slides.length} Slides`,
                            size: 24
                        })
                    ],
                    alignment: AlignmentType.CENTER,
                    spacing: { after: 200 }
                }),
                new Paragraph({
                    children: [
                        new TextRun({
                            text: new Date().toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                            }),
                            size: 20
                        })
                    ],
                    alignment: AlignmentType.CENTER,
                    spacing: { after: 400 }
                }),
                new Paragraph({
                    children: [new PageBreak()]
                })
            );

            for (let i = 0; i < slides.length; i++) {
                setCurrentSlideProcessing(i + 1);
                const progressBase = 30;
                const progressRange = 60;
                setProgress(progressBase + ((i + 1) / slides.length) * progressRange);
                setStatusMessage(`Processing slide ${i + 1} of ${slides.length}...`);

                if (settings.includeNumbers) {
                    children.push(
                        new Paragraph({
                            children: [
                                new TextRun({
                                    text: `Slide ${i + 1} of ${slides.length}`,
                                    size: 18,
                                    color: '666666'
                                })
                            ],
                            alignment: AlignmentType.RIGHT,
                            spacing: { after: 200 }
                        })
                    );
                }

                const preloadedImg = preloadedImages[i];
                
                if (preloadedImg && preloadedImg.complete && preloadedImg.naturalWidth > 0) {
                    try {
                        let base64Data: string | null = null;
                        
                        // Always convert to JPEG via canvas for maximum compatibility
                        // This handles WebP, PNG, JPEG, and URL sources uniformly
                        const canvas = document.createElement('canvas');
                        canvas.width = preloadedImg.naturalWidth;
                        canvas.height = preloadedImg.naturalHeight;
                        const ctx = canvas.getContext('2d');
                        
                        if (ctx) {
                            ctx.drawImage(preloadedImg, 0, 0);
                            const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
                            base64Data = dataUrl.split('base64,')[1];
                        }
                        
                        if (base64Data && base64Data.length > 100) {
                            const binaryString = atob(base64Data);
                            const uint8Array = new Uint8Array(binaryString.length);
                            for (let j = 0; j < binaryString.length; j++) {
                                uint8Array[j] = binaryString.charCodeAt(j);
                            }
                            
                            const aspectRatio = preloadedImg.naturalHeight / preloadedImg.naturalWidth;
                            
                            children.push(
                                new Paragraph({
                                    children: [
                                        new ImageRun({
                                            data: uint8Array,
                                            transformation: {
                                                width: 550,
                                                height: Math.round(550 * aspectRatio)
                                            },
                                            type: 'jpg'
                                        } as any)
                                    ],
                                    alignment: AlignmentType.CENTER,
                                    spacing: { before: 200, after: 200 }
                                })
                            );
                        }
                    } catch (error) {
                        console.error(`Error adding image for slide ${i + 1}:`, error);
                        children.push(
                            new Paragraph({
                                children: [
                                    new TextRun({
                                        text: '[Image could not be loaded]',
                                        italics: true,
                                        color: '999999'
                                    })
                                ],
                                alignment: AlignmentType.CENTER,
                                spacing: { before: 200, after: 200 }
                            })
                        );
                    }
                }

                children.push(
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: slides[i].caption,
                                size: 22
                            })
                        ],
                        alignment: AlignmentType.CENTER,
                        spacing: { after: 200 }
                    })
                );

                if (settings.includeTimestamps) {
                    children.push(
                        new Paragraph({
                            children: [
                                new TextRun({
                                    text: `Time: ${slides[i].timestamp.toFixed(2)}s`,
                                    size: 16,
                                    color: '999999'
                                })
                            ],
                            spacing: { after: 200 }
                        })
                    );
                }

                if (i < slides.length - 1) {
                    children.push(
                        new Paragraph({
                            children: [new PageBreak()]
                        })
                    );
                }

                await new Promise(resolve => setTimeout(resolve, 100));
            }

            children.push(
                new Paragraph({
                    children: [new PageBreak()]
                }),
                new Paragraph({
                    text: 'Thank You!',
                    heading: HeadingLevel.HEADING_1,
                    alignment: AlignmentType.CENTER,
                    spacing: { after: 400 }
                }),
                new Paragraph({
                    children: [
                        new TextRun({
                            text: `Total Slides: ${slides.length}`,
                            size: 22
                        })
                    ],
                    alignment: AlignmentType.CENTER,
                    spacing: { after: 200 }
                })
            );

            const doc = new Document({
                sections: [{
                    properties: {},
                    children: children
                }]
            });

            setStatusMessage('Finalizing DOCX...');
            setProgress(95);

            const { Packer } = docx;
            const blob = await Packer.toBlob(doc);
            const filename = `${slideTitle || 'presentation'}_${new Date().toISOString().split('T')[0]}.docx`;
            
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            link.click();
            window.URL.revokeObjectURL(url);

            toast({
                title: "DOCX Generated Successfully",
                description: `Your presentation has been downloaded as ${filename}`,
            });

            setIsGenerating(false);
            setProgress(0);
            setCurrentSlideProcessing(0);
            setStatusMessage('');
            onClose();

        } catch (error) {
            console.error('Error generating DOCX:', error);
            const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
            toast({
                title: "DOCX Generation Failed",
                description: `An error occurred while generating the DOCX: ${errorMessage}. Please try again.`,
                variant: "destructive"
            });
            setIsGenerating(false);
            setProgress(0);
            setCurrentSlideProcessing(0);
            setStatusMessage('');
        }
    };

    const generatePDF = async () => {
        if (slides.length === 0) {
            toast({
                title: "No slides to export",
                description: "Please generate some slides first.",
                variant: "destructive"
            });
            return;
        }

        setIsGenerating(true);
        setProgress(0);
        setStatusMessage('Initializing PDF generation...');

        try {
            // First, preload all images
            const preloadedImages = await preloadImages();
            
            setStatusMessage('Creating PDF document...');
            setProgress(30);

            // Dynamically import html2pdf to avoid SSR issues
            const html2pdfModule = await import('html2pdf.js');
            const html2pdf = html2pdfModule.default;
            
            // Generate each slide individually and combine
            const { jsPDF } = await import('jspdf');
            const pdf = new jsPDF({
                orientation: settings.orientation,
                unit: 'mm',
                format: settings.pageSize
            });
            
            let isFirstPage = true;
            
            // Add title page first with high resolution
            const titleContainer = document.createElement('div');
            titleContainer.style.cssText = `
                width: 1200px;
                height: 900px;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                position: fixed;
                left: -15000px;
                top: 0;
                padding: 60px;
                box-sizing: border-box;
            `;
            
            const titleElement = document.createElement('h1');
            titleElement.textContent = slideTitle || 'Presentation';
            titleElement.style.cssText = `
                font-size: 72px;
                font-weight: bold;
                margin-bottom: 40px;
                text-align: center;
                font-family: Arial, sans-serif;
                text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
                line-height: 1.2;
            `;
            
            const subtitleElement = document.createElement('p');
            subtitleElement.textContent = `Generated Presentation • ${slides.length} Slides`;
            subtitleElement.style.cssText = `
                font-size: 28px;
                margin-bottom: 60px;
                text-align: center;
                font-family: Arial, sans-serif;
                opacity: 0.9;
                font-weight: 300;
            `;
            
            const dateElement = document.createElement('p');
            dateElement.textContent = new Date().toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
            dateElement.style.cssText = `
                font-size: 24px;
                opacity: 0.8;
                font-family: Arial, sans-serif;
                margin-top: 40px;
            `;
            
            titleContainer.appendChild(titleElement);
            titleContainer.appendChild(subtitleElement);
            titleContainer.appendChild(dateElement);
            document.body.appendChild(titleContainer);
            
            // Convert title page to high-quality PDF
            try {
                const titleCanvas = document.createElement('canvas');
                const titleCtx = titleCanvas.getContext('2d');
                
                if (titleCtx) {
                    const scaleFactor = settings.quality === 'high' ? 4 : settings.quality === 'medium' ? 3 : 2;
                    const baseWidth = 800;
                    const baseHeight = 600;
                    
                    titleCanvas.width = baseWidth * scaleFactor;
                    titleCanvas.height = baseHeight * scaleFactor;
                    titleCtx.scale(scaleFactor, scaleFactor);
                    
                    // Create gradient background
                    const gradient = titleCtx.createLinearGradient(0, 0, baseWidth, baseHeight);
                    gradient.addColorStop(0, '#667eea');
                    gradient.addColorStop(1, '#764ba2');
                    titleCtx.fillStyle = gradient;
                    titleCtx.fillRect(0, 0, baseWidth, baseHeight);
                    
                    // Add title text
                    titleCtx.fillStyle = 'white';
                    titleCtx.textAlign = 'center';
                    titleCtx.shadowColor = 'rgba(0,0,0,0.3)';
                    titleCtx.shadowBlur = 4;
                    titleCtx.shadowOffsetX = 2;
                    titleCtx.shadowOffsetY = 2;
                    
                    // Title
                    titleCtx.font = 'bold 48px Arial';
                    const titleText = slideTitle || 'Presentation';
                    titleCtx.fillText(titleText, baseWidth / 2, 200);
                    
                    // Subtitle
                    titleCtx.shadowBlur = 0;
                    titleCtx.shadowOffsetX = 0;
                    titleCtx.shadowOffsetY = 0;
                    titleCtx.globalAlpha = 0.9;
                    titleCtx.font = '300 20px Arial';
                    titleCtx.fillText(`Generated Presentation • ${slides.length} Slides`, baseWidth / 2, 260);
                    
                    // Date
                    titleCtx.globalAlpha = 0.8;
                    titleCtx.font = '18px Arial';
                    titleCtx.fillText(new Date().toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                    }), baseWidth / 2, 400);
                    
                    // Add to PDF
                    const titleImgData = titleCanvas.toDataURL('image/png');
                    pdf.addImage(titleImgData, 'PNG', 0, 0, pdf.internal.pageSize.getWidth(), pdf.internal.pageSize.getHeight());
                    isFirstPage = false;
                }
            } catch (error) {
                console.error('Error creating title page:', error);
                // Fallback: just add title text
                pdf.setFontSize(24);
                pdf.text(slideTitle || 'Presentation', pdf.internal.pageSize.getWidth() / 2, 50, { align: 'center' });
                pdf.setFontSize(12);
                pdf.text(new Date().toLocaleDateString(), pdf.internal.pageSize.getWidth() / 2, 70, { align: 'center' });
                isFirstPage = false;
            };
            
            document.body.removeChild(titleContainer);
            
            // Process each slide individually
            for (let i = 0; i < slides.length; i++) {
                setCurrentSlideProcessing(i + 1);
                const progressBase = 30; // Already at 30% after image loading
                const progressRange = 60; // Use 60% for slide processing (30% to 90%)
                setProgress(progressBase + ((i + 1) / slides.length) * progressRange);
                setStatusMessage(`Processing slide ${i + 1} of ${slides.length}...`);
                
                // Create individual slide container with higher resolution
                const slideContainer = document.createElement('div');
                slideContainer.style.cssText = `
                    width: 1200px;
                    padding: 60px;
                    background: white;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    position: fixed;
                    left: -15000px;
                    top: 0;
                    min-height: 900px;
                `;
                
                // Add slide number if enabled
                if (settings.includeNumbers) {
                    const slideNumber = document.createElement('div');
                    slideNumber.textContent = `Slide ${i + 1} of ${slides.length}`;
                    slideNumber.style.cssText = `
                        position: absolute;
                        top: 10px;
                        right: 20px;
                        font-size: 12px;
                        color: #666;
                        font-family: Arial, sans-serif;
                    `;
                    slideContainer.appendChild(slideNumber);
                }
                
                // Use preloaded image or create placeholder
                const preloadedImg = preloadedImages[i];
                let img: HTMLImageElement;
                
                if (preloadedImg && preloadedImg.complete && preloadedImg.naturalWidth > 0) {
                    // Use the preloaded image
                    img = preloadedImg.cloneNode(true) as HTMLImageElement;
                } else {
                    // Create a placeholder for failed images
                    img = document.createElement('img');
                    img.width = 1000;
                    img.height = 600;
                    // Create a simple placeholder data URL
                    const placeholderCanvas = document.createElement('canvas');
                    placeholderCanvas.width = 400;
                    placeholderCanvas.height = 300;
                    const ctx = placeholderCanvas.getContext('2d');
                    if (ctx) {
                        ctx.fillStyle = '#f0f0f0';
                        ctx.fillRect(0, 0, 400, 300);
                        ctx.fillStyle = '#666';
                        ctx.font = '20px Arial';
                        ctx.textAlign = 'center';
                        ctx.fillText('Image unavailable', 200, 150);
                        ctx.font = '14px Arial';
                        ctx.fillText(`Slide ${i + 1}`, 200, 180);
                    }
                    img.src = placeholderCanvas.toDataURL();
                }
                
                img.style.cssText = `
                    max-width: 1000px;
                    max-height: 600px;
                    object-fit: contain;
                    margin: 30px 0;
                `;
                
                slideContainer.appendChild(img);
                
                // Add caption
                const caption = document.createElement('div');
                caption.textContent = slides[i].caption;
                caption.style.cssText = `
                    font-size: 24px;
                    color: #333;
                    text-align: center;
                    max-width: 1000px;
                    line-height: 1.5;
                    font-family: Arial, sans-serif;
                    margin: 30px 0;
                    word-wrap: break-word;
                `;
                slideContainer.appendChild(caption);
                
                // Add timestamp if enabled
                if (settings.includeTimestamps) {
                    const timestamp = document.createElement('div');
                    timestamp.textContent = `Time: ${slides[i].timestamp.toFixed(2)}s`;
                    timestamp.style.cssText = `
                        position: absolute;
                        bottom: 10px;
                        left: 20px;
                        font-size: 10px;
                        color: #999;
                        font-family: Arial, sans-serif;
                    `;
                    slideContainer.appendChild(timestamp);
                }
                
                document.body.appendChild(slideContainer);
                
                // No need to wait for image load since we preloaded them
                
                // Add new page if not first slide
                if (!isFirstPage) {
                    pdf.addPage();
                } else {
                    isFirstPage = false;
                }
                
                try {
                    // Convert slide to canvas and add to PDF with high resolution
                    const canvas = document.createElement('canvas');
                    const ctx = canvas.getContext('2d');
                    
                    if (ctx) {
                        // Use higher resolution for better quality
                        const scaleFactor = settings.quality === 'high' ? 4 : settings.quality === 'medium' ? 3 : 2;
                        const baseWidth = 800;
                        const baseHeight = 600;
                        
                        canvas.width = baseWidth * scaleFactor;
                        canvas.height = baseHeight * scaleFactor;
                        
                        // Scale the context to maintain proper proportions
                        ctx.scale(scaleFactor, scaleFactor);
                        
                        // Enable high-quality image smoothing
                        ctx.imageSmoothingEnabled = true;
                        ctx.imageSmoothingQuality = 'high';
                        
                        ctx.fillStyle = '#ffffff';
                        ctx.fillRect(0, 0, baseWidth, baseHeight);
                        
                        // Draw image if available
                        const isImageValid = img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0;
                        
                        if (isImageValid) {
                            try {
                                const imgAspectRatio = img.naturalWidth / img.naturalHeight;
                                const maxWidth = 700;
                                const maxHeight = 400;
                                
                                let drawWidth = maxWidth;
                                let drawHeight = maxWidth / imgAspectRatio;
                                
                                if (drawHeight > maxHeight) {
                                    drawHeight = maxHeight;
                                    drawWidth = maxHeight * imgAspectRatio;
                                }
                                
                                const x = (baseWidth - drawWidth) / 2;
                                const y = 80;
                                
                                // Use high-quality image rendering
                                ctx.drawImage(img, x, y, drawWidth, drawHeight);
                            } catch (error) {
                                console.error(`Error drawing image for slide ${i + 1}:`, error);
                                // Draw placeholder if drawing fails
                                const x = (baseWidth - 700) / 2;
                                const y = 80;
                                ctx.fillStyle = '#f0f0f0';
                                ctx.fillRect(x, y, 700, 400);
                                ctx.fillStyle = '#666';
                                ctx.font = '20px Arial';
                                ctx.textAlign = 'center';
                                ctx.fillText('Image rendering failed', baseWidth / 2, 280);
                            }
                        } else {
                            // Draw placeholder for missing image
                            const x = (baseWidth - 700) / 2;
                            const y = 80;
                            ctx.fillStyle = '#f0f0f0';
                            ctx.fillRect(x, y, 700, 400);
                            ctx.fillStyle = '#666';
                            ctx.font = '20px Arial';
                            ctx.textAlign = 'center';
                            ctx.fillText('Image not available', baseWidth / 2, 280);
                            ctx.font = '14px Arial';
                            ctx.fillText(`Slide ${i + 1}`, baseWidth / 2, 310);
                        }
                        
                        // Add text with higher resolution
                        ctx.fillStyle = '#333333';
                        ctx.font = '24px Arial';
                        ctx.textAlign = 'center';
                        
                        // Word wrap caption
                        const words = slides[i].caption.split(' ');
                        let line = '';
                        const lines = [];
                        const maxLineWidth = 700;
                        
                        for (let n = 0; n < words.length; n++) {
                            const testLine = line + words[n] + ' ';
                            const metrics = ctx.measureText(testLine);
                            const testWidth = metrics.width;
                            if (testWidth > maxLineWidth && n > 0) {
                                lines.push(line);
                                line = words[n] + ' ';
                            } else {
                                line = testLine;
                            }
                        }
                        lines.push(line);
                        
                        // Draw lines
                        const startY = 520;
                        lines.forEach((line, index) => {
                            ctx.fillText(line, baseWidth / 2, startY + (index * 30));
                        });
                        
                        // Add slide number
                        if (settings.includeNumbers) {
                            ctx.fillStyle = '#666666';
                            ctx.font = '12px Arial';
                            ctx.textAlign = 'right';
                            ctx.fillText(`Slide ${i + 1} of ${slides.length}`, canvas.width - 20, 30);
                        }
                        
                        // Add timestamp
                        if (settings.includeTimestamps) {
                            ctx.fillStyle = '#999999';
                            ctx.font = '10px Arial';
                            ctx.textAlign = 'left';
                            ctx.fillText(`Time: ${slides[i].timestamp.toFixed(2)}s`, 20, canvas.height - 20);
                        }
                        
                        // Convert canvas to high-quality image and add to PDF
                        const imgData = canvas.toDataURL('image/png'); // Use PNG for better quality
                        
                        // Add image to PDF with proper dimensions
                        const pdfWidth = pdf.internal.pageSize.getWidth();
                        const pdfHeight = pdf.internal.pageSize.getHeight();
                        
                        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
                    }
                } catch (error) {
                    console.error('Error processing slide', i, error);
                    // Fallback: add text only
                    pdf.text(`Slide ${i + 1}: ${slides[i].caption}`, 20, 50);
                }
                
                document.body.removeChild(slideContainer);
                
                // Small delay between slides
                await new Promise(resolve => setTimeout(resolve, 100));
            }
            
            // Add thank you page at the end
            pdf.addPage();
            
            try {
                const thankYouCanvas = document.createElement('canvas');
                const thankYouCtx = thankYouCanvas.getContext('2d');
                
                if (thankYouCtx) {
                    const scaleFactor = settings.quality === 'high' ? 4 : settings.quality === 'medium' ? 3 : 2;
                    const baseWidth = 800;
                    const baseHeight = 600;
                    
                    thankYouCanvas.width = baseWidth * scaleFactor;
                    thankYouCanvas.height = baseHeight * scaleFactor;
                    thankYouCtx.scale(scaleFactor, scaleFactor);
                    
                    // Create gradient background (different from title)
                    const gradient = thankYouCtx.createLinearGradient(0, 0, baseWidth, baseHeight);
                    gradient.addColorStop(0, '#764ba2');
                    gradient.addColorStop(1, '#667eea');
                    thankYouCtx.fillStyle = gradient;
                    thankYouCtx.fillRect(0, 0, baseWidth, baseHeight);
                    
                    // Add thank you text
                    thankYouCtx.fillStyle = 'white';
                    thankYouCtx.textAlign = 'center';
                    thankYouCtx.shadowColor = 'rgba(0,0,0,0.3)';
                    thankYouCtx.shadowBlur = 4;
                    thankYouCtx.shadowOffsetX = 2;
                    thankYouCtx.shadowOffsetY = 2;
                    
                    // Thank you title
                    thankYouCtx.font = 'bold 52px Arial';
                    thankYouCtx.fillText('Thank You!', baseWidth / 2, 180);
                    
                    // Subtitle
                    thankYouCtx.shadowBlur = 0;
                    thankYouCtx.shadowOffsetX = 0;
                    thankYouCtx.shadowOffsetY = 0;
                    thankYouCtx.globalAlpha = 0.9;
                    thankYouCtx.font = '300 24px Arial';
                    // thankYouCtx.fillText('End of Presentation', baseWidth / 2, 240);
                    
                    // Additional info
                    thankYouCtx.globalAlpha = 0.8;
                    thankYouCtx.font = '18px Arial';
                    thankYouCtx.fillText(`Total Slides: ${slides.length}`, baseWidth / 2, 320);
                    thankYouCtx.fillText(`Generated: ${new Date().toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                    })}`, baseWidth / 2, 350);
                    
                    // Add decorative elements
                    thankYouCtx.globalAlpha = 0.6;
                    thankYouCtx.font = '40px Arial';
                    thankYouCtx.fillText('✨', baseWidth / 2 - 100, 160);
                    thankYouCtx.fillText('✨', baseWidth / 2 + 100, 160);
                    thankYouCtx.fillText('🎉', baseWidth / 2, 420);
                    
                    // Add to PDF
                    const thankYouImgData = thankYouCanvas.toDataURL('image/png');
                    pdf.addImage(thankYouImgData, 'PNG', 0, 0, pdf.internal.pageSize.getWidth(), pdf.internal.pageSize.getHeight());
                }
            } catch (error) {
                console.error('Error creating thank you page:', error);
                // Fallback: simple thank you text
                pdf.setFontSize(32);
                pdf.text('Thank You!', pdf.internal.pageSize.getWidth() / 2, 100, { align: 'center' });
                pdf.setFontSize(16);
                // pdf.text('End of Presentation', pdf.internal.pageSize.getWidth() / 2, 130, { align: 'center' });
                pdf.text(`Total Slides: ${slides.length}`, pdf.internal.pageSize.getWidth() / 2, 160, { align: 'center' });
            }
            
            // Save the PDF
            setStatusMessage('Finalizing PDF...');
            setProgress(95);
            
            const filename = `${slideTitle || 'presentation'}_${new Date().toISOString().split('T')[0]}.pdf`;
            pdf.save(filename);

            toast({
                title: "PDF Generated Successfully",
                description: `Your presentation has been downloaded as ${filename}`,
            });

            // Reset and close
            setIsGenerating(false);
            setProgress(0);
            setCurrentSlideProcessing(0);
            setStatusMessage('');
            onClose();

        } catch (error) {
            console.error('Error generating PDF:', error);
            const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
            toast({
                title: "PDF Generation Failed",
                description: `An error occurred while generating the PDF: ${errorMessage}. Please try again.`,
                variant: "destructive"
            });
            setIsGenerating(false);
            setProgress(0);
            setCurrentSlideProcessing(0);
            setStatusMessage('');
        }
    };

    return (
        <AlertDialog open={isOpen} onOpenChange={onClose}>
            <AlertDialogContent className="max-w-md">
                <AlertDialogHeader>
                    <AlertDialogTitle>Export Slides</AlertDialogTitle>
                    <AlertDialogDescription>
                        Configure your export settings and download your presentation.
                    </AlertDialogDescription>
                </AlertDialogHeader>

                {!isGenerating ? (
                    <div className="space-y-6 py-4">
                        {/* Format Selection */}
                        <div className="space-y-2">
                            <Label>Export Format</Label>
                            <Select
                                value={settings.format}
                                onValueChange={(value) => 
                                    setSettings({...settings, format: value as 'pdf' | 'docx'})
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select format" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="pdf">PDF Document</SelectItem>
                                    <SelectItem value="docx">Word Document (DOCX)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Page Orientation */}
                        <div className="space-y-2">
                            <Label>Page Orientation</Label>
                            <Select
                                value={settings.orientation}
                                onValueChange={(value) => 
                                    setSettings({...settings, orientation: value as 'portrait' | 'landscape'})
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select orientation" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="landscape">Landscape (Recommended)</SelectItem>
                                    <SelectItem value="portrait">Portrait</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Page Size */}
                        <div className="space-y-2">
                            <Label>Page Size</Label>
                            <Select
                                value={settings.pageSize}
                                onValueChange={(value) => 
                                    setSettings({...settings, pageSize: value as 'a4' | 'letter' | 'legal'})
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select page size" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="a4">A4</SelectItem>
                                    <SelectItem value="letter">Letter</SelectItem>
                                    <SelectItem value="legal">Legal</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Quality */}
                        <div className="space-y-2">
                            <Label>Image Quality</Label>
                            <Select
                                value={settings.quality}
                                onValueChange={(value) => 
                                    setSettings({...settings, quality: value as 'low' | 'medium' | 'high'})
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select quality" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="high">High (Larger file size)</SelectItem>
                                    <SelectItem value="medium">Medium</SelectItem>
                                    <SelectItem value="low">Low (Smaller file size)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Additional Options */}
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <Label>Include Slide Numbers</Label>
                                <input
                                    type="checkbox"
                                    checked={settings.includeNumbers}
                                    onChange={(e) => 
                                        setSettings({...settings, includeNumbers: e.target.checked})
                                    }
                                    className="w-4 h-4"
                                />
                            </div>
                            <div className="flex items-center justify-between">
                                <Label>Include Timestamps</Label>
                                <input
                                    type="checkbox"
                                    checked={settings.includeTimestamps}
                                    onChange={(e) => 
                                        setSettings({...settings, includeTimestamps: e.target.checked})
                                    }
                                    className="w-4 h-4"
                                />
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex justify-end space-x-2 pt-4">
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <Button
                                onClick={() => {
                                    if (settings.format === 'pdf') generatePDF();
                                    else if (settings.format === 'docx') generateDOCX();
                                }}
                                disabled={slides.length === 0}
                            >
                                Generate {settings.format.toUpperCase()} ({slides.length} slides)
                            </Button>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-4 py-8">
                        <div className="text-center">
                            <p className="text-sm font-medium text-gray-700 mb-1">
                                {statusMessage}
                            </p>
                            {currentSlideProcessing > 0 && (
                                <p className="text-sm text-gray-600 mb-2">
                                    Slide {currentSlideProcessing} of {slides.length}
                                </p>
                            )}
                            <Progress value={progress} className="w-full" />
                            <p className="text-xs text-gray-500 mt-2">
                                Please wait while we generate your {settings.format.toUpperCase()}...
                            </p>
                            {progress < 30 && (
                                <p className="text-xs text-gray-400 mt-1">
                                    Loading images from {slides.some(s => s.base64Image.startsWith('http')) ? 'server' : 'local cache'}...
                                </p>
                            )}
                        </div>
                    </div>
                )}
            </AlertDialogContent>
        </AlertDialog>
    );
}