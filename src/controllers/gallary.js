import prisma from "../lib/prisma.js";
import cloudinary from "../config/cloudinary.js";

// Helper to keep code clean
const uploadToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder: "school_gallery" },
      (error, uploadedFile) => {
        if (error) reject(error);
        else resolve(uploadedFile);
      }
    );
    uploadStream.end(fileBuffer);
  });
};

// CREATE GALLERY IMAGE
export const createGalleryImage = async (req, res) => {
  try {
    const { title } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({
        message: "Title is required.",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        message: "Image is required. Send form-data with file field name image.",
      });
    }

    // Upload to Cloudinary using helper
    const result = await uploadToCloudinary(req.file.buffer);

    // Save in database using Prisma
    const newGallery = await prisma.gallery.create({
      data: {
        title: title.trim(),
        image_url: result.secure_url,
        image_key: result.public_id,
      },
    });

    res.status(201).json(newGallery);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// GET ALL GALLERY IMAGES
export const getGallery = async (req, res) => {
  try {
    const gallery = await prisma.gallery.findMany({
      orderBy: { created_at: "desc" },
    });
    res.json(gallery);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// DELETE GALLERY IMAGE
export const deleteGalleryImage = async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Find the image first
    const image = await prisma.gallery.findUnique({
      where: { id: Number(id) },
    });

    if (!image) {
      return res.status(404).json({ message: "Image not found" });
    }

    // 2. Delete from Cloudinary
    await cloudinary.uploader.destroy(image.image_key);

    // 3. Delete from Database
    await prisma.gallery.delete({
      where: { id: Number(id) },
    });

    res.json({ message: "Image deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};