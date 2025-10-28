import React from 'react';

interface FullscreenWatermarkProps {
    text?: string;
    className?: string;
    style?: React.CSSProperties;
}

const FullscreenWatermark: React.FC<FullscreenWatermarkProps> = ({
    text = "directstudio.io",
    className = "",
    style = {}
}) => {
    // Create a diagonal grid pattern of watermarks
    const rows = 6;
    const cols = 5;
    const watermarks = [];
    
    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            // Offset every other row for a more diagonal pattern
            const offset = row % 2 === 0 ? 0 : 50;
            const position = {
                left: `${col * 20 + offset}%`,
                top: `${row * 18}%`
            };
            
            // Add watermark with universal visibility
            watermarks.push(
                <div
                    key={`${row}-${col}`}
                    style={{
                        position: "absolute",
                        ...position,
                        fontSize: "28px",
                        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
                        fontWeight: 700,
                        letterSpacing: "2px",
                        transform: "rotate(-30deg) translateX(-50%) translateY(-50%)",
                        whiteSpace: "nowrap",
                        textTransform: "uppercase",
                        color: "rgba(128, 128, 128, 0.35)",
                        textShadow: `
                            1px 1px 0px rgba(255, 255, 255, 0.5),
                            -1px -1px 0px rgba(0, 0, 0, 0.2),
                            2px 2px 4px rgba(0, 0, 0, 0.1)
                        `,
                        WebkitTextStroke: "0.5px rgba(100, 100, 100, 0.3)",
                        mixBlendMode: "normal"
                    }}
                >
                    {text}
                </div>
            );
        }
    }
    
    return (
        <div
            className={`fullscreen-watermark-overlay ${className}`}
            style={{
                position: "fixed",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                overflow: "hidden",
                zIndex: 10001,
                pointerEvents: "none",
                userSelect: "none",
                animation: "fadeInGrid 0.8s ease-in-out",
                ...style
            }}
        >
            {watermarks}
        </div>
    );
};

export default FullscreenWatermark;