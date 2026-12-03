import { useState } from 'react';
import { User, Image as ImageIcon } from 'lucide-react';
import { getInitials } from '../../utils/formatters';

/**
 * Image component with graceful fallback if external photographs fail to load
 * or when no URL is provided.
 */
export function SafeImage({
  src,
  alt,
  name = '',
  variant = 'avatar',
  className = '',
}) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    if (variant === 'avatar') {
      const initials = getInitials(name || alt);
      return (
        <div
          className={`flex items-center justify-center bg-navy-800 text-white font-display font-bold select-none ${className}`}
          aria-label={alt || name}
        >
          {initials ? (
            <span className="tracking-wide">{initials}</span>
          ) : (
            <User className="h-1/2 w-1/2 text-teal-400" />
          )}
        </div>
      );
    }

    return (
      <div
        className={`flex flex-col items-center justify-center bg-slate-100 text-slate-400 border border-slate-200 ${className}`}
        aria-label={alt || 'Service preview'}
      >
        <ImageIcon className="h-8 w-8 text-teal-600/70 mb-1" />
        <span className="text-xs font-medium text-slate-500 px-2 text-center">
          {alt || 'Image preview'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setHasError(true)}
      className={className}
      loading="lazy"
    />
  );
}
