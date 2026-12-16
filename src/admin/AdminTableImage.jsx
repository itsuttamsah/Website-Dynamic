import { useState } from 'react';
import { ImageOff } from 'lucide-react';

const AdminTableImage = ({ src, alt }) => {
  const [failedSrc, setFailedSrc] = useState(null);
  const imageAlt = typeof alt === 'string' && alt.trim() ? alt : 'Item';

  if (!src || failedSrc === src) {
    return (
      <span className="admin-table-image-fallback" role="img" aria-label={`${imageAlt} image unavailable`}>
        <ImageOff size={18} aria-hidden="true" />
        <span>No image</span>
      </span>
    );
  }

  return (
    <img
      className="cell-thumb"
      src={src}
      alt={imageAlt}
      loading="lazy"
      decoding="async"
      onError={() => setFailedSrc(src)}
    />
  );
};

export default AdminTableImage;
