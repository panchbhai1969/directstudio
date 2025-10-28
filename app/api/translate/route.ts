import { NextRequest, NextResponse } from 'next/server';
import { WordInfo, Sentence } from '@/types/videoSegemnts';

import fs from 'fs';
import path from 'path';
const { Translate } = require('@google-cloud/translate').v2;
import textToSpeech from '@google-cloud/text-to-speech';
import { execSync } from 'child_process';
import axios from 'axios';
import OpenAI from 'openai';
import { zodResponseFormat } from "openai/helpers/zod";
import { z } from "zod";
import { createClient } from '@/lib/supabase/server';
import { v4 as uuidv4 } from 'uuid';
const TranslationZ = z.object({
    translation: z.string(),
});

const openai = new OpenAI({
    baseURL: 'https://openrouter.ai/api/v1',
    apiKey: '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',
    // defaultHeaders: {
    //     'HTTP-Referer': '<YOUR_SITE_URL>', // Optional. Site URL for rankings on openrouter.ai.
    //     'X-Title': '<YOUR_SITE_NAME>', // Optional. Site title for rankings on openrouter.ai.
    // },
});

const selectedModel = "openai/gpt-4o"

const pricing = {
    "google/gemma-3-27b-it": {
        "prompt_tokens": 2.5 / 1000000,
        "completion_tokens": 10 / 1000000
    },
    "openai/gpt-4o": {
        "prompt_tokens": 5 / 1000000,
        "completion_tokens": 10 / 1000000
    },
    "openai/gpt-3.5-turbo-0613": {
        "prompt_tokens": 1 / 1000000,
        "completion_tokens": 2 / 1000000
    }
}


// Load Google Cloud credentials
const credentials = JSON.parse(process.env.GOOGLE_CLOUD_CREDENTIALS_JSON || '{}');
const translate = new Translate({ credentials });
const ttsClient = new textToSpeech.TextToSpeechClient({ credentials });





// Function to translate text to Hindi in batch
async function translateFunc(data: Sentence[], language: string): Promise<Sentence[]> {
    const textsToTranslate = data.filter(item => item.type === 'sentence').map(item => item.text);

    try {
        let translations: string[] = [];
        for (let i = 0; i < textsToTranslate.length; i += 100) {
            const batch = textsToTranslate.slice(i, i + 100);
            const [batchTranslations] = await translate.translate(batch, language);
            translations = translations.concat(batchTranslations);
        }
        const translatedTexts = Array.isArray(translations) ? translations : [translations];

        let index = 0;
        data.forEach((item) => {
            if (item.type === 'sentence') {
                item.text_hindi = translatedTexts[index] || item.text; // Fallback to original text if translation fails
                index++;
            }
        });
    } catch (error) {
        console.error('Translation error:', error);
    }

    return data;
}


async function openaiTranslate(data: Sentence[], language: string, userId: string): Promise<Sentence[]> {
    const maxConcurrentRequests = 20;
    const translationPromises: Promise<Sentence>[] = [];
    let totalCredits = 0;
    for (let i = 0; i < data.length; i += maxConcurrentRequests) {
        const batch = data.slice(i, i + maxConcurrentRequests).map(async (item) => {
            if (item.type === 'sentence') {
                if (item.text === "") {
                    item.text_hindi = item.text;
                    return item;
                }
                try {
                    // console.log(language)
                    const response = await openai.chat.completions.create({
                        model: selectedModel,
                        response_format: zodResponseFormat(TranslationZ, "translation"), // Ensures JSON response
                        messages: [
                            {
                                role: 'user',
                                content: `Translate the following text to ${language} (as per standards), use common English words wherever required, don't use words in this language that are not commonly used. Respond only in JSON format. Do not include any additional text. Example: {"translation": "<translated text>"} `,
                            },
                            {
                                role: 'user',
                                content: `translate and provide json: ${item.text.replaceAll(" uh", "")}`, // Structuring input in JSON format
                            }
                        ]
                    });
                    // console.log(response)
                    totalCredits += (response.usage?.prompt_tokens || 0) * (pricing[selectedModel]["prompt_tokens"]) + (response.usage?.completion_tokens || 0) * (pricing[selectedModel]["completion_tokens"]);
                    const jsonResponse = response.choices[0].message.content;
                    // console.log(jsonResponse)
                    if (!jsonResponse) {
                        throw new Error('Empty response from OpenAI');
                    }
                    const parsedResponse = JSON.parse(jsonResponse.replaceAll("```json", "").replaceAll("```", "").trim());
                    item.text_hindi = parsedResponse.translation || item.text; // Fallback to original text if translation fails
                } catch (error) {
                    console.error('OpenAI Translation error:', error);
                    item.text_hindi = item.text; // Fallback to original text if translation fails
                }
            }
            return item;
        });
        // console.log(totalTokens)

        translationPromises.push(...batch);
        await Promise.all(batch); // Wait for the current batch to complete before proceeding
    }
    // updateUserCreditBalance(userId, 'debit', totalCredits, 'Translation', uuidv4());
    return Promise.all(translationPromises);
}


export async function POST(request: NextRequest) {
    try {
        const supabase = await createClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }
        const body = await request.json();
        const { processedData, language } = body
        // const processedData = processJson(wordData);

        // const translatedData = await translateFunc(processedData, 
        //     language
        // );
        console.log(processedData)
        let translatedData = []
        if (language.includes('en')) {
            translatedData = processedData.map((item: any) => {
                item.text_hindi = item.text;
                return item;
            });
        } else {
            translatedData = await openaiTranslate(processedData,
                language, user.id
            );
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