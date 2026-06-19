export function loadImage(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => {
      reject(new Error("resource failed to load"));
    };
    img.src = src;
  });
}
