import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Camera, User } from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function SettingsProfile({ user }) {
  const [uploading, setUploading] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar_url || null);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      await base44.auth.updateMe({ avatar_url: file_url });
      setAvatarUrl(file_url);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-base font-semibold text-foreground">Profile Picture</h2>

      <div className="flex flex-col items-center gap-4 py-4">
        <div className="relative">
          <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden border-2 border-border">
            {avatarUrl ? (
              <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <User className="w-10 h-10 text-primary" />
            )}
          </div>
          <label
            htmlFor="avatar-upload"
            className="absolute bottom-0 right-0 w-8 h-8 bg-primary rounded-full flex items-center justify-center cursor-pointer shadow-md hover:bg-primary/90 transition-colors"
          >
            <Camera className="w-4 h-4 text-primary-foreground" />
          </label>
          <input
            id="avatar-upload"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>
        <p className="text-sm text-muted-foreground">
          {uploading ? 'Uploading…' : 'Tap the camera icon to change your photo'}
        </p>
        {avatarUrl && (
          <Button
            variant="outline"
            size="sm"
            className="h-9"
            onClick={async () => {
              await base44.auth.updateMe({ avatar_url: null });
              setAvatarUrl(null);
            }}
          >
            Remove photo
          </Button>
        )}
      </div>
    </div>
  );
}