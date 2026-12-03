import express from 'express';
import { captureToTextWithVisionAPI, captureToTextWithTesseract } from './controller/ocr.js';
import { rateLimitByUser } from './middleware/rateLimitFirestore.js';
import { removeFromCloudinary, getImageBase64FromCloudinary } from './controller/cloudinary.js';
import { deleteReference } from './controller/References.js';
const router = express.Router();

router.post('/ocrCapture', rateLimitByUser, captureToTextWithVisionAPI);
router.post('/ocrCaptureTesseract', rateLimitByUser, captureToTextWithTesseract);

router.delete('/deleteImage', removeFromCloudinary);
router.post('/image/url', getImageBase64FromCloudinary);

router.delete('/references/:id', deleteReference);

export default router;
