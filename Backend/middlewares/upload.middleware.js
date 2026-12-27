import multer from "multer";

const storage = multer.memoryStorage();

const upload = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5 MB
    },
    fileFilter: (req, file, cb) => {
        if (!file.mimetype.startsWith("image/")) {
            req.fileValidationError = "Only image files are allowed";
            return cb(null, false);
        }
        cb(null, true);
    },
});

export default upload;