import { useState } from 'react';
import { UserProfile } from '../../types';
import { getInitials } from '../../utils/format';

interface AvatarProps {
  user?: Pick<UserProfile, 'name' | 'avatarUrl' | 'avatarTint'>;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-9 w-9 text-xs',
  lg: 'h-12 w-12 text-sm',
  xl: 'h-20 w-20 text-xl',
};

export function Avatar({ user, name, size = 'md', className = '' }: AvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const displayName = user?.name || name || 'Member';
  const showImage = Boolean(user?.avatarUrl && !imgFailed);

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-full flex items-center justify-center font-semibold ring-1 ring-slate-200 dark:ring-white/10 ${SIZE_CLASSES[size]} ${
        showImage ? 'bg-slate-200 dark:bg-slate-800' : user?.avatarTint || 'bg-violet-500/20 text-violet-700 dark:text-violet-300'
      } ${className}`}
      title={displayName}
    >
      {showImage ? (
        <img
          src={user?.avatarUrl}
          alt={displayName}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <span>{getInitials(displayName)}</span>
      )}
    </div>
  );
}
