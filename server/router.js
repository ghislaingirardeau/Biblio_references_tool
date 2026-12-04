import express from 'express';
import { captureToTextWithVisionAPI, captureToTextWithTesseract } from './controller/ocrCapture.js';
import {
  rateReferencesLimitByUser,
  rateQuotesLimitByUser,
} from './middleware/rateLimitFirestore.js';
import { removeFromCloudinary, getImageBase64FromCloudinary } from './controller/Images.js';
import { deleteReference } from './controller/References.js';
import { rateOcrLimitByUser } from './middleware/rateLimitOCR.js';
import { setNewUser } from './middleware/setNewUser.js';
import { createUser, userLimitQuotes, userLimitReferences } from './controller/user.js';
const router = express.Router();

router.get('/user/set', setNewUser, createUser);
router.get('/user/referencesLimit', rateReferencesLimitByUser, userLimitReferences);
router.get('/user/quotesLimit', rateQuotesLimitByUser, userLimitQuotes);

router.post('/ocrCapture/visionAPI', rateOcrLimitByUser, captureToTextWithVisionAPI);
router.post('/ocrCapture/tesseract', rateOcrLimitByUser, captureToTextWithTesseract);

router.delete('/images/:id', removeFromCloudinary);
router.post('/images/url', getImageBase64FromCloudinary);

router.delete('/references/:id', deleteReference);

export default router;
