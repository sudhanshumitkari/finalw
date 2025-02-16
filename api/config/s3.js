const multer = require("multer");
const { S3Client } = require("@aws-sdk/client-s3");
const multerS3 = require("multer-s3");

// ✅ AWS S3 Configuration
const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

// ✅ Multer S3 Storage Configuration
const upload = multer({
  storage: multerS3({
    s3,
    bucket: process.env.AWS_BUCKET_NAME,
    metadata: (req, file, cb) => {
      cb(null, { fieldName: file.fieldname.toString() }); // Ensures it's a string
    },
    key: (req, file, cb) => {
      const fileExtension = file.originalname ? file.originalname.split(".").pop() : "jpg";
      const uniqueFilename = `blogs/${Date.now()}-${Math.random().toString(36).slice(2, 11)}.${fileExtension}`;
      cb(null, uniqueFilename);

    },
  }),
  limits: { fileSize: 10 * 1024 * 1024 }, // ✅ Increased file size limit to 10MB
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new Error("❌ Only image files are allowed"), false);
    }
    cb(null, true);
  },
});

// ✅ Export Upload Middleware
module.exports = upload;
