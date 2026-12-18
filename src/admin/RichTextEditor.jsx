import { useMemo } from 'react';
import JoditEditor from 'jodit-react';

const RichTextEditor = ({ value, onChange, height = 350, placeholder = 'Enter formatted text...' }) => {
  const config = useMemo(() => ({
    readonly: false,
    height,
    placeholder,
    buttons: [
      'bold', 'italic', 'underline', 'strikethrough', '|',
      'ul', 'ol', '|', 'paragraph', '|', 'link', '|', 'undo', 'redo', 'eraser'
    ],
  }), [height, placeholder]);

  return (
    <div className="rich-text-editor">
      <JoditEditor
        value={value || ''}
        config={config}
        onBlur={onChange}
      />
    </div>
  );
};

export default RichTextEditor;
