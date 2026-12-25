import type React from 'react';

export interface StaticImageData {
  src: string;
  height?: number;
  width?: number;
  blurDataURL?: string;
}

export interface ImageProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src: string | StaticImageData;
  unoptimized?: boolean;
  priority?: boolean;
  quality?: number;
  fill?: boolean;
  placeholder?: string;
  blurDataURL?: string;
}

export default function Image({
  src,
  unoptimized: _unoptimized,
  priority: _priority,
  quality: _quality,
  fill: _fill,
  placeholder: _placeholder,
  blurDataURL: _blurDataURL,
  alt = '',
  ...rest
}: ImageProps) {
  const resolvedSrc = typeof src === 'string' ? src : src.src;
  return <img src={resolvedSrc} alt={alt} decoding="async" {...rest} />;
}
