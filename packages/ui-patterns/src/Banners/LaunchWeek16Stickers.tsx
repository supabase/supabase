export const LaunchWeek16StickerEdge = () => (
  <svg className="absolute size-0">
    <filter id="lw16-sticker-edge" colorInterpolationFilters="sRGB">
      <feColorMatrix in="SourceGraphic" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" />
      <feOffset dx="-1.5" dy="-1" result="red" />
      <feColorMatrix
        in="SourceGraphic"
        values="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0"
        result="green"
      />
      <feColorMatrix in="SourceGraphic" values="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0" />
      <feOffset dx="1.5" dy="1" result="blue" />
      <feBlend in="red" in2="green" mode="screen" />
      <feBlend in2="blue" mode="screen" />
      <feColorMatrix type="hueRotate" values="60" />
      <feColorMatrix type="saturate" values="1.4" />
    </filter>
  </svg>
)
