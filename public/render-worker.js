self.onmessage = async (e) => {
    const { videoFrame, width, height } = e.data;

    if (!self.canvas) {
        self.canvas = new OffscreenCanvas(width, height);
        self.ctx = self.canvas.getContext("2d");
    }

    const ctx = self.ctx;
    ctx.clearRect(0, 0, width, height);
    
    if (videoFrame) {
        ctx.drawImage(videoFrame, 0, 0, width, height);
    }

    self.postMessage(self.canvas.transferToImageBitmap(), [self.canvas.transferToImageBitmap()]);
};
