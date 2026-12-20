import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

interface SmoothImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fadeClassName?: string;
}

/**
 * Progressive opacity-fade image element so visuals appear softly on load
 * without abrupt frame pop-in across mobile and throttled connections.
 */
export const SmoothImage: React.FC<SmoothImageProps> = ({
  className = '',
  fadeClassName = 'transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
  onLoad,
  onError,
  src,
  alt = '',
  decoding = 'async',
  ...rest
}) => {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);

  const resolvedSrc = src ?? '';
  const isLoaded = Boolean(prefersReducedMotion) || loadedSrc === resolvedSrc;

  useEffect(() => {
    const img = imgRef.current;
    if (!img || !img.complete || img.naturalWidth <= 0) return;
    const rafId = window.requestAnimationFrame(() => {
      setLoadedSrc(resolvedSrc);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [resolvedSrc]);

  return (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      decoding={decoding}
      onLoad={(e) => {
        setLoadedSrc(resolvedSrc);
        onLoad?.(e);
      }}
      onError={(e) => {
        setLoadedSrc(resolvedSrc);
        onError?.(e);
      }}
      className={`${className} ${fadeClassName} ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
      {...rest}
    />
  );
};
