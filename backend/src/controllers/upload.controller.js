import { Readable } from 'stream';
import cloudinary from '../config/cloudinary.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

export const uploadImage = asyncHandler(async (req, res) => {
  try {
    if (!req.file) {
      throw new AppError('Image file is required', 400);
    }

    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: 'modern-ecommerce/products',
          resource_type: 'image'
        },
        (error, uploadResult) => {
          if (error) {
            console.error("Cloudinary Error:", error);
            return reject(error);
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

  } catch (err) {
    console.error("UPLOAD ERROR:", err);
    res.status(500).json({
      message: err.message
    });
  }
});