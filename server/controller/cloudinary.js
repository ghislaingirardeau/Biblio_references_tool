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

export async function getImageBase64FromCloudinary(imageUrl) {
  const url = new URL(imageUrl);

  // Sécurité : autoriser uniquement Cloudinary
  if (url.hostname !== 'res.cloudinary.com') {
    throw new Error('URL Cloudinary invalide');
  }

  const response = await fetch(imageUrl);

  if (!response.ok) {
    throw new Error('Impossible de récupérer l’image Cloudinary');
  }

  const contentType = response.headers.get('content-type') || 'image/jpeg';

  const buffer = Buffer.from(await response.arrayBuffer());

  return `data:${contentType};base64,${buffer.toString('base64')}`;
}
