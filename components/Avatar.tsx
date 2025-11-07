
import React from 'react';
import { AVATAR_MAP } from '../constants';

interface AvatarProps {
    avatar: string;
    size?: 'small' | 'medium' | 'large';
}

const Avatar: React.FC<AvatarProps> = ({ avatar, size = 'medium' }) => {
    const sizeClasses = {
        small: 'w-8 h-8 text-lg',
        medium: 'w-10 h-10 text-xl',
        large: 'w-12 h-12 text-2xl',
    };
    
    return (
        <div className={`rounded-full bg-theme-secondary flex items-center justify-center ${sizeClasses[size]}`}>
            <span>{AVATAR_MAP[avatar] || '❓'}</span>
        </div>
    );
};

export default Avatar;