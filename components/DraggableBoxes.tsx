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
  imageUrl: string;
  hidden: boolean;
  windowScale: number;
}

const DraggableDotOverlay: React.FC<DraggableDotProps> = ({
  containerWidth = 600,
  containerHeight = 360,
  dotSize = 20,
  positionX = 0,
  positionY = 0,
  imageWidth = 60,
  imageHeight = 60,
  imageScaleFactor = 1,
  imageUrl = "",
  onPositionChange,
  hidden = false,
  windowScale = 0.4,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [position, setPosition] = useState<{ x: number; y: number }>({ x: positionX, y: positionY });
  const [isHovered, setIsHovered] = useState<boolean>(false);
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
      x = Math.max(0, Math.min(x, containerRect.width));
      y = Math.max(0, Math.min(y, containerRect.height));
      const xRatio = parseFloat((x / containerRect.width).toFixed(2));
      const yRatio = parseFloat((y / containerRect.height).toFixed(2));
      setPosition({ x: xRatio, y: yRatio });
    };
    const onMouseUp = (event: MouseEvent) => {
      let x = event.clientX - containerRect.left;
      let y = event.clientY - containerRect.top;
      x = Math.max(0, Math.min(x, containerRect.width));
      y = Math.max(0, Math.min(y, containerRect.height));
      const xRatio = parseFloat((x / containerRect.width).toFixed(2));
      const yRatio = parseFloat((y / containerRect.height).toFixed(2));
      setPosition({ x: xRatio, y: yRatio });
      if (onPositionChange) {
        onPositionChange(xRatio, yRatio);
      }
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
    };
    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
  };

  return (
    <div
      hidden={hidden}
      ref={containerRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        height: `${window.innerHeight * windowScale}px`,
        position: "relative",
        userSelect: "none",
        overflow: "hidden",
        display: hidden ? "none" : "block",
        aspectRatio: `${containerWidth}/${containerHeight}`,
      }}
      className="absolute inset-0 w-full"
    >
      {/* Box Overlay */}
      <div
        style={{
          position: "absolute",
          top: `${position.y * 100}%`,
          left: `${position.x * 100}%`,
          width: `${scaledSize.width * imageScaleFactor}px`,
          height: `${scaledSize.height * imageScaleFactor}px`,
          transform: "translate(-50%, -50%)",
          border: "2px solid blue",
          backgroundColor: "rgba(0, 0, 255, 0.1)",
        }}
      />
      {/* Dot */}
      <div
        onMouseDown={handleMouseDown}
        style={{
          width: `${dotSize}px`,
          height: `${dotSize}px`,
          backgroundColor: "red",
          borderRadius: "50%",
          position: "absolute",
          top: `${position.y * 100}%`,
          left: `${position.x * 100}%`,
          transform: "translate(-50%, -50%)",
          cursor: "grab",
        }}
      />
    </div>
  );
};

export default DraggableDotOverlay;
