// v-fallback-img — если картинка не загрузилась (битая ссылка), подставляем заглушку
export const PLACEHOLDER_COVER =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300">
      <rect width="100%" height="100%" fill="#f0f0f0"/>
      <text x="50%" y="50%" fill="#999" font-family="sans-serif" font-size="20"
        text-anchor="middle" dominant-baseline="middle">Нет обложки</text>
    </svg>`
  )

export const vFallbackImg = {
  mounted(el, binding) {
    el.addEventListener('error', () => {
      el.src = binding.value || PLACEHOLDER_COVER
    }, { once: true })
  }
}
