/** The section and whatever drives it talk only through these two window events. */

/** Driver → section: `detail` is the progress through the section, 0 to 1. */
export const PHILOSOPHY_PROGRESS = 'studio:philosophy-progress';
/** Section → driver: `detail` is the progress the visitor dragged or clicked to; move there. */
export const PHILOSOPHY_SEEK = 'studio:philosophy-seek';
