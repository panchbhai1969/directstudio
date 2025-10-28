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
  hidden= false,
  windowScale=0.4,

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
      console.log(position)

    };

    const onMouseUp = (event: MouseEvent) => {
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
        // border: "3px solid red",
        position: "relative",
        userSelect: "none",
        overflow: "hidden",
        display: hidden ? "none" : "block",
        aspectRatio: `${containerWidth}/${containerHeight}`,
      }}
      className="absolute inset-0 w-full"
    >
      {/* Perimeter Markings */}
      {/* Top Markings */}
      {isHovered ? (<span><div
        style={{
          position: "absolute",
          top: 0,
          left: "25%",
          width: "1px",
          height: "10px",
          backgroundColor: "black",
        }}
      ></div>
        <div
          style={{
            position: "absolute",
            top: 0,
            left: "50%",
            width: "1px",
            height: "10px",
            backgroundColor: "black",
          }}
        ></div>
        <div
          style={{
            position: "absolute",
            top: 0,
            left: "75%",
            width: "1px",
            height: "10px",
            backgroundColor: "black",
          }}
        ></div>

        {/* Bottom Markings */}
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: "25%",
            width: "1px",
            height: "10px",
            backgroundColor: "black",
          }}
        ></div>
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: "50%",
            width: "1px",
            height: "10px",
            backgroundColor: "black",
          }}
        ></div>
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: "75%",
            width: "1px",
            height: "10px",
            backgroundColor: "black",
          }}
        ></div>

        {/* Left Markings */}
        <div
          style={{
            position: "absolute",
            top: "25%",
            left: 0,
            width: "10px",
            height: "1px",
            backgroundColor: "black",
          }}
        ></div>
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: 0,
            width: "10px",
            height: "1px",
            backgroundColor: "black",
          }}
        ></div>
        <div
          style={{
            position: "absolute",
            top: "75%",
            left: 0,
            width: "10px",
            height: "1px",
            backgroundColor: "black",
          }}
        ></div>

        {/* Right Markings */}
        <div
          style={{
            position: "absolute",
            top: "25%",
            right: 0,
            width: "10px",
            height: "1px",
            backgroundColor: "black",
          }}
        ></div>
        <div
          style={{
            position: "absolute",
            top: "50%",
            right: 0,
            width: "10px",
            height: "1px",
            backgroundColor: "black",
          }}
        ></div>
        <div
          style={{
            position: "absolute",
            top: "75%",
            right: 0,
            width: "10px",
            height: "1px",
            backgroundColor: "black",
          }}
        ></div>
      </span>
      ) : (<span></span>)}
      {/* Coordinate Lines */}
      {isHovered && (
        <>
          {/* Vertical Line */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: `${position.x * 100}%`,
              height: "100%",
              width: "1px",
              backgroundColor: "gray",
              transform: "translateX(-50%)",
            }}
          ></div>
          {/* Horizontal Line */}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: `${position.y * 100}%`,
              width: "100%",
              height: "1px",
              backgroundColor: "gray",
              transform: "translateY(-50%)",
            }}
          ></div>
          {/* Coordinate Labels */}
          <div
            style={{
              position: "absolute",
              left: `${position.x * 100}%`,
              top: `${position.y * 100}%`,
              transform: "translate(-50%, -120%)",
              backgroundColor: "white",
              padding: "2px 5px",
              fontSize: "10px",
              borderRadius: "4px",
              boxShadow: "0 1px 2px rgba(0, 0, 0, 0.2)",
            }}
          >
            ({(position.x * containerWidth).toFixed(1)}, {(position.y * containerHeight).toFixed(1)})
          </div>
        </>
      )}

      {/* Dot */}
      <div
        onMouseDown={handleMouseDown}
        style={{
          width: isHovered ? `${scaledSize.width * imageScaleFactor}px` : 0,
          height: isHovered ? `${scaledSize.height * imageScaleFactor}px` : 0,
          backgroundColor: isHovered ? "red" : "transparent",
          borderRadius: "50%", // Makes it round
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
