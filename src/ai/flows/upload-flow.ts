'use server';
/**
 * @fileOverview A Genkit flow for uploading photos to Firebase Storage.
 *
 * - uploadPhoto - A function that handles the photo upload process.
 * - UploadPhotoInput - The input type for the uploadPhoto function.
 * - UploadPhotoOutput - The return type for the uploadPhoto function.
 */
import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const UploadPhotoInputSchema = z.object({
  imageDataUrl: z
    .string()
    .describe(
      "A photo as a data URI, including a MIME type and Base64 encoding. Format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  userId: z.string().describe('The ID of the user uploading the photo.'),
});
export type UploadPhotoInput = z.infer<typeof UploadPhotoInputSchema>;

const UploadPhotoOutputSchema = z.object({
  downloadUrl: z.string().describe('The public URL of the uploaded image.'),
});
export type UploadPhotoOutput = z.infer<typeof UploadPhotoOutputSchema>;

export async function uploadPhoto(input: UploadPhotoInput): Promise<UploadPhotoOutput> {
  return uploadPhotoFlow(input);
}

const uploadPhotoFlow = ai.defineFlow(
  {
    name: 'uploadPhotoFlow',
    inputSchema: UploadPhotoInputSchema,
    outputSchema: UploadPhotoOutputSchema,
  },
  async (input) => {
    const { imageDataUrl, userId } = input;
    
    const match = imageDataUrl.match(/^data:(image\/(jpeg|png));base64,(.+)$/);
    if (!match) {
        throw new Error('Invalid image data URL format.');
    }

    const contentType = match[1];
    const base64Data = match[3];
    const imageBuffer = Buffer.from(base64Data, 'base64');
    
    // Using a simple timestamp for the filename to avoid special characters.
    const fileName = `${Date.now()}.jpg`;
    const bucket = 'studio-3702576647-69712.appspot.com';
    const path = `challenges/${userId}/${fileName}`;
    const objectName = encodeURIComponent(path);

    const url = `https://storage.googleapis.com/upload/storage/v1/b/${bucket}/o?uploadType=media&name=${objectName}`;
    
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': contentType,
          // Note: Relying on Application Default Credentials from the environment.
        },
        body: imageBuffer,
      });

      if (!response.ok) {
        const errorBody = await response.text();
        console.error('Firebase Storage upload failed with status:', response.status, 'Body:', errorBody);
        throw new Error(`Storage upload failed with status ${response.status}`);
      }

      const metadata = await response.json();
      
      const downloadUrl = `https://storage.googleapis.com/${bucket}/${path}`;

      return { downloadUrl };

    } catch (error) {
      console.error('An unexpected error occurred during the upload process:', error);
      throw new Error('Failed to upload image to storage.');
    }
  }
);
