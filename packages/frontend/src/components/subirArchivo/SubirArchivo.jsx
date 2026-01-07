import React, { useState } from "react";
import { Form } from "react-bootstrap";

const UploadFile = ({ files, setFiles }) => {
    const handleDrop = (e) => {
        e.preventDefault();
        const droppedFiles = Array.from(e.dataTransfer.files);
        const imageFiles = droppedFiles.filter(file => file.type.startsWith('image/'));
        
        if (files.length + imageFiles.length > 5) {
            alert('Máximo 5 imágenes permitidas');
            return;
        }
        
        setFiles((prev) => [...prev, ...imageFiles].slice(0, 5));
    };

    const handleFileChange = (e) => {
        const selectedFiles = Array.from(e.target.files);
        const imageFiles = selectedFiles.filter(file => file.type.startsWith('image/'));
        
        if (files.length + imageFiles.length > 5) {
            alert('Máximo 5 imágenes permitidas');
            return;
        }
        
        setFiles((prev) => [...prev, ...imageFiles].slice(0, 5));
    };

    const handleDragOver = (e) => e.preventDefault();

    const removeFile = (index) => {
        setFiles((prev) => prev.filter((_, i) => i !== index));
    };

    return (
        <div className="flex flex-col">
            <label className="font-semibold text-yellow-900 mb-2">
                Imágenes del producto (máximo 5) *
            </label>

            <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                className="border-2 border-dashed border-yellow-400 rounded-xl p-6 text-center hover:bg-yellow-100 transition-all cursor-pointer"
                onClick={() => document.getElementById("fileInput").click()}
            >
                <p className="text-gray-700 mb-1 font-medium">
                    Arrastrá y soltá tus imágenes aquí
                </p>
                <p className="text-sm text-gray-500">
                    o hacé click para seleccionar archivos ({files.length}/5)
                </p>
                <input
                    id="fileInput"
                    type="file"
                    multiple
                    onChange={handleFileChange}
                    className="hidden"
                    accept="image/*"
                />
            </div>

            {files.length > 0 && (
                <div className="mt-4 grid grid-cols-3 gap-3">
                    {files.map((file, index) => (
                        <div
                            key={index}
                            className="relative border rounded-lg overflow-hidden shadow-sm bg-white group"
                        >
                            <img
                                src={URL.createObjectURL(file)}
                                alt={file.name}
                                className="w-full h-24 object-cover"
                            />
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    removeFile(index);
                                }}
                                className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                            >
                                ×
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default UploadFile;