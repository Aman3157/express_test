const router = require('express').Router();
const upload = require('../config/middleware/uploads');

// ✅ Single file upload
router.post('/upload', upload.single('file'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;

        res.json({
            success: true,
            message: 'File uploaded successfully',
            file: {
                name: req.file.filename,
                url: fileUrl
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ✅ Multiple file upload
router.post('/upload-multiple', upload.array('files', 5), (req, res) => {
    try {
        const files = req.files.map(file => ({
            name: file.filename,
            url: `${req.protocol}://${req.get('host')}/uploads/${file.filename}`
        }));

        res.json({
            success: true,
            files
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;