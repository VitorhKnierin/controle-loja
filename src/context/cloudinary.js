import axios from "axios";

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_PRESET;

export async function uploadImage(file) {
  if (!CLOUD_NAME || !UPLOAD_PRESET) {
    console.error("Cloudinary env vars ausentes: VITE_CLOUDINARY_CLOUD_NAME / VITE_CLOUDINARY_PRESET");
    return "";
  }

  const url = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", UPLOAD_PRESET);

  try {
    const { data } = await axios.post(url, formData, { headers: { "Content-Type": "multipart/form-data" } });
    return data.secure_url;
  } catch (err) {
    console.error("Erro ao fazer upload no Cloudinary:", err);
    return "";
  }
}