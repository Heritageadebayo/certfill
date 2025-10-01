import React from 'react';
import { RiShare2Line } from 'react-icons/ri';

interface FileUploadProps {
  label?: string;
  uploadText?: string;
  onFileChange: (files: FileList | null) => void;
  accept: string;
}
export const FileUpload: React.FC<FileUploadProps> = (props) => {
  const inputId = React.useId();
  const inputRef = React.useRef(null);

  const handleUploadClick = () => {
    const input = inputRef.current as unknown as HTMLInputElement;
    if (input) {
      input.click();
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    props.onFileChange(event.target.files);
  };
  return (
    <div
      className="inputField flex flex-row justify-between items-center h-[47px] mt-3 relative"
      // onClick={handleUploadClick}
    >
      <label className="truncase flex-1 text-sm text-jumbo">{props.label || 'Select File'}</label>
      <input
        type="file"
        name={inputId}
        onChange={handleFileChange}
        className="opacity-0 absolute top-0 w-full h-full left-0"
        accept={props.accept}
        // required
        ref={inputRef}
      />

      <button type="button" className="text-lg">
        <RiShare2Line />
      </button>
    </div>
  );
};
