import { Storage } from '@google-cloud/storage';
import { env } from './env.js';

let storage;
export function getStorage() {
  if (!storage) {
    storage = new Storage(); // uses GOOGLE_APPLICATION_CREDENTIALS or ADC
  }
  return storage;
}

export function getBucket() {
  const s = getStorage();
  return s.bucket(env.GCS_BUCKET);
}

export async function testGCSConnection() {
  try {
    const bucket = getBucket();
    const [exists] = await bucket.exists();
    if (exists) {
      console.log(`✅ GCS bucket "${env.GCS_BUCKET}" đã kết nối thành công`);
    } else {
      console.error(`❌ Bucket "${env.GCS_BUCKET}" không tồn tại hoặc không truy cập được`);
    }
  } catch (err) {
    console.error('❌ Lỗi kết nối GCS:', err);
  }
}
