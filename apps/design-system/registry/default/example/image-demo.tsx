import { Image } from 'ui-patterns/Image'

export default function ImageDemo() {
  return (
    <Image
      src={{
        light: 'https://supabase.com/docs/img/guides/platform/compute-size-selection--light.png',
        dark: 'https://supabase.com/docs/img/guides/platform/compute-size-selection--dark.png',
      }}
      alt="Compute size options with Micro selected"
      width={2026}
      height={1060}
      zoomable
      className="image-frame"
    />
  )
}
