/** Contrast checks for opaque sRGB pairs, using WCAG relative luminance. */
function luminance(hex) {
    if (!/^#(?:[a-f0-9]{3}|[a-f0-9]{6})$/i.test(hex)) {
        throw new TypeError('Expected #RGB or #RRGGBB');
    }
    const rgb = hex.length === 4 ? hex.slice(1).replace(/./g, '$&$&') : hex.slice(1);
    function linear(offset) {
        const c = parseInt(rgb.slice(offset, offset + 2), 16) / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    }
    return 0.2126 * linear(0) + 0.7152 * linear(2) + 0.0722 * linear(4);
}
export function contrast(foreground, background) {
    const a = luminance(foreground);
    const b = luminance(background);
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    // Classify before rounding for display, especially near 4.5.
    return { ratio, normalAA: ratio >= 4.5, largeAA: ratio >= 3, normalAAA: ratio >= 7 };
}
