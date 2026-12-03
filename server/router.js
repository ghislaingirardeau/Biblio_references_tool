import express from 'express';
import { captureToTextWithVisionAPI, captureToTextWithTesseract } from './controller/ocrCapture.js';
import { rateLimitByUser } from './middleware/rateLimitFirestore.js';
import { removeFromCloudinary, getImageBase64FromCloudinary } from './controller/Images.js';
import { deleteReference } from './controller/References.js';
const router = express.Router();

router.post('/ocrCapture/visionAPI', rateLimitByUser, captureToTextWithVisionAPI);
router.post('/ocrCapture/tesseract', rateLimitByUser, captureToTextWithTesseract);

router.delete('/images/:id', removeFromCloudinary);
router.post('/images/url', getImageBase64FromCloudinary);

router.delete('/references/:id', deleteReference);

export default router;
