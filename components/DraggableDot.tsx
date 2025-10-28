import React, { useState, useRef, useEffect } from "react";

interface DraggableDotProps {
  containerWidth?: number;
  containerHeight?: number;
  dotSize?: number;
  positionX?: number;
  positionY?: number;
  imageWidth?: number;
  imageHeight?: number;
  onPositionChange?: (x: number, y: number) => void;
  imageScaleFactor?: number;
  imageUrl:string;
}

const DraggableDot: React.FC<DraggableDotProps> = ({
  containerWidth = 600,
  containerHeight = 360,
  dotSize = 20,
  positionX = 0,
  positionY = 0,
  imageWidth = 60,
  imageHeight = 60,
  imageScaleFactor= 1,
  imageUrl = "",
  onPositionChange,
  
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [position, setPosition] = useState<{ x: number; y: number }>({ x: positionX, y: positionY });
  const [scaledSize, setScaledSize] = useState<{ width: number; height: number }>({
    width: imageWidth,
    height: imageHeight,
  });

  useEffect(() => {
    if (containerRef.current) {
      const resizeObserver = new ResizeObserver(() => {
        if (!containerRef.current) return;
        const containerRect = containerRef.current.getBoundingClientRect();
        const scaleFactor = containerRect.width / containerWidth;
        console.log("scaleFactor")
        console.log(scaleFactor, containerRect.width, containerWidth)
        setScaledSize({
          width: imageWidth * scaleFactor,
          height: imageHeight * scaleFactor,
        });
      });

      resizeObserver.observe(containerRef.current);

      return () => resizeObserver.disconnect();
    }
  }, [containerWidth, imageWidth, imageHeight]);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;

    const containerRect = containerRef.current.getBoundingClientRect();

    const onMouseMove = (event: MouseEvent) => {
      let x = event.clientX - containerRect.left;
      let y = event.clientY - containerRect.top;

      // Constrain the dot within the container
      x = Math.max(0, Math.min(x, containerRect.width));
      y = Math.max(0, Math.min(y, containerRect.height));

      // Update the position as a ratio
      const xRatio = parseFloat((x / containerRect.width).toFixed(2));
      const yRatio = parseFloat((y / containerRect.height).toFixed(2));

      setPosition({ x: xRatio, y: yRatio });

      if (onPositionChange) {
        onPositionChange(xRatio, yRatio);
      }
    };

    const onMouseUp = () => {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
    };

    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
  };

  return (
    <div
      ref={containerRef}
      style={{
        width: `${containerWidth*0.3}px`,
        height: `${containerHeight*0.3}px`,
        border: "2px solid black",
        position: "relative",
        userSelect: "none",
        overflow: "hidden",
        // aspectRatio: "16/9",
      }}
    >
      {true?(<div
        onMouseDown={handleMouseDown}
        style={{
          width: `${scaledSize.width*imageScaleFactor}px`,
          height: `${scaledSize.height*imageScaleFactor}px`,
          backgroundColor: "red",
          position: "relative",
          top: `${position.y * 100}%`,
          left: `${position.x * 100}%`,
          // transform: "translate(-50%, -50%)",
          cursor: "grab",
        }}
      />):(

        <img
        onMouseDown={handleMouseDown}
        src={imageUrl}
        style={{
          width: `${scaledSize.width*imageScaleFactor}px`,
          height: `${scaledSize.height*imageScaleFactor}px`,
          backgroundColor: "red",
          position: "relative",
          top: `${position.y * 100}%`,
          left: `${position.x * 100}%`,
          // transform: "translate(-50%, -50%)",
          cursor: "grab",
        }}
      />

      )}
    </div>
  );
};

export default DraggableDot;
