import prisma from "../lib/prisma.js"; 

// Get all notices
export const getNotices = async (req, res) => {
  try {
    const notices = await prisma.notice.findMany({
      orderBy: { created_at: "desc" },
    });
    res.json(notices);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Get single notice by ID
export const getNotice = async (req, res) => {
  try {
    const { id } = req.params;
    const notice = await prisma.notice.findUnique({
      where: { id: Number(id) },
    });

    if (!notice) return res.status(404).json({ message: "Notice not found" });
    
    res.json(notice);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Create a new notice
export const createNotice = async (req, res) => {
  try {
    const { title, description, document_url, author, notice_date } = req.body;

    const newNotice = await prisma.notice.create({
      data: {
        title,
        description,
        document_url,
        author: author || "Admin",
        notice_date: notice_date ? new Date(notice_date) : new Date(),
      },
    });

    res.status(201).json(newNotice);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Update a notice
export const updateNotice = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, document_url, author, notice_date } = req.body;

    const updatedNotice = await prisma.notice.update({
      where: { id: Number(id) },
      data: {
        title,
        description,
        document_url,
        author,
        notice_date: notice_date ? new Date(notice_date) : undefined,
      },
    });

    res.json(updatedNotice);
  } catch (err) {
    // Prisma throws an error if the record to update is not found
    if (err.code === 'P2025') {
      return res.status(404).json({ message: "Notice not found" });
    }
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Delete a notice
export const deleteNotice = async (req, res) => {
  try {
    const { id } = req.params;
    
    await prisma.notice.delete({
      where: { id: Number(id) },
    });

    res.json({ message: "Notice deleted successfully" });
  } catch (err) {
    // Prisma throws error if record to delete is not found
    if (err.code === 'P2025') {
      return res.status(404).json({ message: "Notice not found" });
    }
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};