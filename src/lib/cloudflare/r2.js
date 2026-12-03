import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

/**
 * Cloudflare R2 Storage Client (SERVER-ONLY).
 * Uses S3-compatible API against https://<accountId>.r2.cloudflarestorage.com.
 */

export function isR2Configured() {
  return Boolean(
    process.env.CLOUDFLARE_R2_ACCOUNT_ID &&
      process.env.CLOUDFLARE_R2_ACCESS_KEY_ID &&
      process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY &&
      process.env.CLOUDFLARE_R2_BUCKET_NAME
  );
}

let cachedR2Client = null;

export function getR2Client() {
  if (!isR2Configured()) {
    throw new Error(
      "Cloudflare R2 storage is not configured. Check CLOUDFLARE_R2_* environment variables."
    );
  }
  if (cachedR2Client) {
    return cachedR2Client;
  }
  cachedR2Client = new S3Client({
    region: "auto",
    endpoint: `https://${process.env.CLOUDFLARE_R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY_ID,
      secretAccessKey: process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY,
    },
  });
  return cachedR2Client;
}

export function getPublicR2Url(key) {
  const base = (process.env.CLOUDFLARE_R2_PUBLIC_URL || "").replace(/\/+$/, "");
  const cleanKey = String(key || "").replace(/^\/+/, "");
  if (!base) {
    return `/api/storage/signed-url?key=${encodeURIComponent(cleanKey)}`;
  }
  return `${base}/${cleanKey}`;
}

export async function uploadBufferToR2({ buffer, key, contentType, isPublic = true }) {
  const client = getR2Client();
  const bucket = process.env.CLOUDFLARE_R2_BUCKET_NAME;

  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: buffer,
      ContentType: contentType,
      CacheControl: isPublic ? "public, max-age=31536000, immutable" : "private, max-age=0",
    })
  );

  return {
    key,
    url: isPublic ? getPublicR2Url(key) : null,
  };
}

export async function getSignedDownloadUrl(key, expiresInSeconds = 300) {
  const client = getR2Client();
  const bucket = process.env.CLOUDFLARE_R2_BUCKET_NAME;
  const command = new GetObjectCommand({
    Bucket: bucket,
    Key: key,
  });
  return getSignedUrl(client, command, { expiresIn: expiresInSeconds });
}

export async function deleteObjectFromR2(key) {
  if (!key) return;
  const client = getR2Client();
  const bucket = process.env.CLOUDFLARE_R2_BUCKET_NAME;
  await client.send(
    new DeleteObjectCommand({
      Bucket: bucket,
      Key: key,
    })
  );
}
