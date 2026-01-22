import {
  S3Client,
  HeadBucketCommand,
  ListObjectsV2Command,
} from "@aws-sdk/client-s3";

interface S3Object {
  path: string;
  size: number;
  timestamp: string;
}

let s3Client: S3Client | null = null;

function getS3Client(): S3Client {
  if (s3Client) return s3Client;

  const accessKey = process.env.DO_SPACES_KEY;
  const secretKey = process.env.DO_SPACES_SECRET;
  const endpoint = process.env.DO_SPACES_ENDPOINT;
  const region = process.env.DO_SPACES_REGION;

  if (!accessKey || !secretKey || !endpoint || !region) {
    throw new Error("Missing S3/DigitalOcean Spaces environment variables");
  }

  s3Client = new S3Client({
    credentials: {
      accessKeyId: accessKey,
      secretAccessKey: secretKey,
    },
    endpoint: endpoint,
    region: region,
    forcePathStyle: false,
  });

  return s3Client;
}

export async function testS3Connection(): Promise<boolean> {
  try {
    const bucket = process.env.DO_SPACES_BUCKET;
    if (!bucket) {
      throw new Error("DO_SPACES_BUCKET environment variable is not set");
    }

    const client = getS3Client();
    await client.send(new HeadBucketCommand({ Bucket: bucket }));
    console.log("S3 connection successful");
    return true;
  } catch (error) {
    console.error("S3 connection failed:", error);
    return false;
  }
}

export async function listAllObjects(): Promise<S3Object[]> {
  const bucket = process.env.DO_SPACES_BUCKET;
  if (!bucket) {
    throw new Error("DO_SPACES_BUCKET environment variable is not set");
  }

  const client = getS3Client();
  const objects: S3Object[] = [];
  let continuationToken: string | undefined;

  try {
    do {
      const command = new ListObjectsV2Command({
        Bucket: bucket,
        ContinuationToken: continuationToken,
      });

      const response = await client.send(command);

      if (response.Contents) {
        for (const obj of response.Contents) {
          if (obj.Key && obj.Size !== undefined && obj.LastModified) {
            objects.push({
              path: obj.Key,
              size: obj.Size,
              timestamp: obj.LastModified.toISOString(),
            });
          }
        }
      }

      continuationToken = response.NextContinuationToken;
    } while (continuationToken);

    console.log(`Listed ${objects.length} objects from S3`);
    return objects;
  } catch (error) {
    console.error("Error listing S3 objects:", error);
    throw error;
  }
}

export function getS3Config() {
  return {
    bucket: process.env.DO_SPACES_BUCKET || "not-configured",
  };
}
