/**
 * Compresses an image and returns a Blob for server upload.
 */
export const hotelImageToBlob = (source, maxWidth = 1200, maxHeight = 1200, quality = 0.7) => {
  return new Promise((resolve, reject) => {
    let fileType = 'image/jpeg';
    if (source instanceof File && (source.type === 'image/png' || source.type === 'image/webp')) {
      fileType = source.type;
    }

    const processImage = (src) => {
      const img = new Image();
      img.src = src;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height *= maxWidth / width;
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width *= maxHeight / height;
            height = maxHeight;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob((blob) => resolve(blob), fileType, fileType === 'image/jpeg' || fileType === 'image/webp' ? quality : undefined);
      };
      img.onerror = reject;
    };

    if (source instanceof File) {
      const reader = new FileReader();
      reader.onload = (e) => processImage(e.target.result);
      reader.onerror = reject;
      reader.readAsDataURL(source);
    } else {
      processImage(source);
    }
  });
};

/**
 * Uploads a file/blob to the server.
 */
export const uploadImageToServer = async (file, apiUrl = '/api') => {
  const formData = new FormData();
  formData.append('image', file);

  const token = localStorage.getItem('adminToken');
  const response = await fetch(`${apiUrl}/upload`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`
    },
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Upload failed');
  }

  const data = await response.json();
  
  // Return the full URL if we can, or just the relative path
  // Since the frontend needs to load it, we should ensure it's absolute if needed
  // But usually, the server serves it from /uploads
  return data.url; 
};

export const hotelImageCompressor = (source, maxWidth = 1200, maxHeight = 1200, quality = 0.7) => {
  return new Promise((resolve, reject) => {
    let fileType = 'image/jpeg';
    if (source instanceof File && (source.type === 'image/png' || source.type === 'image/webp')) {
      fileType = source.type;
    }

    const processImage = (src) => {
      const img = new Image();
      img.src = src;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height *= maxWidth / width;
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width *= maxHeight / height;
            height = maxHeight;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL(fileType, fileType === 'image/jpeg' || fileType === 'image/webp' ? quality : undefined));
      };
      img.onerror = reject;
    };

    if (source instanceof File) {
      const reader = new FileReader();
      reader.onload = (e) => processImage(e.target.result);
      reader.onerror = reject;
      reader.readAsDataURL(source);
    } else {
      processImage(source);
    }
  });
};
