/** The section and whatever drives it talk only through these two window events. */

/** Driver → section: `detail` is the position through the stops, 0 to 3, fractions between. */
export const PHILOSOPHY_PROGRESS = 'studio:philosophy-progress';
/** Section → driver: `detail` is the stop (0 to 3) the visitor asked for. */
export const PHILOSOPHY_SEEK = 'studio:philosophy-seek';
