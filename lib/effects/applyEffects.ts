import { CursorEvent, ImageSegment, SubtitleInfo, WordInfo, ZoomDirectorSegment } from "@/types/videoSegemnts";
import { Ref } from "react";

function createRoundedRectPath(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    radius: number
) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
}

export const applyEffectOutside = (
    canvas: HTMLCanvasElement, 
    canvas2: HTMLCanvasElement, 
    video: HTMLVideoElement, 
    canvasScale: number,
    useBackground: boolean,
    BGImageCache: HTMLImageElement | undefined,
    scaleDownFactorBG: number, 
    customSize: boolean,
    imageSegments: Array<ImageSegment>,
    imageCache:{ [id: number]: HTMLImageElement },
    noBGImageCache:{ [id: number]: HTMLImageElement },
    cursorEvenData: Array<CursorEvent> | null,
    cursonImageCache: HTMLImageElement | undefined,
    setCursonImageCache: (x: HTMLImageElement) => void,
    cursorBig: number,
    zoomDirectorSegments: Array<ZoomDirectorSegment> | null,
    applyZoomDirector: boolean,
    applyZoomDirectorPreview: boolean,
    showFace: boolean, 
    videoFaceElement: HTMLVideoElement | null,
    isSubtitlePreview: boolean,
    transcriptSubtitles: Array<SubtitleInfo>,
    transcriptWords: Array<WordInfo>,
    subtitleSize: number,
    subtitlePositionX: number,
    subtitlePositionY: number,
) => {
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const ctx2 = canvas2.getContext("2d", { willReadFrequently: true });

    if (!ctx || !ctx2) return
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Background 

    if (useBackground && BGImageCache) {

        const resizeFactor = scaleDownFactorBG; // Resize the video to 80% of its original size


        if (useBackground && BGImageCache) {
            const background = BGImageCache
            const canvas3 = document.createElement("canvas");
            const ctx3 = canvas3.getContext("2d", { willReadFrequently: true });
            if (!ctx3) return
            // // console.log(background.width, background.height)
            canvas.width = background.width;
            canvas.height = background.height;
            if (customSize) {
                canvas.style.width = `${background.width * canvasScale}px`; // CSS size
                canvas.style.height = `${background.height * canvasScale}px`;
            }


            // Draw the background image
            // ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(background, 0, 0, background.width, background.height);

            // Resize the video canvas
            canvas3.width = canvas.width;
            canvas3.height = canvas.height;

            // Resize the video based on the resizeFactor
            const videoWidth = video.videoWidth * resizeFactor;
            const videoHeight = video.videoHeight * resizeFactor;

            // Center the video on the canvas
            const videoX = (canvas3.width - videoWidth) / 2;
            const videoY = (canvas3.height - videoHeight) / 2;

            // Draw the video with rounded edges
            const borderRadius = 30; // Rounded corner radius
            ctx3.save();
            ctx3.beginPath();
            ctx3.moveTo(videoX + borderRadius, videoY);
            ctx3.arcTo(videoX + videoWidth, videoY, videoX + videoWidth, videoY + videoHeight, borderRadius);
            ctx3.arcTo(videoX + videoWidth, videoY + videoHeight, videoX, videoY + videoHeight, borderRadius);
            ctx3.arcTo(videoX, videoY + videoHeight, videoX, videoY, borderRadius);
            ctx3.arcTo(videoX, videoY, videoX + videoWidth, videoY, borderRadius);
            ctx3.closePath();
            ctx3.clip();

            ctx3.drawImage(video, videoX, videoY, videoWidth, videoHeight);
            ctx.drawImage(canvas3, 0, 0, canvas.width, canvas.height);
        };
    }





    // Find the current image segment based on the video time
    const currentImageSegment = imageSegments.find(
        (seg) => video.currentTime >= seg.start && video.currentTime <= seg.end
    );
    if (currentImageSegment && imageCache[currentImageSegment.id]) {
        ctx2.clearRect(0, 0, canvas.width, canvas.height);

        let img = imageCache[currentImageSegment.id];
        if (currentImageSegment.removeBackground) {
            img = noBGImageCache[currentImageSegment.id]
        }
        // Get the dimensions of the image data and the canvas
        // Reduce the size of the image by a third
        // Clear the canvas and set the background to white
        ctx2?.clearRect(0, 0, canvas.width, canvas.height);
        ctx2!.fillStyle = 'rgba(255,255,255,0)';
        ctx2!.fillRect(0, 0, canvas.width, canvas.height);

        // Reduce the size of the image to 1/3
        const scaleFactor = currentImageSegment.scaleFactor;
        const imageWidth = img.width * scaleFactor;
        const imageHeight = img.height * scaleFactor;

        // console.log(currentImageSegment)
        // Calculate the position for the bottom-right corner
        let positionX = canvas.width * currentImageSegment.positionX; // Align to the right edge
        let positionY = canvas.height * currentImageSegment.positionY; // Align to the bottom edge

        function fadeIn(elapsedTime: number, segmentDuration: number): number {
            // Calculate progress based on half the segment duration
            const halfDuration = segmentDuration / 2;
            const progress = Math.min(elapsedTime / halfDuration, 1); // Clamped to 1 at half-duration

            // Easing function for smooth opacity transition
            const easeIn = (t: number) => t * t;

            return easeIn(progress); // Return opacity value (0 to 1)
        }

        function transitionPosition(positionX: number, positionY: number, segmentDuration: number, elapsedTime: number, direction: string, canvas: HTMLCanvasElement, transition: string) {
            const halfDuration = segmentDuration / 2;
            const progress = Math.min(elapsedTime / halfDuration, 1);
            // const progress = Math.min(elapsedTime / segmentDuration, 1);
            const easeOut = (t: number) => t * (2 - t);
            const easedProgress = easeOut(progress);
            let return_condition

            const opacity = 0.5 + (transition == "fadeIn" ? fadeIn(elapsedTime, segmentDuration) : 1);
            // // console.log(opacity)
            switch (direction) {
                case "topToBottom":
                    return_condition = [positionX, 0 + easedProgress * (canvas.height - positionY), opacity];
                    break;
                case "bottomToTop":
                    return_condition = [positionX, canvas.height - easedProgress * (positionY), opacity];
                    break;
                case "leftToRight":
                    return_condition = [0 + easedProgress * (positionX), positionY], opacity;
                    break;
                case "rightToLeft":
                    return_condition = [canvas.width - easedProgress * (canvas.width - positionX), positionY, opacity];
                    break;
                case "fadeIn":
                    return_condition = [positionX, positionY, opacity]
                    break;
                default:
                    // If no valid direction, return original position
                    return_condition = [positionX, positionY, opacity]
                    break;
            }
            return return_condition;
        }

        // Draw the scaled-down image on the canvas
        const segmentDuration = currentImageSegment.end - currentImageSegment.start;
        const elapsedTime = video.currentTime - currentImageSegment.start;
        const positions = transitionPosition(positionX, positionY, segmentDuration, elapsedTime, currentImageSegment.direction, canvas, currentImageSegment.transition)
        positionX = positions[0]
        positionY = positions[1]
        let opacity = positions[2]
        ctx2.globalAlpha = opacity
        ctx2?.drawImage(img, positionX, positionY, imageWidth, imageHeight);

        // Optional: Apply chromakey effect
        const imageData = ctx2.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        const videoFrame = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const videoData = videoFrame.data;

        for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            const alpha = data[i + 3]; // Alpha

            if (alpha !== 0) {
                videoData[i] = r;         // Red
                videoData[i + 1] = g;     // Green
                videoData[i + 2] = b;     // Blue
                videoData[i + 3] = alpha; // Alpha
            }

        }

        ctx.putImageData(videoFrame, 0, 0);

    }

    if (cursorEvenData) {
        const dataPoint = cursorEvenData.find(
            (point) => Math.abs(point.timestamp - video.currentTime) < 0.05
        );
        const dataPointIndex = cursorEvenData.findIndex(
            (point) => Math.abs(point.timestamp - video.currentTime) < 0.05
        );

        if (!cursonImageCache) {
            const cursorImage = new Image(); // Create an image element
            cursorImage.src = "cursor.png";
            cursorImage.onload = () => {
                setCursonImageCache(cursorImage)
            }
        } // Replace with the path to your cursor icon image
        const cursorImage = cursonImageCache
        let cursorSize = 60
        // // console.log(cursorEvenData[dataPointIndex - 1]?.clickType === "leftDown", video.currentTime, cursorBig)
        if (cursorEvenData[dataPointIndex - 1]?.clickType === "leftDown" || video.currentTime < cursorBig) {
            cursorSize = 90
            if (video.currentTime > cursorBig) {
                // console.log(952)
                cursorBig = video.currentTime + 2
            }
        }
        const widthOfCanvas = canvas.width
        const heightOfCanvas = canvas.height
        // // console.log(cursorSize)
        if (dataPoint && cursorImage) {

            const [x, y] = dataPoint.position;
            // console.log(dataPoint.clickType)

            const cursorWidth = cursorSize * 0.66; // Set cursor width
            const cursorHeight = cursorSize; // Set cursor height
            let adjustedX = x * widthOfCanvas; // Center the cursor
            let adjustedY = (1 - y) * heightOfCanvas;
            if (useBackground) {
                adjustedX = (canvas.width / 2) - ((video.videoWidth * scaleDownFactorBG) / 2) + (x * video.videoWidth * scaleDownFactorBG) // Center the cursor
                adjustedY = (canvas.height / 2) - ((video.videoHeight * scaleDownFactorBG) / 2) + ((1 - y) * video.videoHeight * scaleDownFactorBG);
            }
            if (cursorImage) {
                ctx.drawImage(cursorImage, adjustedX, adjustedY, cursorWidth, cursorHeight);
            }
        } else {
            // Handle case when the exact dataPoint is not available
            const currentTime = video.currentTime;

            // Find the next data point after the current time
            const nextDataPoint = cursorEvenData.find(point => point.timestamp > currentTime);

            if (nextDataPoint) {
                const frameRate = 30;
                const frameDuration = 1 / frameRate;

                const timeDelta = nextDataPoint.timestamp - currentTime;
                const interpolationFactor = Math.min(timeDelta / frameDuration, 1);

                const [nextX, nextY] = nextDataPoint.position;
                const interpolatedX = nextX * interpolationFactor + 0.5 * (1 - interpolationFactor);
                const interpolatedY = nextY * interpolationFactor + 0.5 * (1 - interpolationFactor);

                const cursorWidth = cursorSize * 0.66;
                const cursorHeight = cursorSize;
                let adjustedX = interpolatedX * widthOfCanvas;
                let adjustedY = (1 - interpolatedY) * heightOfCanvas;
                if (useBackground) {
                    adjustedX = (canvas.width / 2) - ((video.videoWidth * scaleDownFactorBG) / 2) + (interpolatedX * video.videoWidth * scaleDownFactorBG)
                    adjustedY = (canvas.height / 2) - ((video.videoHeight * scaleDownFactorBG) / 2) + (1 - interpolatedY) * video.videoHeight * scaleDownFactorBG;
                }
                if (cursorImage) { ctx.drawImage(cursorImage, adjustedX, adjustedY, cursorWidth, cursorHeight); }
            } else {
                // No future data point exists, fallback to center
                const [x, y] = [0.5, 0.5];
                const cursorWidth = cursorSize * 0.66;
                const cursorHeight = cursorSize;
                let adjustedX = x * widthOfCanvas;
                let adjustedY = (1 - y) * heightOfCanvas;
                if (useBackground) {
                    adjustedX = (canvas.width / 2) - ((video.videoWidth * scaleDownFactorBG) / 2) + (x * video.videoWidth * scaleDownFactorBG);
                    adjustedY = (canvas.height / 2) - ((video.videoHeight * scaleDownFactorBG) / 2) + (1 - y) * video.videoHeight * scaleDownFactorBG;
                }
                if (cursorImage) { ctx.drawImage(cursorImage, adjustedX, adjustedY, cursorWidth, cursorHeight); }
            }
        }

    }

    // Director Cuts
    // // console.log(zoomDirectorSegments)
    let zoomLevel = 1
    const relevantDirectorSegmentFiltered = zoomDirectorSegments ? zoomDirectorSegments
        .filter(segment => segment.dirStartTime <= video.currentTime) : []; // Filter applicable segments
    // // console.log(relevantDirectorSegmentFiltered, video.currentTime)
    if (zoomDirectorSegments && relevantDirectorSegmentFiltered.length > 0 && applyZoomDirector) {// Zooming in
        const relevantDirectorSegment = relevantDirectorSegmentFiltered.reduce((latest, segment) =>
            segment.dirStartTime > latest.dirEndTime ? segment : latest
        ); // Initialize with `null` to handle an empty array gracefully

        const dirStartTime = relevantDirectorSegment.dirStartTime; // Zoom starts at 5 seconds
        const dirEndTime = relevantDirectorSegment.dirEndTime; // Zoom ecnds at 10 seconds
        const targetZoomLevel = relevantDirectorSegment.targetZoomLevel; // 2x zoom
        const previousSegment = zoomDirectorSegments.indexOf(relevantDirectorSegment) === 0
            ? null
            : zoomDirectorSegments[zoomDirectorSegments.indexOf(relevantDirectorSegment) - 1];
        const currentZoomLevel = previousSegment ? previousSegment.targetZoomLevel : 1;

        const initialFocalPoint = relevantDirectorSegment.initialFocalPoint; // Center of the video
        const newFocalPoint = relevantDirectorSegment.newFocalPoint; // New focal point after 10th second


        // Calculate current zoom level
        const zcurrentTime = video.currentTime;
        zoomLevel = currentZoomLevel; // Default zoom is 1x (no zoom)
        // Smoothly transition the focal point after the focalPointChangeTime
        let focalPointX = initialFocalPoint.x;
        let focalPointY = initialFocalPoint.y;
        // // console.log(relevantDirectorSegment.motionDescription)
        if (relevantDirectorSegment.motionDescription == "zoomIn") {
            if (zcurrentTime >= dirStartTime && zcurrentTime <= dirEndTime) {
                const duration = 2; // Duration for the zoom-in effect (e.g., 3 seconds)
                const progress = (zcurrentTime - dirStartTime) / (duration);

                // Ease-out cubic for faster start and slower end
                const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

                zoomLevel = 1 + (targetZoomLevel - 1) * easeOutCubic(progress);
            } else {
                zoomLevel = targetZoomLevel; // Maintain the target zoom level
            }
        }
        else if (relevantDirectorSegment.motionDescription == "zoomOut") {

            if (zcurrentTime >= dirStartTime) {
                const zoomOutDuration = 3; // Duration for the zoom-out effect (e.g., 3 seconds)

                const progress = Math.min((zcurrentTime - dirStartTime) / zoomOutDuration, 1);

                // Ease-out cubic for zooming out smoothly
                const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

                zoomLevel = (currentZoomLevel - (currentZoomLevel - 1) * easeOutCubic(progress));
                // console.log(960, zoomLevel)
            }
            else {
                zoomLevel = targetZoomLevel;
            }
        }

        else if (relevantDirectorSegment.motionDescription == "move") {
            if (zcurrentTime >= dirStartTime) {
                const transitionDuration = (dirEndTime - dirStartTime); // Duration for the focal point transition (e.g., 2 seconds)
                const progress = Math.min((zcurrentTime - dirStartTime) / transitionDuration, 1);
                // console.log("Moving....")
                // Ease-out cubic for smooth focal point transition
                const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

                const easedProgress = easeOutCubic(progress);
                focalPointX = initialFocalPoint.x + (newFocalPoint.x - initialFocalPoint.x) * easedProgress;
                focalPointY = initialFocalPoint.y + (newFocalPoint.y - initialFocalPoint.y) * easedProgress;
            } else {
                // Maintain the final focal point during zoom-out
                focalPointX = newFocalPoint.x;
                focalPointY = newFocalPoint.y;
            }
        }

        else {
            zoomLevel = 1;
        }
        // // console.log(zoomLevel, relevantDirectorSegment.motionDescription, relevantDirectorSegment )

        // Calculate the zoomed area to draw
        const oriZoomLevel = zoomLevel
        if (applyZoomDirectorPreview)
            zoomLevel = 1

        const videoWidth = canvas.width;
        const videoHeight = canvas.height;

        let zoomedWidth = videoWidth / zoomLevel;
        let zoomedHeight = videoHeight / zoomLevel;


        let zoomX = focalPointX * videoWidth - zoomedWidth / 2;
        let zoomY = focalPointY * videoHeight - zoomedHeight / 2;



        if (useBackground) {
            zoomX = (canvas.width / 2) - ((video.videoWidth * scaleDownFactorBG) / 2) + zoomX // Center the cursor
            zoomY = (canvas.height / 2) - ((video.videoHeight * scaleDownFactorBG) / 2) + zoomY;
        }

        // Ensure the zoomed area stays within bounds
        let clampedZoomX = Math.max(0, Math.min(zoomX, videoWidth - zoomedWidth));
        let clampedZoomY = Math.max(0, Math.min(zoomY, videoHeight - zoomedHeight));


        // Draw the zoomed area onto the canvas
        if (!ctx) return
        // ctx.clearRect(0, 0, canvas.width, canvas.height); // Clear the canvas
        ctx.drawImage(
            canvas,
            clampedZoomX,
            clampedZoomY,
            zoomedWidth,
            zoomedHeight,
            0,
            0,
            canvas.width,
            canvas.height
        );


        if (applyZoomDirectorPreview) {
            zoomedWidth = videoWidth / oriZoomLevel;
            zoomedHeight = videoHeight / oriZoomLevel;

            zoomX = focalPointX * videoWidth - zoomedWidth / 2;
            zoomY = focalPointY * videoHeight - zoomedHeight / 2;

            if (useBackground) {
                zoomX = (canvas.width / 2) - ((video.videoWidth * scaleDownFactorBG) / 2) + zoomX // Center the cursor
                zoomY = (canvas.height / 2) - ((video.videoHeight * scaleDownFactorBG) / 2) + zoomY;
            }

            clampedZoomX = Math.max(0, Math.min(zoomX, videoWidth - zoomedWidth));
            clampedZoomY = Math.max(0, Math.min(zoomY, videoHeight - zoomedHeight));

            const boxX = clampedZoomX + zoomedWidth / 2;
            const boxY = clampedZoomY + zoomedHeight / 2;
            const boxSizeX = zoomedWidth / oriZoomLevel;
            const boxSizeY = zoomedHeight / oriZoomLevel;


            ctx.strokeStyle = "red";
            ctx.lineWidth = 2;
            ctx.strokeRect(boxX - boxSizeX / 2, boxY - boxSizeY / 2, boxSizeX, boxSizeY);
        }

    }

    if (showFace && videoFaceElement) {
        // Define dimensions and position for the face-camera video.
        const scaleFactor1079 = (video.videoWidth * 0.25) / videoFaceElement.videoWidth
        const faceWidth = video.videoWidth ? videoFaceElement.videoWidth * scaleFactor1079 * (1 - (zoomLevel - 1) * 0.25) : canvas.width * 0.3 * (1 - (zoomLevel - 1) * 0.25); // Adjust as needed.
        const faceHeight = video.videoWidth ? videoFaceElement.videoHeight * scaleFactor1079 * (1 - (zoomLevel - 1) * 0.25) : canvas.height * 0.3 * (1 - (zoomLevel - 1) * 0.25); // Adjust as needed.
        const margin = canvas.width * 0.03; // Margin from the bottom-right corner
        const x = margin;
        const y = canvas.height - faceHeight - margin;

        // Add shadow effect
        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
        ctx.shadowBlur = 20;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 8;

        // Create and fill a rounded rectangle path for the shadow
        createRoundedRectPath(ctx, x, y, faceWidth, faceHeight, 20);
        ctx.fill();

        // Reset shadow settings before drawing the video
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;


        // Create a rounded rectangle path and set it as the clipping region.
        const canvas4 = document.createElement("canvas");
        const ctx4 = canvas4.getContext("2d", { willReadFrequently: true });
        if (!ctx4) return
        createRoundedRectPath(ctx, x, y, faceWidth, faceHeight, 20);
        ctx.clip();
        // Draw the face-camera video within the clipped (rounded) area.
        // if(videoFaceElement.currentTime != video.currentTime){
        //     videoFaceElement.currentTime == video.currentTime
        //     videoFaceElement.play()
        // }

        ctx.drawImage(videoFaceElement, x, y, faceWidth, faceHeight);
        ctx.restore();
    }

    if (isSubtitlePreview) {
        // Find the current subtitle based on the video time
        const currentSubtitle = transcriptSubtitles.find(
            (subtitle) =>
                video.currentTime >= subtitle.start && video.currentTime <= subtitle.end
        );

        const currentWord = transcriptWords.find(
            (word) =>
                video.currentTime >= word.start && video.currentTime <= word.end
        );

        // If a subtitle is found, render it
        if (currentSubtitle) {
            const maxWidth = canvas.width * 0.7; // Maximum width for the subtitle (60% of canvas width)
            const lineHeight = (subtitleSize / 20) * 24; // Line height for wrapped text
            const textPadding = (subtitleSize / 20) * 10; // Padding around the text box
            const backgroundColor = "rgba(0, 0, 0, 0.7)";
            const defaultTextColor = "white";
            const highlightTextColor = "yellow"; // Color for the highlighted word
            const font = `${subtitleSize}px Arial`;
            // console.log("&&&&&")
            // console.log(subtitlePositionX, subtitlePositionY)
            const x = canvas.width * subtitlePositionX; // Center of the canvas
            const y = canvas.height * subtitlePositionY; // Position near the bottom of the canvas

            ctx.font = font;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";

            // Split text into lines if it exceeds maxWidth
            const splitTextIntoLines = (ctx: CanvasRenderingContext2D, text: string, maxWidth: number) => {
                const words = text.split(" ");
                const lines = [];
                let currentLine = words[0];

                for (let i = 1; i < words.length; i++) {
                    const word = words[i];
                    const testLine = currentLine + " " + word;
                    const testWidth = ctx.measureText(testLine).width;

                    if (testWidth > maxWidth) {
                        lines.push(currentLine);
                        currentLine = word;
                    } else {
                        currentLine = testLine;
                    }
                }

                lines.push(currentLine);
                return lines;
            };

            const lines = splitTextIntoLines(ctx, currentSubtitle.text, maxWidth);
            const textHeight = lines.length * lineHeight;

            // Draw the background rectangle
            ctx.fillStyle = backgroundColor;
            ctx.fillRect(
                x - maxWidth / 2 - textPadding,
                y - textHeight / 2 - textPadding,
                maxWidth + textPadding * 2,
                textHeight + textPadding * 2
            );

            // Draw each line of text
            lines.forEach((line, index) => {
                const words = line.split(" ");
                let xOffset = x - ctx.measureText(line).width / 2; // Center-align the entire line

                words.forEach((word) => {
                    const wordWidth = ctx.measureText(word + " ").width; // Measure word width with a space
                    const isCurrentWord = currentWord && word === currentWord.text;

                    // Set color for the word
                    ctx.fillStyle = isCurrentWord ? highlightTextColor : defaultTextColor;

                    // Draw the word
                    ctx.fillText(word, xOffset + wordWidth / 2, y - textHeight / 2 + lineHeight * index + lineHeight / 2);

                    // Move the xOffset for the next word
                    xOffset += wordWidth;
                });
            });
        }

    }



    return [ctx, ctx2]
}
