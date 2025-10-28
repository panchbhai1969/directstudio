import { MediaConvertClient, CreateJobCommand,  GetJobCommand } from "@aws-sdk/client-mediaconvert";
import { NextResponse } from "next/server";

const REGION = "us-east-1";
const BUCKET_NAME = "direct-studio-public";
const MEDIACONVERT_ROLE_ARN = "arn:aws:iam::418272774944:role/service-role/MediaConvert_Default_Role_2";

const mediaConvert = new MediaConvertClient({
  region: REGION,
  credentials: {
    accessKeyId: process.env.CREDAWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.CREDAWS_SECRET_ACCESS_KEY!,
  },
  endpoint: `https://mediaconvert.${REGION}.amazonaws.com`,
});

export async function POST(req: Request) {
  try {
    const { videoKey } = await req.json();
    if (!videoKey) return NextResponse.json({ error: "Missing videoKey" }, { status: 400 });

    const inputFile = `s3://cutstudio/${videoKey}`;
    const videoName = videoKey.replace("uploads/", "").replace(".mp4", "");
    const outputFile = `s3://direct-studio-public/hls/${videoName}/`;

    const params = {
      Role: MEDIACONVERT_ROLE_ARN,
      Settings: {
        Inputs: [
          {
            FileInput: inputFile,
            VideoSelector: {},
            AudioSelectors: {
              "Audio Selector 1": {
                DefaultSelection: "DEFAULT",
              },
            },
          },
        ],
        OutputGroups: [
          {
            Name: "Apple HLS",
            Outputs: [
              {
                NameModifier: "_hls", // ✅ Required field (Fixes the error)
                ContainerSettings: {
                  Container: "M3U8",
                  M3u8Settings: {},
                },
                VideoDescription: {
                  CodecSettings: {
                    Codec: "H_264",
                    H264Settings: {
                      RateControlMode: "QVBR",
                      CodecLevel: "AUTO",
                      CodecProfile: "HIGH",
                      MaxBitrate: 5000000,
                    },
                  },
                },
                AudioDescriptions: [
                  {
                    CodecSettings: {
                      Codec: "AAC",
                      AacSettings: {
                        Bitrate: 128000,
                        CodingMode: "CODING_MODE_2_0",
                        SampleRate: 48000,
                      },
                    },
                  },
                ],
              },
            ],
            OutputGroupSettings: {
              Type: "HLS_GROUP_SETTINGS", // ✅ Fix: Add required "Type"
              HlsGroupSettings: {
                Destination: outputFile,
                SegmentLength: 6,
                MinSegmentLength: 2,
              },
            },
          },
        ],
      },
    };

    const command = new CreateJobCommand({
      Role: MEDIACONVERT_ROLE_ARN,
      Settings: {
        Inputs: [
          {
            FileInput: inputFile,
            VideoSelector: {},
            AudioSelectors: {
              "Audio Selector 1": {
                DefaultSelection: "DEFAULT",
              },
            },
          },
        ],
        OutputGroups: [
          {
            Name: "Apple HLS",
            Outputs: [
              {
                NameModifier: "_hls", // ✅ Required field (Fixes the error)
                ContainerSettings: {
                  Container: "M3U8",
                  M3u8Settings: {},
                },
                VideoDescription: {
                  CodecSettings: {
                    Codec: "H_264",
                    H264Settings: {
                      RateControlMode: "QVBR",
                      CodecLevel: "AUTO",
                      CodecProfile: "HIGH",
                      MaxBitrate: 5000000,
                    },
                  },
                },
                AudioDescriptions: [
                  {
                    CodecSettings: {
                      Codec: "AAC",
                      AacSettings: {
                        Bitrate: 128000,
                        CodingMode: "CODING_MODE_2_0",
                        SampleRate: 48000,
                      },
                    },
                  },
                ],
              },
            ],
            OutputGroupSettings: {
              Type: "HLS_GROUP_SETTINGS", // ✅ Fix: Add required "Type"
              HlsGroupSettings: {
                Destination: outputFile,
                SegmentLength: 6,
                MinSegmentLength: 2,
              },
            },
          },
        ],
      },
    });
    const response = await mediaConvert.send(command);

    return NextResponse.json({
      message: "MediaConvert job started",
      jobId: response.Job?.Id,
      hlsUrl: `https://${BUCKET_NAME}.s3.amazonaws.com/hls/${videoKey.replace(
        "uploads/",
        ""
      )}.m3u8`,
    });
  } catch (error) {
    console.error("Error starting MediaConvert job:", error);
    return NextResponse.json({ error: "Failed to start MediaConvert job" }, { status: 500 });
  }
}


export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const jobId = searchParams.get('jobId');

    if (!jobId) {
      return NextResponse.json({ error: "Job ID is required" }, { status: 400 });
    }

    // Initialize MediaConvert client
    const mediaConvert = new MediaConvertClient({
      region: process.env.CREDAWS_REGION || "us-east-1",
      endpoint: process.env.MEDIA_CONVERT_ENDPOINT,
      credentials: {
        accessKeyId: process.env.CREDAWS_ACCESS_KEY_ID || "",
        secretAccessKey: process.env.CREDAWS_SECRET_ACCESS_KEY || "",
      },
    });

    // Get job status
    const command = new GetJobCommand({ Id: jobId });
    const response = await mediaConvert.send(command);

    if (!response.Job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    // Calculate progress based on job status
    const status = response.Job.Status;
    let progress = 0;
    
    if (status === "COMPLETE") {
      progress = 100;
    } else if (status === "ERROR" || status === "CANCELED") {
      progress = 0;
    } else if (status === "PROGRESSING" && response.Job.JobPercentComplete) {
      progress = response.Job.JobPercentComplete;
    }

    return NextResponse.json({
      jobId,
      status,
      progress,
      detail: response.Job
    });
  } catch (error) {
    console.error("Error getting MediaConvert job status:", error);
    return NextResponse.json({ error: "Failed to get job status" }, { status: 500 });
  }
}
