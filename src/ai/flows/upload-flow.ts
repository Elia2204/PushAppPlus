'use server';
/**
 * @fileOverview A server-side flow for handling image uploads to Firebase Storage.
 * This flow receives a base64-encoded image, uploads it, and returns the public URL.
 *
 * - uploadPhoto - The main function to handle the upload process.
 * - UploadPhotoInput - The input type for the uploadPhoto function.
 * - UploadPhotoOutput - The return type for the uploadPhoto function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { getStorage, ref, uploadString, getDownloadURL } from 'firebase/storage';
import { initializeFirebase } from '@/firebase';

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

// Define the Genkit flow for uploading a photo.
const uploadPhotoFlow = ai.defineFlow(
  {
    name: 'uploadPhotoFlow',
    inputSchema: UploadPhotoInputSchema,
    outputSchema: UploadPhotoOutputSchema,
  },
  async (input) => {
    // Initialize Firebase services on the server, inside the flow.
    const { storage } = initializeFirebase();
    const { imageDataUrl, userId } = input;

    // Generate a unique file name.
    const fileName = `${new Date().toISOString()}.jpg`;
    const filePath = `challenges/${userId}/${fileName}`;
    const fileRef = ref(storage, filePath);

    try {
      // Upload the image data URL to Firebase Storage.
      const uploadResult = await uploadString(fileRef, imageDataUrl, 'data_url');
      
      // Get the public download URL for the uploaded file.
      const downloadUrl = await getDownloadURL(uploadResult.ref);

      return {
        downloadUrl,
      };
    } catch (error) {
      console.error('Error uploading to Firebase Storage:', error);
      // In a real app, you might want more sophisticated error handling.
      throw new Error('Failed to upload image to storage.');
    }
  }
);

// Export a wrapper function to be called from the client component.
export async function uploadPhoto(input: UploadPhotoInput): Promise<UploadPhotoOutput> {
  return uploadPhotoFlow(input);
}
