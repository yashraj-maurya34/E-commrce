import { Readable } from 'stream';
import cloudinary, { isCloudinaryConfigured } from '../config/cloudinary.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

export const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError('Image file is required', 400);
  }

  if (!isCloudinaryConfigured()) {
    throw new AppError(
      'Image upload service is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET on the backend server.',
      503
    );
  }

  const result = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'modern-ecommerce/products',
        resource_type: 'image'
      },
      (error, uploadResult) => {
        if (error) {
          return reject(
            new AppError(error.message || 'Cloudinary upload failed', error.http_code || 502)
          );
        }
        resolve(uploadResult);
      }
    );

    Readable.from(req.file.buffer).pipe(stream);
  });

  res.status(201).json({
    image: {
      url: result.secure_url,
      publicId: result.public_id
    }
  });
});