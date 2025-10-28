"use client";

import React, { useState, useEffect, RefObject } from "react";

interface CanvasProps {
    canvasRef: RefObject<HTMLCanvasElement | null>;
    canvasWidth: number;
    canvasHeight: number;
    canvasWindowScale: number;
    clearFunction: (x: boolean) => void;

    posX: number;
    posY: number;
    zoomLevel: number;
    showBox: boolean;
    isPlaying: boolean;
    customSize?: boolean;

    setposX: (x: number) => void
    setposY: (x: number) => void

}


const CanvasComponent: React.FC<CanvasProps> = ({ canvasRef, canvasWidth, canvasHeight, canvasWindowScale, clearFunction, posX, posY, zoomLevel, showBox, isPlaying, setposX, setposY, customSize = false }) => {
    // const [dot, setDot] = useState<{ x: number; y: number } | null>({
    //     x: (1-posX) * (customSize ? 1920 : canvasWidth) * canvasWindowScale,
    //     y: posY * (customSize ? 1080 : canvasHeight) * canvasWindowScale
    // });
    const [dot, setDot] = useState<{ x: number; y: number } | null>(null)
    const [dragging, setDragging] = useState(false);
    const [isHovering, setIsHovering] = useState(false);
    const [showDot, setShowDot] = useState(false);
    const [originalImage, setOriginalImage] = useState<HTMLCanvasElement | null>(null)
    const getCursorPosition = (
        event: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
    ) => {
        const canvas = canvasRef.current;
        if (!canvas) return { x: 0, y: 0 };

        const rect = canvas.getBoundingClientRect();

        const x = ("touches" in event ? event.touches[0].clientX - rect.left : event.clientX - rect.left) / canvasWindowScale;
        const y = ("touches" in event ? event.touches[0].clientY - rect.top : event.clientY - rect.top) / canvasWindowScale;

        return { x, y };
    };

    const getDistance = (point1: { x: number; y: number; }, point2: { x: number; y: number; }) => {
        return Math.hypot(point2.x - point1.x, point2.y - point1.y);
    };

    const handleMouseDown = (event: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
        const { x, y } = getCursorPosition(event);
        console.log({ x, y })

        const canvas = event.currentTarget;
        setOriginalImage(canvasRef.current)
        // if (dot && getDistance(dot, getCursorPosition(event)) > 100) { canvas.style.cursor = "default"; return };
        setDragging(true);
        setShowDot(true);
        setDot({ x, y });
        console.log({ x, y }, "near")
        canvas.style.cursor = "pointer"


        if (canvasRef.current) {
            setposX(1 - (x / canvasRef.current.width));
            setposY(y / canvasRef.current.height)
        }
        

    };

    const handleMouseMove = (event: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
        if (!dragging) return;

        const { x, y } = getCursorPosition(event);
        const canvas = event.currentTarget;

        // Move both the dot and the zoom box
        setShowDot(true);
        if (dot && getDistance(dot, getCursorPosition(event)) > 100) {
            canvas.style.cursor = "default";
            return
        };

        canvas.style.cursor = "pointer";
        setDot({ x, y });
        // setposX(1 - (x / canvasRef.current.width))
        // setposY(y / canvasRef.current.height)

    };

    const handleMouseUp = () => {
        setDragging(false);
        // setDot(null); // Remove dot when mouse is released
        setShowDot(false);
        setIsHovering(false)
        setOriginalImage(null)

    };

    useEffect(() => {
        // console.log(posX, posY, 93)
        // setDot({
        //     x: (1 - posX) * canvasRef.current.width,
        //     y: (posY) * canvasRef.current.height
        // })

    }, [showBox])

    useEffect(() => {
        if (!isPlaying) {
            const canvas = canvasRef.current;
            if (!canvas) return;
            //console.log(isHovering)
            const ctx = canvas.getContext("2d");
            if (!ctx) return;


            clearFunction(true)


            try {
                if (showBox && dot) {
                    const boxX = dot.x;
                    const boxY = dot.y;

                    // Draw the zoom box
                    //console.log(97,zoomLevel)
                    // const boxSizeX = (canvasRef.current.width / zoomLevel)
                    // const boxSizeY = (canvasRef.current.height / zoomLevel)
                    ctx.strokeStyle = "blue";
                    ctx.lineWidth = 2;
                    // ctx.strokeRect(boxX - boxSizeX / 2, boxY - boxSizeY / 2, boxSizeX, boxSizeY);
                }

                if (dot) {
                    // ctx.fillStyle = "red";
                    // ctx.beginPath();
                    // ctx.arc(dot.x, dot.y, 25, 0, Math.PI * 2);
                    // ctx.fill();
                }
            } catch (error) {
                console.log(error)
            }
        }
    }, [dot, canvasRef, isHovering, showBox]);

    return (
        <canvas
            ref={canvasRef}
            width={(customSize ? 1920 : canvasWidth) * canvasWindowScale}
            height={(customSize ? 1080 : canvasHeight) * canvasWindowScale}
            style={{
                border: "1px solid black",
                borderRadius: "6px",
                width: `${(customSize ? 1920 : canvasWidth) * canvasWindowScale}px`,
                height: `${(customSize ? 1080 : canvasHeight) * canvasWindowScale}px`
            }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp} // Remove dot if mouse leaves canvas
            onTouchStart={handleMouseDown}
            onTouchMove={handleMouseMove}
            onTouchEnd={handleMouseUp}
            onMouseEnter={() => setIsHovering(true)}

        />
    );
};

export default CanvasComponent;
