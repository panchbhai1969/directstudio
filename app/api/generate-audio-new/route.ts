
import { NextRequest, NextResponse } from 'next/server';
const textToSpeech = require('@google-cloud/text-to-speech');
import { SpeedLog } from '@/types/videoSegemnts';
import { createClient } from '@/lib/supabase/server';
import { redis } from '@/lib/redis';
import crypto from 'crypto';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
const mp3Duration = require('mp3-duration');

const credentials = JSON.parse(process.env.GOOGLE_CLOUD_CREDENTIALS_JSON || '{}');
const ttsClient = new textToSpeech.TextToSpeechClient({ credentials });

const s3Client = new S3Client({
    region: process.env.CREDAWS_REGION || 'us-east-1',
    credentials: {
      accessKeyId: process.env.CREDAWS_ACCESS_KEY_ID || '',
      secretAccessKey: process.env.CREDAWS_SECRET_ACCESS_KEY || '',
    },
});

const nameMap = {
    "de-DE": "de-DE-Chirp3-HD-Leda",
    "en-AU": "en-AU-Chirp3-HD-Leda",
    "en-GB": "en-GB-Chirp3-HD-Leda",
    "en-IN": "en-IN-Chirp3-HD-Leda",
    "en-US": "en-US-Chirp3-HD-Leda",
    "es-US": "es-US-Chirp3-HD-Leda",
    "fr-FR": "fr-FR-Chirp3-HD-Leda",
    "hi-IN": "hi-IN-Chirp3-HD-Leda",
    "pt-BR": "pt-BR-Chirp3-HD-Leda",
    "ar-XA": "ar-XA-Chirp3-HD-Leda",
    "es-ES": "es-ES-Chirp3-HD-Leda",
    "fr-CA": "fr-CA-Chirp3-HD-Leda",
    "id-ID": "id-ID-Chirp3-HD-Leda",
    "it-IT": "it-IT-Chirp3-HD-Leda",
    "ja-JP": "ja-JP-Chirp3-HD-Leda",
    "tr-TR": "tr-TR-Chirp3-HD-Leda",
    "vi-VN": "vi-VN-Chirp3-HD-Leda",
    "bn-IN": "bn-IN-Chirp3-HD-Leda",
    "gu-IN": "gu-IN-Chirp3-HD-Leda",
    "kn-IN": "kn-IN-Chirp3-HD-Leda",
    "ml-IN": "ml-IN-Chirp3-HD-Leda",
    "mr-IN": "mr-IN-Chirp3-HD-Leda",
    "ta-IN": "ta-IN-Chirp3-HD-Leda",
    "te-IN": "te-IN-Chirp3-HD-Leda",
    "ur-IN": "ur-IN-Chirp3-HD-Leda",
    "nl-BE": "nl-BE-Chirp3-HD-Leda",
    "nl-NL": "nl-NL-Chirp3-HD-Leda",
    "sw-KE": "sw-KE-Chirp3-HD-Leda",
    "uk-UA": "uk-UA-Chirp3-HD-Leda",
    "ko-KR": "ko-KR-Chirp3-HD-Leda",
    "cmn-CN": "cmn-CN-Chirp3-HD-Leda",
    "pl-PL": "pl-PL-Chirp3-HD-Leda",
    "ru-RU": "ru-RU-Chirp3-HD-Leda",
    "th-TH": "th-TH-Chirp3-HD-Leda"
};

const natural = true

function generateTextHash(text: string): string {
  return crypto.createHash('sha256').update(text).digest('hex').substring(0, 16);
}

function buildCacheKey(
  language: string, 
  speaker: string, 
  provider: string = 'google', 
  textHash: string
): string {
  return `audio-${language}-${speaker}-${provider}-${textHash}`;
}

async function uploadAudioToS3(
  audioBase64: string,
  userId: string,
  language: string,
  speaker: string,
  textHash: string
): Promise<string> {
  const timestamp = new Date().getTime();
  const audioKey = `users/${userId}/audio-cache/${language}/${speaker}/${textHash}_${timestamp}.mp3`;
  
  const audioBuffer = Buffer.from(audioBase64, 'base64');
  
  const uploadCommand = new PutObjectCommand({
    Bucket: process.env.CREDAWS_BUCKET_NAME!,
    Key: audioKey,
    Body: audioBuffer,
    ContentType: 'audio/mp3',
  });
  
  await s3Client.send(uploadCommand);
  
  const publicUrl = `https://${process.env.CREDAWS_BUCKET_NAME}.s3.${process.env.CREDAWS_REGION}.amazonaws.com/${audioKey}`;
  return publicUrl;
}

async function cacheAudioAsync(
  audioBase64: string,
  userId: string,
  language: string,
  speaker: string,
  text: string
): Promise<void> {
  try {
    const textHash = generateTextHash(text);
    const cacheKey = buildCacheKey(language, speaker, 'google', textHash);
    
    const audioUrl = await uploadAudioToS3(
      audioBase64,
      userId,
      language,
      speaker,
      textHash
    );
    
    await redis.set(cacheKey, audioUrl, { ex: 7 * 24 * 60 * 60 });
    console.log(`Audio cached: ${cacheKey} -> ${audioUrl}`);
  } catch (error) {
    console.error('Error caching audio:', error);
  }
}

// Function to generate WAV header
function generateWavHeader(dataLength: number, sampleRate: number = 44100, numChannels: number = 1, bitsPerSample: number = 16): Buffer {
    const header = Buffer.alloc(44);
    
    // "RIFF" chunk descriptor
    header.write('RIFF', 0);
    header.writeUInt32LE(36 + dataLength, 4); // file size - 8
    header.write('WAVE', 8);
    
    // "fmt " sub-chunk
    header.write('fmt ', 12);
    header.writeUInt32LE(16, 16); // Subchunk1Size (16 for PCM)
    header.writeUInt16LE(1, 20); // AudioFormat (1 for PCM)
    header.writeUInt16LE(numChannels, 22); // NumChannels
    header.writeUInt32LE(sampleRate, 24); // SampleRate
    header.writeUInt32LE(sampleRate * numChannels * bitsPerSample / 8, 28); // ByteRate
    header.writeUInt16LE(numChannels * bitsPerSample / 8, 32); // BlockAlign
    header.writeUInt16LE(bitsPerSample, 34); // BitsPerSample
    
    // "data" sub-chunk
    header.write('data', 36);
    header.writeUInt32LE(dataLength, 40); // Subchunk2Size
    
    return header;
}

// Function to create silence WAV audio of specific duration
function createSilenceAudio(duration: number): string {
    const sampleRate = 44100;
    const numChannels = 1;
    const bitsPerSample = 16;
    
    // Calculate the number of samples
    const numSamples = Math.floor(sampleRate * duration);
    const dataLength = numSamples * numChannels * (bitsPerSample / 8);
    
    // Generate WAV header
    const header = generateWavHeader(dataLength, sampleRate, numChannels, bitsPerSample);
    
    // Create silence data (all zeros)
    const silenceData = Buffer.alloc(dataLength);
    
    // Combine header and silence data
    const wavBuffer = Buffer.concat([header, silenceData]);
    
    // Convert to base64
    return wavBuffer.toString('base64');
}

// Function to get or create silence audio URL
async function getSilenceUrl(duration: number): Promise<string> {
    // Round to 2 decimal places
    const roundedDuration = parseFloat(duration.toFixed(2));
    const cacheKey = `audio_silence_${roundedDuration.toFixed(2)}`;
    
    try {
        // Check Redis cache first
        const cachedUrl = await redis.get<string>(cacheKey);
        if (cachedUrl) {
            console.log(`Silence cache hit: ${cacheKey}`);
            return cachedUrl;
        }
    } catch (error) {
        console.error('Silence cache check error:', error);
    }
    
    // Generate silence audio
    const silenceBase64 = createSilenceAudio(roundedDuration);
    const audioBuffer = Buffer.from(silenceBase64, 'base64');
    
    // Upload to shared S3 location
    const audioKey = `shared/silence/silence_${roundedDuration.toFixed(2)}.mp3`;
    
    const uploadCommand = new PutObjectCommand({
        Bucket: process.env.CREDAWS_BUCKET_NAME!,
        Key: audioKey,
        Body: audioBuffer,
        ContentType: 'audio/mp3',
    });
    
    await s3Client.send(uploadCommand);
    
    const url = `https://${process.env.CREDAWS_BUCKET_NAME}.s3.${process.env.CREDAWS_REGION}.amazonaws.com/${audioKey}`;
    
    // Cache for 30 days (silence doesn't change)
    try {
        await redis.set(cacheKey, url, { ex: 30 * 24 * 60 * 60 });
        console.log(`Silence cached: ${cacheKey} -> ${url}`);
    } catch (error) {
        console.error('Error caching silence URL:', error);
    }
    
    return url;
}

// Function to synthesize speech for each sentence and return URL
async function synthesizeSentenceAudio(sentence: { text_hindi: any; end: any; start: any; }, index: number, language: String, charName: string = "", userId: string | null = null): Promise<{ url: string; isNew?: boolean } | null> {
    let voiceName = nameMap[language as keyof typeof nameMap]
    if (charName != "") {
        voiceName = voiceName.replaceAll("Leda", charName)
    }
    
    // Handle silence case
    if (sentence.text_hindi == "") {
        const url = await getSilenceUrl(sentence.end - sentence.start);
        return { url, isNew: false };
    }
    
    // Check cache first if we have text and userId
    if (userId) {
        const textHash = generateTextHash(sentence.text_hindi);
        const cacheKey = buildCacheKey(language as string, charName || 'Leda', 'google', textHash);
        
        try {
            const cachedUrl = await redis.get<string>(cacheKey);
            if (cachedUrl) {
                console.log(`Cache hit for audio: ${cacheKey}`);
                return { url: cachedUrl, isNew: false };
            }
        } catch (error) {
            console.error('Cache check error:', error);
        }
    }
    
    let request = {
        input: { text: sentence.text_hindi },
        voice: !natural ? { languageCode: language, ssmlGender: 'MALE' } : { name: voiceName , languageCode: language },
        audioConfig: { audioEncoding: 'MP3' },
    };

    try {
        const [response] = await ttsClient.synthesizeSpeech(request);
        const base64Audio = Buffer.from(response.audioContent).toString('base64');
        
        // Upload to S3 and get URL
        let audioUrl: string;
        if (userId) {
            const textHash = generateTextHash(sentence.text_hindi);
            audioUrl = await uploadAudioToS3(
                base64Audio,
                userId,
                language as string,
                charName || 'Leda',
                textHash
            );
            
            // Cache the URL
            const cacheKey = buildCacheKey(language as string, charName || 'Leda', 'google', textHash);
            await redis.set(cacheKey, audioUrl, { ex: 7 * 24 * 60 * 60 });
            console.log(`Audio cached: ${cacheKey}`);
        } else {
            // For anonymous users, create a temporary upload
            const timestamp = new Date().getTime();
            const audioKey = `temp/audio_${timestamp}_${index}.mp3`;
            const audioBuffer = Buffer.from(base64Audio, 'base64');
            
            const uploadCommand = new PutObjectCommand({
                Bucket: process.env.CREDAWS_BUCKET_NAME!,
                Key: audioKey,
                Body: audioBuffer,
                ContentType: 'audio/mp3',
            });
            
            await s3Client.send(uploadCommand);
            audioUrl = `https://${process.env.CREDAWS_BUCKET_NAME}.s3.${process.env.CREDAWS_REGION}.amazonaws.com/${audioKey}`;
        }
        
        return { url: audioUrl, isNew: true };
    } catch (error) {
        console.error(`Error generating speech for sentence ${index}:`, error);
        return null;
    }
}


// Function to generate all sentence audio clips in parallel
async function generateAllSentenceAudio(data: any[], language: String, userId: string | null = null) {
    let totalCharacters = 0;
    const sentenceEntries = data.filter(item => item.type === 'sentence');

    // Process all sentences in parallel with controlled concurrency for new TTS calls
    const audioPromises = sentenceEntries.map(async (sentence, index) => {
        totalCharacters += sentence.text_hindi.length;
        
        const result = await synthesizeSentenceAudio(
            sentence, 
            index, 
            language, 
            sentence.characterName, 
            userId
        );
        
        // Add delay only for new TTS API calls to respect rate limits
        if (result?.isNew && natural) {
            await new Promise(resolve => setTimeout(resolve, 1000));
        }
        
        if (result) {
            return { 
                audioUrl: result.url, 
                start: sentence.start, 
                end: sentence.end 
            };
        }
        return null;
    });

    const results = await Promise.all(audioPromises);
    const audioFiles = results.filter(file => file !== null);
    
    // updateUserCreditBalance(
    //     userId,
    //     'debit',
    //     !natural ? totalCharacters * 0.000004 : totalCharacters * 0.000030,
    //     'generate_audio',
    //     uuidv4()
    // );
    return audioFiles;
}


// Function to process audio clips and generate speed log with URLs
async function processAudioClips(audioFiles: any[], translationWithSLowDown: boolean) {
    let speedLog: SpeedLog[] = []
    
    // Process all audio durations in parallel
    const audioWithDurations = await Promise.all(
        audioFiles.map(async (clip) => {
            let audio_original_duration = clip.end - clip.start; // Default
            
            try {
                // Fetch audio from URL to get duration
                const response = await fetch(clip.audioUrl);
                if (response.ok) {
                    const arrayBuffer = await response.arrayBuffer();
                    const audioBuffer = Buffer.from(arrayBuffer);
                    audio_original_duration = await mp3Duration(audioBuffer);
                }
            } catch (err) {
                console.error('Error getting audio duration:', err);
            }
            
            return { ...clip, audio_original_duration };
        })
    );
    
    for (let index = 0; index < audioWithDurations.length; index++) {
        const clip = audioWithDurations[index];
        const duration = clip.end - clip.start;
        
        // Add initial silence if needed
        if (index == 0 && clip.start > 0) {
            const silenceDuration = clip.start;
            const silenceUrl = await getSilenceUrl(silenceDuration);
            speedLog.push({
                "start": 0,
                "end": silenceDuration,
                "original_duration": silenceDuration,
                "adjusted_duration": silenceDuration,
                "audio_original_duration": silenceDuration,
                "fileBase64": silenceUrl // Using URL instead of base64
            })
        }

        // Add silence between clips if needed
        if (index > 0) {
            const prevEnd = audioWithDurations[index - 1].end;
            const currentStart = clip.start;
            const silenceDuration = currentStart - prevEnd;

            if (silenceDuration > 0) {
                const silenceUrl = await getSilenceUrl(silenceDuration);
                speedLog.push({
                    "start": prevEnd,
                    "end": clip.start,
                    "original_duration": silenceDuration,
                    "adjusted_duration": silenceDuration,
                    "audio_original_duration": silenceDuration,
                    "fileBase64": silenceUrl // Using URL instead of base64
                })
            }
        }
        
        // For now, we don't adjust speed server-side
        // Client will handle playback speed adjustments
        const adjustedDuration = clip.audio_original_duration;

        speedLog.push({
            "start": clip.start,
            "end": clip.end,
            "original_duration": clip.end - clip.start,
            "adjusted_duration": adjustedDuration,
            "audio_original_duration": clip.audio_original_duration,
            "fileBase64": clip.audioUrl // Using URL instead of base64
        })
    }

    return speedLog;
}


export async function POST(request: NextRequest) {
    try {
        const supabase = await createClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        // if (authError || !user) {
        //     return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        // }

        const body = await request.json();
        const { translatedData, language, translationWithSLowDown } = body
        const userId = user?.id || null;
        const audioFiles = await generateAllSentenceAudio(translatedData, language, userId);
        // console.log(audioFiles)
        
        // If no audio clips were generated, return empty speedLog
        if (audioFiles.length === 0) {
            console.error('No audio clips were generated.');
            const tmpDir = `temp_${require('crypto').randomUUID()}`;
            const finalAudioFile = `${tmpDir}/final_output.mp3`;
            return NextResponse.json({
                speedLog: [],
                fileName: finalAudioFile
            });
        }
        
        const speedLog = await processAudioClips(audioFiles, translationWithSLowDown);
        
        // Match original API response format
        const tmpDir = `temp_${require('crypto').randomUUID()}`;
        const finalAudioFile = `${tmpDir}/final_output.mp3`;
        
        return NextResponse.json({
            speedLog: speedLog,
            fileName: finalAudioFile  // Include fileName to match original API
        });
    } catch (error) {
        console.error('Error :', error);
        return NextResponse.json(
            { error: 'Failed ' },
            { status: 500 }
        );
    }
}