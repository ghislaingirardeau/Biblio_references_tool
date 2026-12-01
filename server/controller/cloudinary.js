import cloudinary from '../cloudinary.js';

export async function saveToCloudinary(imageBase64, uid) {
  try {
    const result = await cloudinary.uploader.upload(imageBase64, {
      folder: `biblio_tool/${uid}/captures`,
      resource_type: 'image',
    });

    const imageUrl = result.secure_url;
    const publicId = result.public_id;

    return { imageUrl, publicId };
  } catch (error) {
    console.log(error);
  }
}

export async function removeFromCloudinary(req, res) {
  try {
    await cloudinary.uploader.destroy(req.body.publicId);
    res.json({ message: 'remove from cloudinary !' });
  } catch (error) {
    console.error(error);
    res.status(500).send('Removing image failed.');
  }
}
