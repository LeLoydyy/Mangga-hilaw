// Live rear-camera preview. getUserMedia only works on HTTPS or localhost; on plain HTTP
// the app falls back to the file input, which still opens the phone camera.

let stream = null;

export const cameraSupported = () => !!navigator.mediaDevices?.getUserMedia && window.isSecureContext;

export async function startCamera(video) {
  stopCamera();
  const s = await navigator.mediaDevices.getUserMedia({
    audio: false,
    video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 1280 } },
  });
  // The user may have left the scan page while the permission prompt was open.
  if (!video.isConnected) {
    s.getTracks().forEach((t) => t.stop());
    return;
  }
  stream = s;
  video.srcObject = stream;
  await video.play();
}

export function stopCamera() {
  stream?.getTracks().forEach((t) => t.stop());
  stream = null;
}

/** Freezes the current video frame into a canvas. */
export function captureFrame(video) {
  const c = document.createElement('canvas');
  c.width = video.videoWidth;
  c.height = video.videoHeight;
  c.getContext('2d').drawImage(video, 0, 0);
  return c;
}

/** Decodes a picked/captured file into an <img>, honoring EXIF rotation. */
export function fileToImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not read that image.')); };
    img.src = url;
  });
}

/** Small JPEG data URL for the history list. */
export function thumbnail(source, max = 320) {
  const w = source.naturalWidth || source.width;
  const h = source.naturalHeight || source.height;
  const s = Math.min(1, max / Math.max(w, h));
  const c = document.createElement('canvas');
  c.width = Math.round(w * s);
  c.height = Math.round(h * s);
  const ctx = c.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.8);
}
