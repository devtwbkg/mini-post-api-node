const router = require('express').Router();
const { pick } = require('lodash');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { DEFAULT_PER_PAGE_COUNT } = require('../config/constants');
const { Images } = require('../models');
const { getPagingData, getPagination } = require('../helpers/pagination');

// สร้างโฟลเดอร์ uploads หากไม่มี
const uploadsDir = path.join(__dirname, '../uploads');
const imagesDir = path.join(uploadsDir, 'images');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
if (!fs.existsSync(imagesDir)) {
  fs.mkdirSync(imagesDir, { recursive: true });
}

// กำหนดการเก็บไฟล์
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, imagesDir); // เก็บในโฟลเดอร์ uploads/images
  },
  filename: function (req, file, cb) {
    // สร้างชื่อไฟล์ใหม่ที่ไม่ซ้ำ
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext);
    cb(null, `${name}-${uniqueSuffix}${ext}`);
  }
});

// Filter ประเภทไฟล์
const fileFilter = (req, file, cb) => {
  // อนุญาตเฉพาะไฟล์รูปภาพ
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('ไฟล์ต้องเป็นรูปภาพเท่านั้น'), false);
  }
};

// สร้าง multer instance
const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // จำกัด 5MB
  }
});

// Helper function สำหรับสร้าง URL ของไฟล์
const getFileUrl = (filename) => {
  return `${process.env.BASE_URL || 'http://localhost:3001'}/uploads/images/${filename}`;
};

/**
 * @typedef {object} ImagesPaginated
 * @property {integer} totalCount
 * @property {integer} pageIndex
 * @property {array<Images>} data
 */

/**
 * GET /api/images
 * @summary Get Images list
 * @tags Images
 * @param {integer} page.query - eg: 1
 * @param {integer} limit.query - eg: 20
 * @param {string} ownerId.query - Filter by owner ID
 * @param {string} entityType.query - Filter by entity type
 * @return {ImagesPaginated} 200 - Images paginated list
 */
router.get('/', async (req, res, next) => {
  try {
    const sort = req.query.sort ?? ['id,asc'];
    const q = req.query.q ?? '';
    
    // Refine pagination
    const pageIndex = isNaN(Number(req.query.page)) ? 0 : Number(req.query.page) - 1;
    const perPageCount = isNaN(Number(req.query.limit)) ? DEFAULT_PER_PAGE_COUNT : Number(req.query.limit);

    const { limit, offset } = getPagination(pageIndex, perPageCount);
    
    // Build where conditions
    const whereConditions = {};
    
    if (req.query.ownerId) {
      whereConditions.ownerId = req.query.ownerId;
    }
    
    if (req.query.entityType) {
      whereConditions.entityType = req.query.entityType;
    }

    if (q) {
      whereConditions.name = {
        [require('sequelize').Op.iLike]: `%${q}%`
      };
    }

    const { count, rows } = await Images.findAndCountAll({
      where: whereConditions,
      offset,
      limit,
      order: [['createdAt', 'DESC']], // เรียงตามวันที่สร้างล่าสุด
    });

    // เพิ่ม full URL ให้กับแต่ละรูปภาพ
    const imagesWithUrls = rows.map(image => {
      const imageData = image.toJSON();
      if (imageData.filename) {
        imageData.url = getFileUrl(imageData.filename);
      }
      return imageData;
    });

    const response = getPagingData(imagesWithUrls, count, pageIndex, limit);
    
    res.json({
      data: response.data,
      total: response.totalItems,
      page: pageIndex + 1,
      limit: limit,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @typedef {object} ImagesCreationData
 * @property {string} name
 * @property {string} ownerId
 * @property {string} entityType
 * @property {string} file - Binary file data
 */

/**
 * POST /api/images
 * @summary Create new Images with file upload
 * @tags Images
 * @param {ImagesCreationData} request.body.required - Images data
 * @return {Images} 200 - Created Images
 */
router.post('/', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'ไม่มีไฟล์ที่อัพโหลด' });
    }

    // สร้าง record ในฐานข้อมูล
    const imageData = {
      name: req.body.name || req.file.originalname,
      filename: req.file.filename,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
      path: req.file.path,
      ownerId: req.body.ownerId || 0, // ใช้ 0 เป็น temporary
      entityType: req.body.entityType || 'temp',
    };

    const createdImage = await Images.create(imageData);
    
    // เพิ่ม URL ให้กับ response
    const response = createdImage.toJSON();
    response.url = getFileUrl(createdImage.filename);

    res.json({
      data: response
    });
  } catch (error) {
    // ลบไฟล์หากเกิดข้อผิดพลาดในการบันทึกฐานข้อมูล
    if (req.file && req.file.path) {
      fs.unlink(req.file.path, (err) => {
        if (err) console.error('Error deleting file:', err);
      });
    }
    next(error);
  }
});

/**
 * POST /api/images/multiple
 * @summary Upload multiple images
 * @tags Images
 * @param {array} files - Array of image files
 * @return {array<Images>} 200 - Created Images array
 */
router.post('/multiple', upload.array('files', 10), async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'ไม่มีไฟล์ที่อัพโหลด' });
    }

    const uploadedImages = [];

    for (const file of req.files) {
      try {
        const imageData = {
          name: req.body.name || file.originalname,
          filename: file.filename,
          originalName: file.originalname,
          mimeType: file.mimetype,
          size: file.size,
          path: file.path,
          ownerId: req.body.ownerId || 0,
          entityType: req.body.entityType || 'temp',
        };

        const createdImage = await Images.create(imageData);
        const response = createdImage.toJSON();
        response.url = getFileUrl(createdImage.filename);
        
        uploadedImages.push(response);
      } catch (error) {
        // ลบไฟล์หากเกิดข้อผิดพลาด
        fs.unlink(file.path, (err) => {
          if (err) console.error('Error deleting file:', err);
        });
        throw error;
      }
    }

    res.json({
      data: uploadedImages
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/images/{id}
 * @summary Get single Images
 * @tags Images
 * @param {integer} id.path.required
 * @return {Images} 200 - Images
 */
router.get('/:id', async (req, res, next) => {
  try {
    const image = await Images.findByPk(req.params.id);
    
    if (!image) {
      return res.status(404).json({ error: 'ไม่พบรูปภาพ' });
    }

    const imageData = image.toJSON();
    if (imageData.filename) {
      imageData.url = getFileUrl(imageData.filename);
    }

    res.json({
      data: imageData
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PATCH /api/images/{id}
 * @summary Update single Images
 * @tags Images
 * @param {integer} id.path.required
 * @param {ImagesCreationData} request.body.required
 * @return {Images} 200 - Updated Images
 */
router.patch('/:id', async (req, res, next) => {
  try {
    const [count, [updatedImage]] = await Images.update(
      pick(req.body, [
        'name',
        'ownerId',
        'entityType',
      ]),
      {
        where: { id: req.params.id },
        returning: true,
      }
    );

    if (count === 0) {
      return res.status(404).json({ error: 'ไม่พบรูปภาพ' });
    }

    const imageData = updatedImage.toJSON();
    if (imageData.filename) {
      imageData.url = getFileUrl(imageData.filename);
    }

    res.json({
      data: imageData
    });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/images/{id}
 * @summary Delete single Images
 * @tags Images
 * @param {integer} id.path.required
 * @return {object} 200 - Delete result
 */
router.delete('/:id', async (req, res, next) => {
  try {
    // ค้นหารูปภาพก่อนลบเพื่อได้ข้อมูลไฟล์
    const image = await Images.findByPk(req.params.id);
    
    if (!image) {
      return res.status(404).json({ error: 'ไม่พบรูปภาพ' });
    }

    // ลบไฟล์จากระบบไฟล์
    if (image.path && fs.existsSync(image.path)) {
      try {
        fs.unlinkSync(image.path);
      } catch (fileError) {
        console.error('Error deleting physical file:', fileError);
        // ไม่ให้ error ในการลบไฟล์หยุดการลบ record
      }
    }

    // ลบ record จากฐานข้อมูล
    const count = await Images.destroy({
      where: { id: req.params.id },
    });

    res.json({
      data: {
        id: req.params.id,
        deleted: count > 0,
        message: count > 0 ? 'ลบรูปภาพสำเร็จ' : 'ไม่พบรูปภาพที่จะลบ'
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/images/bulk
 * @summary Delete multiple images
 * @tags Images
 * @param {object} request.body.required - { ids: [1, 2, 3] }
 * @return {object} 200 - Delete result
 */
router.delete('/bulk', async (req, res, next) => {
  try {
    const { ids } = req.body;
    
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ error: 'กรุณาระบุ IDs ที่ต้องการลบ' });
    }

    // ค้นหารูปภาพทั้งหมดก่อนลบ
    const images = await Images.findAll({
      where: {
        id: ids
      }
    });

    // ลบไฟล์จากระบบไฟล์
    for (const image of images) {
      if (image.path && fs.existsSync(image.path)) {
        try {
          fs.unlinkSync(image.path);
        } catch (fileError) {
          console.error(`Error deleting file ${image.path}:`, fileError);
        }
      }
    }

    // ลบ records จากฐานข้อมูล
    const deletedCount = await Images.destroy({
      where: {
        id: ids
      }
    });

    res.json({
      data: {
        requestedIds: ids,
        deletedCount: deletedCount,
        message: `ลบรูปภาพสำเร็จ ${deletedCount} รูป`
      }
    });
  } catch (error) {
    next(error);
  }
});

// Error handling middleware สำหรับ multer
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'ขนาดไฟล์เกิน 5MB' });
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({ error: 'จำนวนไฟล์เกินที่กำหนด' });
    }
  }
  
  if (error.message === 'ไฟล์ต้องเป็นรูปภาพเท่านั้น') {
    return res.status(400).json({ error: error.message });
  }
  
  next(error);
});

module.exports = router;