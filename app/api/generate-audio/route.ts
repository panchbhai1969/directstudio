
import { NextRequest, NextResponse } from 'next/server';
const textToSpeech = require('@google-cloud/text-to-speech');
const { execSync } = require('child_process');
const path = require('path');
const cliProgress = require('cli-progress');
const fs = require('fs');
import { createReadStream } from 'fs';
import { SpeedLog } from '@/types/videoSegemnts';
import { createClient } from '@/lib/supabase/server';

const credentials = JSON.parse(process.env.GOOGLE_CLOUD_CREDENTIALS_JSON || '{}');
const ttsClient = new textToSpeech.TextToSpeechClient({ credentials });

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

// Function to synthesize speech for each sentence sequentially
async function synthesizeSentenceAudio(sentence: { text_hindi: any; end: any; start: any; }, index: number, outputDir: String, language: String, charName: string = "") {
    let voiceName = nameMap[language as keyof typeof nameMap]
    if (charName != "") {
        voiceName = voiceName.replaceAll("Leda", charName)
    }
    const outputFile = path.join(outputDir, `clip_${index}.mp3`);
    let request = {
        input: { text: sentence.text_hindi },
        voice: !natural ? { languageCode: language, ssmlGender: 'MALE' } : { name: voiceName , languageCode: language },
        audioConfig: { audioEncoding: 'MP3' },
    };

    // if (false) {
    //     request = {
    //         input: { text: sentence.text_hindi },
    //         voice: { name: nameMap[language as keyof typeof nameMap], languageCode: language, ssmlGender: 'MALE' },
    //         audioConfig: { audioEncoding: 'MP3' },
    //     };
    // } 

    try {
        if (sentence.text_hindi != "") {
            const [response] = await ttsClient.synthesizeSpeech(request);
            fs.writeFileSync(outputFile, response.audioContent, 'binary');
        } else{
            execSync(`ffmpeg -f lavfi -i anullsrc=r=44100:cl=mono -t ${sentence.end - sentence.start} -q:a 9 -y ${outputFile}`);
        }
        return outputFile;
    } catch (error) {
        console.error(`Error generating speech for sentence ${index}:`, error);
        return null;
    }
}


// Function to generate all sentence audio clips sequentially
async function generateAllSentenceAudio(data: any[], outputDir: string | String, language: String) {
    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }
    let totalCharacters = 0;
    const progressBar = new cliProgress.SingleBar({}, cliProgress.Presets.shades_classic);
    const sentenceEntries = data.filter(item => item.type === 'sentence');
    progressBar.start(sentenceEntries.length, 0);

    const audioFiles = [];
    for (let index = 0; index < sentenceEntries.length; index++) {
        const sentence = sentenceEntries[index];
        
        const file = await synthesizeSentenceAudio(sentence, index, outputDir, language, sentence.characterName);
        if (natural) {
            await new Promise(resolve => setTimeout(resolve, 1000));
        }
        totalCharacters += sentence.text_hindi.length;
        progressBar.increment();
        if (file) {
            audioFiles.push({ file, start: sentence.start, end: sentence.end });
        }
    }
    // updateUserCreditBalance(
    //     userId,
    //     'debit',
    //     !natural ? totalCharacters * 0.000004 : totalCharacters * 0.000030,
    //     'generate_audio',
    //     uuidv4()
    // );
    progressBar.stop();
    return audioFiles;
}


// Function to merge audio clips accurately based on timing and adjust speed
function mergeAudioClips(audioFiles: any[], finalOutput: any, tmpDir: string, translationWithSLowDown: boolean) {
    let ffmpegCommand = 'ffmpeg -y';
    const silenceFiles: string[] = [];
    const adjustedFiles: string[] = [];
    let speedLog: SpeedLog[] = []
    audioFiles.forEach((clip, index) => {
        const duration = clip.end - clip.start;
        let adjustedDuration = 0;
        let adjustedFile = `${tmpDir}/adjusted_${index}.mp3`;
        let speedFactor = 1;

        if (index == 0 && clip.start > 0) {
            const silenceDuration = clip.start;
            const silenceFile = `${tmpDir}/silence_initial_${index}.mp3`;
            execSync(`ffmpeg -f lavfi -i anullsrc=r=44100:cl=mono -t ${silenceDuration} -q:a 9 -y ${silenceFile}`);
            silenceFiles.push(silenceFile);
            ffmpegCommand += ` -i ${silenceFile}`;
            speedLog.push({
                "start": 0,
                "end": silenceDuration,
                "original_duration": silenceDuration,
                "adjusted_duration": silenceDuration,
                "audio_original_duration": silenceDuration,
                "fileBase64": fs.readFileSync(silenceFile).toString('base64')
            })
        }

        if (index > 0) {
            const prevEnd = audioFiles[index - 1].end;
            const currentStart = clip.start;
            const silenceDuration = currentStart - prevEnd;

            if (silenceDuration > 0) {
                const silenceFile = `${tmpDir}/silence_${index}.mp3`;
                execSync(`ffmpeg -f lavfi -i anullsrc=r=44100:cl=mono -t ${silenceDuration} -q:a 9 -y ${silenceFile}`);
                silenceFiles.push(silenceFile);
                ffmpegCommand += ` -i ${silenceFile}`;
                speedLog.push({
                    "start": prevEnd,
                    "end": clip.start,
                    "original_duration": silenceDuration,
                    "adjusted_duration": silenceDuration,
                    "audio_original_duration": silenceDuration,
                    "fileBase64": fs.readFileSync(silenceFile).toString('base64')
                })
            }
        }
        const adjustedDurationString = execSync(`ffmpeg -i  ${clip.file} 2>&1 | grep "Duration" | awk '{print $2}' | tr -d ,`).toString().trim();
        const [adjHours, adjMinutes, adjSeconds] = adjustedDurationString.split(':').map(parseFloat);
        let audio_original_duration = (adjHours * 3600) + (adjMinutes * 60) + adjSeconds;
        // speedFactor =  duration/audio_original_duration;
        if (!translationWithSLowDown) {
            do {
                execSync(`ffmpeg -i ${clip.file} -filter:a "atempo=${speedFactor}" -vn -y ${adjustedFile}`);
                const adjustedDurationString = execSync(`ffmpeg -i ${adjustedFile} 2>&1 | grep "Duration" | awk '{print $2}' | tr -d ,`).toString().trim();
                const [adjHours, adjMinutes, adjSeconds] = adjustedDurationString.split(':').map(parseFloat);
                adjustedDuration = (adjHours * 3600) + (adjMinutes * 60) + adjSeconds;
                speedFactor = adjustedDuration > 0 ? speedFactor + 0.1 : 1;
                console.log({ "adjustedDuration": adjustedDuration, "duration": duration, "speedFactor": speedFactor, "clip_file": clip.file })
            } while (adjustedDuration > duration && speedFactor < 2);
        } else {
            execSync(`ffmpeg -i ${clip.file} -filter:a "atempo=${1}" -vn -y ${adjustedFile}`);
            const adjustedDurationString = execSync(`ffmpeg -i ${adjustedFile} 2>&1 | grep "Duration" | awk '{print $2}' | tr -d ,`).toString().trim();
            const [adjHours, adjMinutes, adjSeconds] = adjustedDurationString.split(':').map(parseFloat);
            adjustedDuration = (adjHours * 3600) + (adjMinutes * 60) + adjSeconds;
            console.log(125)
        }

        adjustedFiles.push(adjustedFile);
        ffmpegCommand += ` -i ${adjustedFile}`;
        speedLog.push({
            "start": clip.start,
            "end": clip.end,
            "original_duration": clip.end - clip.start,
            "adjusted_duration": adjustedDuration,
            "audio_original_duration": audio_original_duration,
            "fileBase64": fs.readFileSync(clip.file).toString('base64')
        })

        // if (adjustedDuration < duration) {
        //     let silenceDuration = parseFloat((duration - adjustedDuration).toFixed(3));
        //     // if (index < clip.length - 1 && audioFiles[index+1].start - audioFiles[index].end  > 0 ) {
        //     //     silenceDuration += audioFiles[index+1].start - audioFiles[index].end;
        //     // }
        //     if (silenceDuration > 0.05) {
        //         const silenceFile = `${tmpDir}/silence_after_${index}.mp3`;
        //         execSync(`ffmpeg -f lavfi -i anullsrc=r=44100:cl=mono -t ${silenceDuration} -q:a 9 -y ${silenceFile}`);
        //         silenceFiles.push(silenceFile);
        //         ffmpegCommand += ` -i ${silenceFile}`;
        //         // speedLog.push({
        //         //     "start": clip.start + adjustedDuration,
        //         //     "end": clip.end,
        //         //     "original_duration": silenceDuration,
        //         //     "adjusted_duration": silenceDuration,
        //         //     "audio_original_duration": silenceDuration
        //         // })
        //     }
        // }

    });

    const filterComplex = adjustedFiles.map((_, i) => `[${i}]`).join('') + silenceFiles.map((_, i) => `[${i + adjustedFiles.length}]`).join('') + `concat=n=${adjustedFiles.length + silenceFiles.length}:v=0:a=1[out]`;
    ffmpegCommand += ` -filter_complex "${filterComplex}" -map "[out]" ${finalOutput}`;
    console.log(ffmpegCommand)
    try {
        // execSync(ffmpegCommand, { stdio: 'inherit' });
        // console.log('Final merged audio saved as', finalOutput);
    } catch (error) {
        console.error('Error merging audio clips:', error);
    }

    // Clean up temporary files
    // silenceFiles.forEach(file => fs.unlinkSync(file));
    // adjustedFiles.forEach(file => fs.unlinkSync(file));

    // const audioBuffer = fs.readFileSync(finalOutput);
    return [[], speedLog];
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
        const tmpDir = `temp_${require('crypto').randomUUID()}`;
        const outputDir = `${tmpDir}/audio_clips`;
        const finalAudioFile = `${tmpDir}/final_output.mp3`;
        const audioFiles = await generateAllSentenceAudio(translatedData, outputDir, language);
        console.log(audioFiles)
        if (audioFiles.length > 0) {
            const [audioBuffer, speedLog] = mergeAudioClips(audioFiles, finalAudioFile, tmpDir, translationWithSLowDown);
            // const audioBase64 = audioBuffer.toString('base64');
            return NextResponse.json({
                // audio: audioBase64,
                speedLog: speedLog,
                fileName: finalAudioFile,
            });
        } else {
            console.error('No audio clips were generated.');
        }

        return NextResponse.json({ translatedData });
    } catch (error) {
        console.error('Error :', error);
        return NextResponse.json(
            { error: 'Failed ' },
            { status: 500 }
        );
    }
}