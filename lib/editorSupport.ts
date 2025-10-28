import { Sentence, WordInfo, SubtitleInfo } from "@/types/videoSegemnts";

/**
 * Shared function to group words into segments based on punctuation and word count
 * Used by both subtitle generation and translation processing
 */
export function groupWordsIntoSegments(
    words: WordInfo[], 
    maxWordsPerLine: number = 9
): SubtitleInfo[] {
    if (!words || words.length === 0) return [];
    
    const segments: SubtitleInfo[] = [];
    let id = 1;
    
    // Helper variables to group words
    let currentText = "";
    let currentStart = words[0]?.start || 0;
    let currentSpeaker = words[0]?.speaker || 0;
    let currentSpeakerConfidence = words[0]?.speaker_confidence || 0;
    
    words.forEach((word, index) => {
        currentText += (currentText ? " " : "") + word.text;
        
        // Update speaker details if needed
        if (word.speaker !== currentSpeaker) {
            currentSpeaker = word.speaker;
            currentSpeakerConfidence = word.speaker_confidence;
        }
        
        // Check if we should break the segment
        const wordCount = currentText.split(" ").length;
        const hasComma = word.text.includes(',');
        const shouldBreak = 
            (hasComma && wordCount >= 4) || 
            /[.?!]/.test(word.text) || 
            index === words.length - 1 || 
            wordCount > maxWordsPerLine;
            
        if (shouldBreak) {
            segments.push({
                id,
                text: currentText.replaceAll("silence", "").trim(),
                start: currentStart,
                end: word.end
            });
            
            // Reset for next segment
            id++;
            currentText = "";
            currentStart = word.end + 0.01; // Slight gap to avoid overlap
        }
    });
    
    return segments;
}

// Function to process JSON and return transformed data
export function processWordsToSentences(data: WordInfo[]): Sentence[] {
    // Use the shared grouping function
    const segments = groupWordsIntoSegments(data);
    
    // Convert SubtitleInfo to Sentence format
    const result: Sentence[] = segments.map(segment => ({
        text: segment.text,
        type: 'sentence' as const,
        start: segment.start,
        end: segment.end
    }));
    
    // Add silence segments if needed (preserving original silence handling)
    const finalResult: Sentence[] = [];
    let lastEnd = 0;
    
    data.forEach((item) => {
        if (item.text === 'silence') {
            const duration = item.end - item.start;
            if (duration >= 0.3) {
                finalResult.push({
                    text: "",
                    type: 'silence',
                    start: item.start,
                    end: item.end
                });
            }
        }
    });
    
    // Merge sentences and silences, sorted by start time
    return [...result, ...finalResult].sort((a, b) => a.start - b.start);
}