import { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl as awsGetSignedUrl } from '@aws-sdk/s3-request-presigner';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';

const s3 = new S3Client({
  region: process.env.AWS_REGION || 'eu-west-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

const BUCKET = process.env.AWS_S3_BUCKET!;
const SIGNED_URL_EXPIRY = 15 * 60; // 15 minutes in seconds

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg', 'image/png', 'image/webp', 'image/gif',
  'application/pdf', 'application/zip',
]);

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB

export const fileService = {
  async upload(file: Express.Multer.File, prefix: string): Promise<string> {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      const err: any = new Error(`Unsupported file type: ${file.mimetype}`);
      err.statusCode = 415;
      err.code = 'UNSUPPORTED_MEDIA_TYPE';
      throw err;
    }
    if (file.size > MAX_FILE_SIZE) {
      const err: any = new Error('File size exceeds 50 MB limit');
      err.statusCode = 413;
      err.code = 'FILE_TOO_LARGE';
      throw err;
    }

    const ext = path.extname(file.originalname) || '';
    const key = `${prefix}/${uuidv4()}${ext}`;

    await s3.send(new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: file.buffer,
      ContentType: file.mimetype,
      ServerSideEncryption: 'AES256',
    }));

    return key;
  },

  async getSignedUrl(key: string): Promise<string> {
    const command = new GetObjectCommand({ Bucket: BUCKET, Key: key });
    return awsGetSignedUrl(s3, command, { expiresIn: SIGNED_URL_EXPIRY });
  },

  async deleteObject(key: string): Promise<void> {
    await s3.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: key }));
  },
};
