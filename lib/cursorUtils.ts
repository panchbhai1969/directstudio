interface CursorData {
    position: [number, number];
    cursorType: string;
    timestamp: number;
    clickType: string;
}

interface ZoomDirectorSegment {
    motionDescription: string;
    dirStartTime: number;
    dirEndTime: number;
    targetZoomLevel: number;
    initialFocalPoint: { x: number, y: number };
    newFocalPoint: { x: number, y: number };
    startSegmentTime: number;
}

// Function to calculate the Euclidean distance between two points
function calculateDistance(point1: [number, number], point2: [number, number]): number {
    const dx = point2[0] - point1[0];
    const dy = point2[1] - point1[1];
    return Math.sqrt(dx * dx + dy * dy);
}

type ZoomBoundaryCheckResult =
    | { inside: true; marginX: number; marginY: number }
    | { inside: false };


function isCursorInsideZoomedArea(
    focalX: number,
    focalY: number,
    zoom: number,
    cursorX: number,
    cursorY: number
): ZoomBoundaryCheckResult {
    // Calculate the visible area size based on zoom level
    const visibleSize = 1 / zoom;
    const halfSize = visibleSize / 2;
    // focalY = 1 - focalY;
    cursorY = 1 - cursorY;

    // Calculate the boundaries of the zoomed area
    const minX = focalX - halfSize;
    const maxX = focalX + halfSize;
    const minY = focalY - halfSize;
    const maxY = focalY + halfSize;

    // Check if cursor is within the boundaries
    const insideX = cursorX >= minX && cursorX <= maxX;
    const insideY = cursorY >= minY && cursorY <= maxY;

    if (insideX && insideY) {
        // Calculate the margins from the edges
        const marginX = Math.min(cursorX - minX, maxX - cursorX);
        const marginY = Math.min(cursorY - minY, maxY - cursorY);
        return { inside: true, marginX, marginY };
    } else {
        return { inside: false };
    }
}


const distance = (p1: [number, number], p2: [number, number]): number => {
    return Math.sqrt((p1[0] - p2[0]) ** 2 + (p1[1] - p2[1]) ** 2);
};

const calculateCenter = (positions: [number, number][]): [number, number] => {
    const x = positions.reduce((sum, p) => sum + p[0], 0) / positions.length;
    const y = positions.reduce((sum, p) => sum + p[1], 0) / positions.length;
    return [x, y];
};

const calculateStdDev = (distances: number[]): number => {
    if (distances.length <= 1) return 0;
    const mean = distances.reduce((sum, d) => sum + d, 0) / distances.length;
    const variance = distances.reduce((sum, d) => sum + (d - mean) ** 2, 0) / (distances.length - 1);
    return Math.sqrt(variance);
};

const isCursorInSafeZone = (
    focalX: number,
    focalY: number,
    zoom: number,
    cursorX: number,
    cursorY: number,
    safeZonePercent: number = 0.75
): boolean => {
    const visibleSize = 1 / zoom;
    const safeSize = visibleSize * safeZonePercent;
    const halfSafeSize = safeSize / 2;
    
    cursorY = 1 - cursorY;
    
    const safeMinX = focalX - halfSafeSize;
    const safeMaxX = focalX + halfSafeSize;
    const safeMinY = focalY - halfSafeSize;
    const safeMaxY = focalY + halfSafeSize;
    
    return cursorX >= safeMinX && cursorX <= safeMaxX && 
           cursorY >= safeMinY && cursorY <= safeMaxY;
};

export const generateCinematicTransitions = (data: CursorData[]): ZoomDirectorSegment[] => {
    const segments: ZoomDirectorSegment[] = [];
    let i = 0;
    const n = data.length;
    let zoomInCenter: [number, number] | null = null;
    let isZoomedIn = false;
    let targetZoomLevel = 1.5;
    let lastZoomChangeTime = -10;
    const minSegmentGap = 1.5;

    data.sort((a, b) => a.timestamp - b.timestamp);

    while (i < n) {
        const currentTime = data[i].timestamp;

        const windowEndTime = currentTime + 6;
        let windowData = data.filter((entry) => currentTime <= entry.timestamp && entry.timestamp < windowEndTime);

        if (windowData.length === 0) {
            i++;
            continue;
        }

        // Step 1: Calculate the average position of the points
        const averagePosition = windowData.reduce(
            (acc, entry) => {
                acc.x += entry.position[0];
                acc.y += entry.position[1];
                return acc;
            },
            { x: 0, y: 0 }
        );

        averagePosition.x /= windowData.length;
        averagePosition.y /= windowData.length;

        // Step 2: Find the maximum distance from the average position to any point within the rectangle
        const maxDistance = windowData.reduce((maxDist, entry) => {
            const dist = Math.sqrt(
                Math.pow(entry.position[0] - averagePosition.x, 2) + Math.pow(entry.position[1] - averagePosition.y, 2)
            );
            return Math.max(maxDist, dist);
        }, 0);

        const positions = windowData.map((entry) => entry.position);
        const center = calculateCenter(positions);
        const distances = positions.map((p) => distance(p, center));
        const stdDev = calculateStdDev(distances);
        
        const hasClick = windowData.some(entry => entry.clickType && entry.clickType !== "" && entry.clickType !== "none");
        
        const marginFactor = hasClick ? 1.5 : 1.3;
        const adjustedWidth = maxDistance * marginFactor;
        const adjustedHeight = maxDistance * marginFactor;

        targetZoomLevel = 1 + Math.min(1, adjustedWidth, adjustedHeight);

        let motionDescription: string = "none";
        let dirStartTime = currentTime;
        let dirEndTime = currentTime + 3;
        let initialFocalPoint: { x: number, y: number };
        let newFocalPoint: { x: number, y: number };
        const nextPositions = data.slice(i + 1, Math.min(i + 40, n)).map(entry => entry.position);
        
        const lastSegment = segments.length > 0 ? segments[segments.length - 1] : null;

        if ((hasClick || stdDev < 0.2) && !isZoomedIn && (data[n - 1].timestamp - currentTime > 3) && (currentTime - lastZoomChangeTime >= minSegmentGap)) {
            motionDescription = "zoomIn";
            zoomInCenter = center;
            isZoomedIn = true;
            
            if (hasClick && maxDistance < 0.05) {
                targetZoomLevel = Math.min(2.2, targetZoomLevel * 1.3);
            } else if (hasClick) {
                targetZoomLevel = Math.min(2.0, targetZoomLevel * 1.2);
            } else {
                targetZoomLevel = Math.min(1.8, targetZoomLevel * 1.1);
            }
            
            let newCenter = { x: center[0], y: 1 - center[1] };
            
            const isNearEdge = center[0] < 0.25 || center[0] > 0.75 || center[1] < 0.25 || center[1] > 0.75;
            
            if (isNearEdge && targetZoomLevel > 1.5) {
                const wouldBeSafe = windowData.every(entry => 
                    isCursorInSafeZone(
                        newCenter.x,
                        newCenter.y,
                        targetZoomLevel,
                        entry.position[0],
                        entry.position[1],
                        0.75
                    )
                );
                
                if (!wouldBeSafe) {
                    targetZoomLevel = Math.max(1.4, targetZoomLevel * 0.75);
                }
            }
            
            if (lastSegment && lastSegment.motionDescription === "move") {
                const distanceFromLast = Math.sqrt(
                    Math.pow(newCenter.x - lastSegment.newFocalPoint.x, 2) + 
                    Math.pow(newCenter.y - lastSegment.newFocalPoint.y, 2)
                );
                if (distanceFromLast < 0.1) {
                    initialFocalPoint = lastSegment.newFocalPoint;
                } else {
                    initialFocalPoint = newCenter;
                }
            } else if (lastSegment && lastSegment.motionDescription === "zoomOut") {
                const distanceFromLast = Math.sqrt(
                    Math.pow(newCenter.x - lastSegment.initialFocalPoint.x, 2) + 
                    Math.pow(newCenter.y - lastSegment.initialFocalPoint.y, 2)
                );
                if (distanceFromLast < 0.1) {
                    initialFocalPoint = lastSegment.initialFocalPoint;
                } else {
                    initialFocalPoint = newCenter;
                }
            } else {
                initialFocalPoint = newCenter;
            }
            newFocalPoint = newCenter;
        } else if (isZoomedIn && nextPositions.some(p => distance(p, [data[i].position[0], data[i].position[1]]) > 0.05) ) {
            motionDescription = "zoomOut";
            targetZoomLevel = 1;
            
            if (lastSegment) {
                initialFocalPoint = lastSegment.newFocalPoint;
            } else {
                initialFocalPoint = { x: 0.5, y: 0.5 };
            }
            newFocalPoint = { x: 0.5, y: 0.5 };
            zoomInCenter = null;
            isZoomedIn = false;
        } else if (isZoomedIn && (data[n - 1].timestamp - currentTime) > 1) {
            const currentFocalPoint = lastSegment ? lastSegment.newFocalPoint : { x: center[0], y: 1 - center[1] };
            const currentZoom = lastSegment ? lastSegment.targetZoomLevel : targetZoomLevel;
            
            const lookAheadWindow = data.slice(i, Math.min(i + 20, n));
            
            const cursorOutsideSafeZone = lookAheadWindow.some(entry => 
                !isCursorInSafeZone(
                    currentFocalPoint.x,
                    currentFocalPoint.y,
                    currentZoom,
                    entry.position[0],
                    entry.position[1],
                    0.75
                )
            );
            
            if (cursorOutsideSafeZone) {
                const cursorNearActualEdge = lookAheadWindow.some(entry => 
                    entry.position[0] < 0.15 || entry.position[0] > 0.85 ||
                    entry.position[1] < 0.15 || entry.position[1] > 0.85
                );
                
                if (cursorNearActualEdge) {
                    motionDescription = "zoomOut";
                    targetZoomLevel = 1;
                    
                    if (lastSegment) {
                        initialFocalPoint = lastSegment.newFocalPoint;
                    } else {
                        initialFocalPoint = { x: 0.5, y: 0.5 };
                    }
                    newFocalPoint = { x: 0.5, y: 0.5 };
                    zoomInCenter = null;
                    isZoomedIn = false;
                } else {
                    motionDescription = "move";
                    
                    if (lastSegment) {
                        if (lastSegment.motionDescription === "zoomIn") {
                            initialFocalPoint = lastSegment.initialFocalPoint;
                        } else {
                            initialFocalPoint = lastSegment.newFocalPoint;
                        }
                        targetZoomLevel = lastSegment.targetZoomLevel;
                    } else {
                        initialFocalPoint = { x: data[i].position[0], y: 1 - data[i].position[1] };
                        targetZoomLevel = 1.5;
                    }
                    newFocalPoint = { x: center[0], y: 1 - center[1] };
                }
            } else if (stdDev < 0.2) {
                motionDescription = "move";
                
                if (lastSegment) {
                    if (lastSegment.motionDescription === "zoomIn") {
                        initialFocalPoint = lastSegment.initialFocalPoint;
                    } else {
                        initialFocalPoint = lastSegment.newFocalPoint;
                    }
                    targetZoomLevel = lastSegment.targetZoomLevel;
                } else {
                    initialFocalPoint = { x: data[i].position[0], y: 1 - data[i].position[1] };
                    targetZoomLevel = 1.5;
                }
                newFocalPoint = { x: center[0], y: 1 - center[1] };
            } else {
                i += windowData.length;
                continue;
            }
        }
        else {
            i += windowData.length;
            continue;
        }

        // Check if any point in the window data is outside the zoomed area
        // This helps determine if we need to adjust our zoom or motion
        let pointsOutsideZoom = false;

        if (isZoomedIn && zoomInCenter) {
            // Check if any points in the window are outside the zoomed area
            pointsOutsideZoom = windowData.some(entry => {
                const result = isCursorInsideZoomedArea(
                    entry.position[0],
                    entry.position[1],
                    targetZoomLevel,
                    motionDescription === "move" ? newFocalPoint.x : initialFocalPoint.x,
                    motionDescription === "move" ? newFocalPoint.y : initialFocalPoint.y
                );
                if (!result.inside) {
                    if (motionDescription === "zoomIn") {
                        targetZoomLevel = Math.max(targetZoomLevel - 0.1, 1);
                        // Keep reducing zoom level until the cursor is inside the zoomed area or we reach zoom level 1
                        let adjResult;
                        do {
                            adjResult = isCursorInsideZoomedArea(
                                entry.position[0],
                                entry.position[1],
                                targetZoomLevel,
                                initialFocalPoint.x,
                                initialFocalPoint.y
                            );

                            if (!adjResult.inside) {
                                targetZoomLevel = Math.max(targetZoomLevel - 0.1, 1);
                            }
                        } while (!adjResult.inside && targetZoomLevel > 1);

                        // If we had to reduce to zoom level 1, change motion to zoomOut
                        if (targetZoomLevel === 1) {
                            // Get the zoom level of the last segment if it exists
                            targetZoomLevel = 1
                            motionDescription = "zoomOut";
                        }
                        // console.log("targetZoomLevel", targetZoomLevel, entry.timestamp);
                    }
                    else if (motionDescription === "move") {
                        targetZoomLevel = 1
                        motionDescription = "zoomOut";
                        console.log("move", entry.timestamp);
                    }
                }
                return !result.inside;
            });
        }

        if (currentTime >= 0) {
            segments.push({
                motionDescription,
                dirStartTime,
                dirEndTime,
                targetZoomLevel,
                initialFocalPoint,
                newFocalPoint,
                startSegmentTime: currentTime,
            });
            
            if (motionDescription === "zoomIn" || motionDescription === "zoomOut") {
                lastZoomChangeTime = currentTime;
            }
        }

        i += Math.max(1, Math.floor(windowData.length * 0.75));
    }

    // Add a final zoom out 2 seconds before the end if there's enough data
    if (segments.length > 0 && data.length > 0) {
        const lastTimestamp = data[data.length - 1].timestamp;
        const zoomOutStartTime = Math.max(0, lastTimestamp - 2); // 2 seconds before the end

        // Get the last segment to determine current zoom level
        const lastSegment = segments[segments.length - 1];
        const currentZoomLevel = lastSegment ? lastSegment.targetZoomLevel : 1;

        // Only add zoom out if we're zoomed in
        if (currentZoomLevel > 1) {
            segments.push({
                motionDescription: "zoomOut",
                dirStartTime: zoomOutStartTime,
                dirEndTime: lastTimestamp,
                targetZoomLevel: 1, // Zoom all the way out to 1
                initialFocalPoint: lastSegment.initialFocalPoint,
                newFocalPoint: { x: 0.5, y: 0.5 }, // Center of the screen
                startSegmentTime: zoomOutStartTime,
            });
        }
    }

    return segments;
};
