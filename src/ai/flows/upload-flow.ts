'use server';
/**
 * @fileOverview A server-side flow for handling image uploads to Firebase Storage.
 * This flow receives a base64-encoded image, uploads it, and returns the public URL.
 * It uses the Firebase Storage REST API directly to avoid client-side SDK issues on the server.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { firebaseConfig } from '@/firebase/config';

const UploadPhotoInputSchema = z.object({
  imageDataUrl: z
    .string()
    .describe(
      "A photo as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  userId: z.string().describe('The ID of the user uploading the photo.'),
});
export type UploadPhotoInput = z.infer<typeof UploadPhotoInputSchema>;

const UploadPhotoOutputSchema = z.object({
  downloadUrl: z.string().describe('The public URL of the uploaded image.'),
});
export type UploadPhotoOutput = z.infer<typeof UploadPhotoOutputSchema>;

// This helper function attempts to get an access token from the local metadata server.
// This is standard practice for code running on Google Cloud infrastructure.
// If it fails, it suggests the server environment isn't authenticated,
// which will likely cause the subsequent Storage upload to fail.
async function getAccessToken() {
  try {
    // This special URL is only available on Google Cloud environments.
    const metadataUrl = 'http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token';
    const response = await fetch(metadataUrl, {
      headers: {
        'Metadata-Flavor': 'Google',
      },
    });
    if (!response.ok) {
        throw new Error(`Failed to fetch access token, status: ${response.status}`);
    }
    const tokenData = await response.json();
    return tokenData.access_token;
  } catch (error) {
    console.error("CRITICAL: Could not fetch access token from metadata server. The server environment is likely not authenticated. The following upload will fail unless the bucket has public write access (which is not recommended).", error);
    // Returning null will cause the request to be made without an Authorization header.
    return null;
  }
}

// Define the Genkit flow for uploading a photo.
const uploadPhotoFlow = ai.defineFlow(
  {
    name: 'uploadPhotoFlow',
    inputSchema: UploadPhotoInputSchema,
    outputSchema: UploadPhotoOutputSchema,
  },
  async (input) => {
    const { imageDataUrl, userId } = input;
    
    const match = imageDataUrl.match(/^data:(image\/\w+);base64,(.*)$/);
    if (!match) {
      throw new Error('Invalid image data URL format.');
    }
    const [, mimeType, base64Data] = match;

    const fileName = `${new Date().toISOString()}.jpg`;
    const filePath = `challenges/${userId}/${fileName}`;
    const bucket = firebaseConfig.storageBucket;
    
    // Google Cloud Storage REST API endpoint for object upload.
    const uploadUrl = `https://storage.googleapis.com/upload/storage/v1/b/${bucket}/o?uploadType=media&name=${encodeURIComponent(filePath)}`;

    try {
      const imageBuffer = Buffer.from(base64Data, 'base64');
      
      // Get the access token from the environment's metadata server.
      const accessToken = await getAccessToken();
      
      const headers: HeadersInit = {
        'Content-Type': mimeType,
        'Content-Length': imageBuffer.length.toString(),
      };

      // If an access token is available, add it to the request.
      // This is the standard way to authenticate server-side requests on Google Cloud.
      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      } else {
        // If we're here, getAccessToken already logged a critical warning.
        // The request will proceed without auth and will almost certainly fail.
      }

      const response = await fetch(uploadUrl, {
        method: 'POST',
        headers,
        body: imageBuffer,
      });

      if (!response.ok) {
        const errorBody = await response.text();
        console.error('Firebase Storage upload failed:', response.status, errorBody);
        throw new Error(`Firebase Storage upload failed with status: ${response.status}. Body: ${errorBody}`);
      }

      const metadata = await response.json();
      
      // The public URL is constructed differently for the direct GCS API vs Firebase SDK.
      // Note: This requires storage rules to allow public reads on the objects.
      const downloadUrl = `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(metadata.name)}?alt=media`;

      return {
        downloadUrl,
      };
    } catch (error) {
      console.error('Error in uploadPhotoFlow:', error);
      throw new Error('Failed to upload image to storage.');
    }
  }
);

// Export a wrapper function to be called from the client component.
export async function uploadPhoto(input: UploadPhotoInput): Promise<UploadPhotoOutput> {
  return uploadPhotoFlow(input);
}
