
import React from 'react';

interface AvatarProps {
  name: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZES = {
  sm: 'w-6 h-6 text-xs',
  md: 'w-10 h-10 text-base',
  lg: 'w-12 h-12 text-lg',
};

// Generate a consistent, somewhat unique color based on the name
const nameToColor = (name: string) => {
    let hash = 0;
    if (name.length === 0) return 'hsl(0, 0%, 50%)';
    for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
        hash = hash & hash; // Convert to 32bit integer
    }
    const hue = hash % 360;
    return `hsl(${hue}, 70%, 50%)`;
};


const Avatar: React.FC<AvatarProps> = ({ name, size = 'md', className = '' }) => {
    const bgColor = nameToColor(name);
    return (
        <div
            className={`rounded-full flex items-center justify-center text-white font-bold shrink-0 ${SIZES[size]} ${className}`}
            style={{ backgroundColor: bgColor }}
        >
            {name.charAt(0).toUpperCase()}
        </div>
    );
};

export default Avatar;
