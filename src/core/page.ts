/**
 * True on the plain-HTML pages in servicos/ (body data-page="sub"). There the text comes in the
 * HTML for search engines, and the script only adds the home's 3D, menu, footer and motion.
 */
export const isSubpage = typeof document !== 'undefined' && document.body?.dataset.page === 'sub'
