import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

const region = process.env.AWS_REGION || "us-east-1";
const bucketName = process.env.AWS_S3_BUCKET || "streaming-bucket-123";

// Configure S3 client
const s3Client = new S3Client({
  region,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
  },
});

/**
 * Uploads a file buffer to AWS S3 bucket and returns the public URL.
 * @param buffer File content as Buffer
 * @param fileName Unique file name/key
 * @param mimeType MIME type of the file (e.g. image/jpeg)
 */
export async function uploadToS3(
  buffer: Buffer,
  fileName: string,
  mimeType: string
): Promise<string> {
  const fileKey = `${Date.now()}-${fileName}`;

  const command = new PutObjectCommand({
    Bucket: bucketName,
    Key: fileKey,
    Body: buffer,
    ContentType: mimeType,
  });

  await s3Client.send(command);

  // Return S3 URL
  return `https://${bucketName}.s3.${region}.amazonaws.com/${fileKey}`;
}
