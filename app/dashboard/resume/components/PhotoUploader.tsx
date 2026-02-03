'use client';

import { useState, useRef } from 'react';
import { Upload, X, User, Camera } from 'lucide-react';
import { useResumeStore } from '@/lib/store';
import { cn } from '@/lib/utils';

export default function PhotoUploader() {
    const { resumeData, updateProfile } = useResumeStore();
    const [isUploading, setIsUploading] = useState(false);
    const [dragActive, setDragActive] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const currentPhoto = resumeData?.profile?.photoUrl;

    const handleFileSelect = async (file: File) => {
        if (!file.type.startsWith('image/')) {
            alert('Please select an image file');
            return;
        }

        // Max 5MB
        if (file.size > 5 * 1024 * 1024) {
            alert('Image must be less than 5MB');
            return;
        }

        setIsUploading(true);

        try {
            // Convert to base64 for local storage
            const reader = new FileReader();
            reader.onload = (e) => {
                const base64 = e.target?.result as string;
                updateProfile({ photoUrl: base64 });
                setIsUploading(false);
            };
            reader.onerror = () => {
                alert('Failed to read image');
                setIsUploading(false);
            };
            reader.readAsDataURL(file);
        } catch (err) {
            console.error('Photo upload error:', err);
            setIsUploading(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setDragActive(false);
        const file = e.dataTransfer.files[0];
        if (file) handleFileSelect(file);
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setDragActive(true);
    };

    const handleDragLeave = () => {
        setDragActive(false);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) handleFileSelect(file);
    };

    const handleRemovePhoto = () => {
        updateProfile({ photoUrl: undefined });
    };

    return (
        <div className="mb-6">
            <label className="block text-sm font-medium text-gray-300 mb-2">
                Passport Photo
            </label>

            <div className="flex items-start gap-4">
                {/* Photo Preview / Upload Area */}
                <div
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onClick={() => fileInputRef.current?.click()}
                    className={cn(
                        "relative w-32 h-32 rounded-lg border-2 border-dashed cursor-pointer transition-all overflow-hidden flex-shrink-0",
                        dragActive
                            ? "border-primary bg-primary/10"
                            : currentPhoto
                                ? "border-glass-border bg-glass-light"
                                : "border-glass-border hover:border-primary/50 bg-glass-light"
                    )}
                >
                    {currentPhoto ? (
                        <>
                            <img
                                src={currentPhoto}
                                alt="Profile"
                                className="w-full h-full object-cover"
                            />
                            {/* Overlay on hover */}
                            <div className="absolute inset-0 bg-black/50 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                                <Camera className="w-6 h-6 text-white" />
                            </div>
                        </>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-gray-500">
                            {isUploading ? (
                                <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
                            ) : (
                                <>
                                    <User className="w-10 h-10 mb-2 text-gray-400" />
                                    <span className="text-xs text-center px-2">Click or drag to upload</span>
                                </>
                            )}
                        </div>
                    )}

                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleInputChange}
                        className="hidden"
                    />
                </div>

                {/* Info and Remove */}
                <div className="flex-1 pt-2">
                    <p className="text-xs text-gray-400 mb-2">
                        Upload a professional passport-size photo.
                        Recommended: Square aspect ratio (1:1), min 300x300px.
                    </p>
                    <p className="text-xs text-gray-500 mb-3">
                        Formats: JPG, PNG, WebP (max 5MB)
                    </p>

                    {currentPhoto && (
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                handleRemovePhoto();
                            }}
                            className="flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300 transition-colors"
                        >
                            <X className="w-3.5 h-3.5" />
                            Remove Photo
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
