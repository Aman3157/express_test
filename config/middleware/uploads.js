const multer = require('multer');
const path = require('path');

// ✅ Storage config
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/'); // folder
    },
    filename: (req, file, cb) => {
        const uniqueName = Date.now() + path.extname(file.originalname);
        cb(null, uniqueName);
    }
});

// ✅ File filter (image + document)
const fileFilter = (req, file, cb) => {
    const allowedTypes = [
        'image/jpeg',
        'image/png',
        'application/pdf',
        'application/msword'
    ];

    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Invalid file type'), false);
    }
};

// ✅ Upload config
const upload = multer({
    storage,
    limits: {
         fileSize: 100 * 1024 * 1024 // 100MB
    },
    fileFilter
});

module.exports = upload;