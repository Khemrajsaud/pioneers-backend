import prisma from "../lib/prisma.js";
import cloudinary from "../config/cloudinary.js";
import multer from "multer";

const storage = multer.memoryStorage();
export const upload = multer({ storage });

// Helper function to handle Cloudinary uploads (to avoid repeating code)
const uploadToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder: "school-news" },
      (error, uploadedFile) => {
        if (error) reject(error);
        else resolve(uploadedFile);
      }
    );
    uploadStream.end(fileBuffer);
  });
};

// CREATE NEWS
export const createNews = async (req, res) => {
  try {
    const { title, description, category, published_by, published_date } = req.body;
    const file = req.file;

    let image_url = null;
    let image_key = null;

    if (file) {
      const result = await uploadToCloudinary(file.buffer);
      image_url = result.secure_url;
      image_key = result.public_id;
    }

    const newNews = await prisma.news.create({
      data: {
        title,
        description,
        category,
        published_by,
        published_date: published_date ? new Date(published_date) : new Date(),
        image_url,
        image_key,
        view_count: 0,
      },
    });

    res.status(201).json(newNews);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error creating news" });
  }
};

// GET ALL NEWS
export const getAllNews = async (req, res) => {
  try {
    const news = await prisma.news.findMany({
      orderBy: { published_date: "desc" },
    });
    res.json(news);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching news" });
  }
};

// GET NEWS BY ID
export const getNewsById = async (req, res) => {
  try {
    const { id } = req.params;
    const newsItem = await prisma.news.findUnique({
      where: { id: Number(id) },
    });

    if (!newsItem) return res.status(404).json({ message: "News not found" });
    res.json(newsItem);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching news" });
  }
};

// UPDATE NEWS
export const updateNews = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, category, published_by, published_date } = req.body;
    const file = req.file;

    // 1. Find existing news to get old image_key
    const existingNews = await prisma.news.findUnique({
      where: { id: Number(id) },
    });

    if (!existingNews) return res.status(404).json({ message: "News not found" });

    let image_url = existingNews.image_url;
    let image_key = existingNews.image_key;

    // 2. If a new file is uploaded, replace the old image on Cloudinary
    if (file) {
      if (image_key) {
        await cloudinary.uploader.destroy(image_key);
      }
      const result = await uploadToCloudinary(file.buffer);
      image_url = result.secure_url;
      image_key = result.public_id;
    }

    // 3. Update database using Prisma
    const updatedNews = await prisma.news.update({
      where: { id: Number(id) },
      data: {
        title,
        description,
        category,
        published_by,
        published_date: published_date ? new Date(published_date) : undefined,
        image_url,
        image_key,
      },
    });

    res.json(updatedNews);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error updating news" });
  }
};

// DELETE NEWS
export const deleteNews = async (req, res) => {
  try {
    const { id } = req.params;

    const newsItem = await prisma.news.findUnique({
      where: { id: Number(id) },
    });

    if (!newsItem) return res.status(404).json({ message: "News not found" });

    // Remove image from Cloudinary
    if (newsItem.image_key) {
      await cloudinary.uploader.destroy(newsItem.image_key);
    }

    // Remove from database
    await prisma.news.delete({
      where: { id: Number(id) },
    });

    res.json({ message: "Deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error deleting news" });
  }
};

// INCREMENT VIEW COUNT
export const incrementViewCount = async (req, res) => {
  try {
    const { id } = req.params;

    const updated = await prisma.news.update({
      where: { id: Number(id) },
      data: {
        view_count: {
          increment: 1,
        },
      },
    });

    res.json(updated);
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ message: "News not found" });
    }
    console.error(error);
    res.status(500).json({ message: "Error updating view count" });
  }
};