export const toBase64 = (blob: Blob | undefined): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    if (!blob) {
      reject(new Error('No file provided'));
      return;
    }
    reader.readAsDataURL(blob);
    reader.onloadend = () => {
      resolve(typeof reader.result === 'string' ? reader.result : '');
    };
    reader.onerror = (err) => {
      reject(err);
    };
  });
