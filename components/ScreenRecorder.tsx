import React, { useState, useEffect } from "react";

const ScreenRecorder: React.FC = () => {
  const [recorder, setRecorder] = useState<MediaRecorder | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [mouseClicks, setMouseClicks] = useState<{ x: number; y: number }[]>([]);

  // Function to get screen stream
  const getScreenStream = async (): Promise<MediaStream> => {
    return await navigator.mediaDevices.getDisplayMedia({
      video: {
        // cursor: "always", // Always capture the cursor
        frameRate: { ideal: 60, max: 60 },
      },
      audio: false, // Change to true if you need audio
    });
  };

  // Function to start recording
  const startRecording = async () => {
    const stream = await getScreenStream();
    const mediaRecorder = new MediaRecorder(stream);
    const chunks: Blob[] = [];

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunks.push(event.data);
      }
    };

    mediaRecorder.onstop = () => {
      const blob = new Blob(chunks, { type: "video/webm" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "recording.webm";
      a.click();
    };

    mediaRecorder.start();
    setRecorder(mediaRecorder);
    setIsRecording(true);
  };

  // Function to stop recording
  const stopRecording = () => {
    if (recorder) {
      recorder.stop();
      setIsRecording(false);
    }
  };

  // Function to track mouse clicks
  const handleMouseClick = (event: MouseEvent) => {
    const { clientX, clientY } = event;
    setMouseClicks((prevClicks) => [...prevClicks, { x: clientX, y: clientY }]);

    // Indicate click visually
    const clickIndicator = document.createElement("div");
    clickIndicator.style.position = "absolute";
    clickIndicator.style.top = `${clientY}px`;
    clickIndicator.style.left = `${clientX}px`;
    clickIndicator.style.width = "10px";
    clickIndicator.style.height = "10px";
    clickIndicator.style.borderRadius = "50%";
    clickIndicator.style.backgroundColor = "red";
    clickIndicator.style.pointerEvents = "none";
    document.body.appendChild(clickIndicator);

    // Remove the click indicator after a short time
    setTimeout(() => {
      clickIndicator.remove();
    }, 500);
  };

  // Attach and detach the mouse click event listener
  useEffect(() => {
    if (isRecording) {
      document.addEventListener("mousedown", handleMouseClick);
    } else {
      document.removeEventListener("mousedown", handleMouseClick);
    }

    return () => {
      document.removeEventListener("mousedown", handleMouseClick);
    };
  }, [isRecording]);

  return (
    <div style={{ padding: "20px" }}>
      <h1>Screen Recorder with Mouse Click Tracking</h1>
      <button
        onClick={startRecording}
        disabled={isRecording}
        style={{
          marginRight: "10px",
          padding: "10px 20px",
          backgroundColor: "green",
          color: "white",
          border: "none",
          cursor: "pointer",
        }}
      >
        Start Recording
      </button>
      <button
        onClick={stopRecording}
        disabled={!isRecording}
        style={{
          padding: "10px 20px",
          backgroundColor: "red",
          color: "white",
          border: "none",
          cursor: "pointer",
        }}
      >
        Stop Recording
      </button>
      <div style={{ marginTop: "20px" }}>
        <h3>Mouse Clicks:</h3>
        <ul>
          {mouseClicks.map((click, index) => (
            <li key={index}>
              X: {click.x}, Y: {click.y}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default ScreenRecorder;
