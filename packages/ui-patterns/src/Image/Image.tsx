'use client'

import { FrameworkImage, type FrameworkImageProps, type StaticImport } from 'common'
import { cn } from 'ui'

import { ImageZoom } from '../ImageZoom/ImageZoom'

export type CaptionAlign = 'left' | 'center' | 'right'

export type SourceType =
  | string
  | {
      dark: string | StaticImport
      light: string | StaticImport
    }

export interface ImageProps extends Omit<FrameworkImageProps, 'src'> {
  src: SourceType
  zoomable?: boolean
  caption?: string
  captionAlign?: CaptionAlign
  containerClassName?: string
}

/**
 * An advanced Image component that extends FrameworkImage with:
 * - src: prop can either be a string or an object with theme alternatives {dark: string, light: string}
 * - zoomable: {boolean} (optional) to make the image zoomable on click
 * - caption: {string} (optional) to add a figcaption
 * - captionAlign: {'left' | 'center' | 'right'} (optional) to align the caption
 * - containerClassName: {string} (optional) to style the parent <figure> container
 */
export const Image = ({
  src,
  alt = '',
  zoomable,
  caption,
  captionAlign,
  containerClassName,
  className,
  // mdx can pass whitespace-only children, and an img element must have none
  children: _children,
  ...props
}: ImageProps) => {
  const imageProps = {
    alt,
    // a zoomable image is content at about half of a wide screen. the zoom gets a larger file on demand
    sizes: zoomable
      ? '(max-width: 768px) 100vw, (max-width: 1200px) 66vw, 50vw'
      : '(max-width: 768px) 100vw, (max-width: 1200px) 66vw, 33vw',
    'data-zoomable': zoomable,
    ...props,
  }

  return (
    <figure className={cn('next-image--dynamic-fill', containerClassName)}>
      {typeof src === 'string' ? (
        <FrameworkImage src={src} className={className} {...imageProps} />
      ) : (
        // css picks the theme image, so the server html is correct before hydration
        <>
          <FrameworkImage
            src={src.light}
            className={cn(className, 'dark:hidden')}
            {...imageProps}
          />
          <FrameworkImage
            src={src.dark}
            className={cn(className, 'not-dark:hidden')}
            {...imageProps}
          />
        </>
      )}
      {zoomable ? <ImageZoom /> : null}
      {caption && <figcaption className={cn(getCaptionAlign(captionAlign))}>{caption}</figcaption>}
    </figure>
  )
}

const getCaptionAlign = (align?: CaptionAlign) => {
  switch (align) {
    case 'left':
      return 'text-left'
    case 'right':
      return 'text-right'
    case 'center':
    default:
      return 'text-center'
  }
}
