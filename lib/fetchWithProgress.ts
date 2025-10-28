export const fetchWithProgressLib = async (url: string, type: string, setLoadingFromServerMessage: (arg0: string) => void) => {
    setLoadingFromServerMessage(`Fetching ${type}...`);
    const response = await fetch(url);

    if (!response.body) throw new Error(`Failed to fetch ${type}, response body is null`);

    const reader = response.body.getReader();
    const contentLength = parseInt(response.headers.get("Content-Length") || '0');

    let receivedLength = 0;
    let chunks = [];

    while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        receivedLength += value.length;

        if (contentLength) {
            const progress = ((receivedLength / contentLength) * 100).toFixed(2);
            setLoadingFromServerMessage(`Downloading ${type}: ${progress}%`);
        }
    }

    const blob = new Blob(chunks);
    return blob;
};