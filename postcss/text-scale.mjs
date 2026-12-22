// Multiplies every font size in the site's CSS by the visitor's text-size setting
// (`--text-scale` / `--heading-scale` in main.css, set from the accessibility panel).
//
// Most sizes are `clamp(rem, vw, rem)`, so enlarging the root font size barely changed
// them on a desktop. Doing it here covers every class, Nuxt UI included, and new text
// sizes need no extra work. Spacing is not scaled, so columns keep their width.
const HEADING_MIN_REM = 2

// Tailwind's named sizes are variables, so their value is not visible in the rule.
const NAMED_HEADING = /var\(--text-[3-9]xl\)/
const NAMED_SIZE = /var\(--text-(?:xs|sm|base|lg|[2-9]?xl)\)/
const ABSOLUTE_UNIT = /\d(?:rem|px|vw|cqw)\b/
const ROOT_SELECTOR = /^(?:html|:root|:host)\b[^ ]*$/

export const scaleFontSize = (value) => {
  if (value.includes('-scale)') || !(NAMED_SIZE.test(value) || ABSOLUTE_UNIT.test(value))) {
    return value
  }

  const largestRem = Math.max(0, ...[...value.matchAll(/([\d.]+)rem/g)].map(match => Number(match[1])))
  const isHeading = NAMED_HEADING.test(value) || largestRem >= HEADING_MIN_REM

  return `calc(${value} * var(${isHeading ? '--heading-scale' : '--text-scale'}))`
}

// Unitless line heights follow the font size; fixed ones (`leading-7`) need the scale.
export const scaleLineHeight = (value) => {
  return !value.includes('-scale)') && /\d(?:rem|px)\b|var\(--spacing\)/.test(value)
    ? `calc(${value} * var(--text-scale))`
    : value
}

const textScale = () => ({
  postcssPlugin: 'termospec-text-scale',
  Declaration(declaration) {
    if (declaration.parent?.type === 'rule' && ROOT_SELECTOR.test(declaration.parent.selector)) {
      return
    }

    if (declaration.prop === 'font-size') {
      declaration.value = scaleFontSize(declaration.value)
    } else if (declaration.prop === 'line-height' || declaration.prop === '--tw-leading') {
      declaration.value = scaleLineHeight(declaration.value)
    }
  },
})

textScale.postcss = true

export default textScale
