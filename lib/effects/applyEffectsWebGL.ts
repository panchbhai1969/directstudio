import { CursorEvent, ImageSegment, SubtitleInfo, WordInfo, ZoomDirectorSegment } from "@/types/videoSegemnts";
import { Ref } from "react";



export const applyEffectsWebGL = (
    canvas: HTMLCanvasElement,
    canvas2: HTMLCanvasElement,
    video: HTMLVideoElement,
    canvasScale: number,
    useBackground: boolean,
    BGImageCache: HTMLImageElement | undefined,
    scaleDownFactorBG: number,
    customSize: boolean,
    imageSegments: Array<ImageSegment>,
    imageCache: { [id: number]: HTMLImageElement },
    noBGImageCache: { [id: number]: HTMLImageElement },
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
    glRef: React.RefObject<WebGLRenderingContext | null> ,
    canvasRef: React.RefObject<HTMLCanvasElement | null> ,
    programRef: React.RefObject<WebGLProgram | null> ,
    textureRef: React.RefObject<WebGLTexture | null> ,
    backgroundTextureRef: React.RefObject<WebGLTexture| null>
) => {
    console.log(!glRef.current , !textureRef.current , !programRef.current,  !canvasRef.current)
    if (!glRef.current  || !textureRef.current || !programRef.current || !canvasRef.current) return;
    const gl = glRef.current;
    const texture = textureRef.current;
    const program = programRef.current;
    const scaleLocation = gl.getUniformLocation(program, "scale");
    const roundLocation = gl.getUniformLocation(program, "uRoundEdges");
    const borderRadiusLocation = gl.getUniformLocation(program, "borderRadius");
    const translationLocation = gl.getUniformLocation(program, "translation");

    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    
    // Draw background first, if available
    if (backgroundTextureRef.current) {
        gl.uniform1i(roundLocation, 0);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, backgroundTextureRef.current);
        gl.uniform1f(scaleLocation, 1); // Full screen
        gl.uniform2fv(translationLocation, [0, 0]); // No translation
        gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    // Draw video on top if ready
    // if (video.readyState >= 2) {
    //   gl.bindTexture(gl.TEXTURE_2D, texture);
    //   gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
    //   console.log(scale)
    //   gl.uniform1f(scaleLocation, scale); // Video at half scale
    // }

    if (video.readyState >= 2) {
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(
            gl.TEXTURE_2D,
            0,
            gl.RGBA,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            video
        );
        gl.uniform1f(scaleLocation, scaleDownFactorBG);           // Scale video to half size (centered)
        gl.uniform1i(roundLocation, 1);             // Enable rounded mask for video
        gl.uniform1f(borderRadiusLocation, 0.01);    // Adjust border radius (0.1 is an example)
        gl.uniform2fv(translationLocation, [0, 0]); // No translation
        gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    let zoomScale = 1.0;       // default: no zoom
    let zoomTranslation: [number, number] = [0, 0];
    let targetZoomLevel = 1.5
    console.log(video.currentTime)
    const elapsed = video.currentTime
    if (elapsed >= 3) {
        // t goes from 0 to 1 during the 2-second zoom duration.
        const duration = 2; // Duration for the zoom-in effect (e.g., 3 seconds)
        const progress = (elapsed - 3) / (duration);

        // Ease-out cubic for faster start and slower end
        const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

        zoomScale = Math.min(1 + (targetZoomLevel - 1) * easeOutCubic(progress), targetZoomLevel);
        // const t = Math.min((elapsed - 3) / 2, 1);
        // Interpolate scale from 1.0 to 2.0.
        // zoomScale = 1 + t * (2 - 1);
        // We want to zoom about point p. For a 1440x900 canvas, with p = (0.3*width,0.5*height)
        // convert to NDC:
        //   p.x = (0.3*1440)/(1440/2) - 1 = -0.4, and p.y = 0.
        const p: [number, number] = [-0.4, 0];
        // To keep p fixed when scaling, the translation must be: p*(1 - s)
        zoomTranslation = [p[0] * (1 - zoomScale), p[1] * (1 - zoomScale)];
        // Set the uniforms for the final pass (the “zoom” pass).
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(
            gl.TEXTURE_2D,
            0,
            gl.RGBA,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            canvasRef.current
        );
        gl.uniform1f(scaleLocation, zoomScale);           // Scale video to half size (centered)
        gl.uniform1i(roundLocation, 1);             // Enable rounded mask for video
        gl.uniform1f(borderRadiusLocation, 0.01);    // Adjust border radius (0.1 is an example)
        gl.uniform2fv(translationLocation, zoomTranslation); // No translation
        gl.drawArrays(gl.TRIANGLES, 0, 6);

    }

    gl.drawArrays(gl.TRIANGLES, 0, 6);
   
};
