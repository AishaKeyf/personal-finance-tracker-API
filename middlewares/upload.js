import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";

// fix __dirname in 
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// configure multer for file uploads
const storage = multer.diskStorage({

    // specify the destination directory for uploaded files
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, "../uploads"));
    },

    // specify the filename for uploaded files
    filename: (req, file, cb) => {
        const uniqueName = Date.now() + path.extname(file.originalname);
        cb(null, uniqueName);
    },
});

// filter to allow only image files and limit file size to 2MB
const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith("image")) {
        cb(null, true);
    } else {
        cb(new Error("Only images allowed"), false);
    }
};

// create the multer instance with the defined storage, file filter, and limits
const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 2 * 1024 * 1024 },
});

export default upload;