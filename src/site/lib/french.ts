/** French spacing: a "?" or a "DH" never starts a line on its own. */
export const french = (text: string) => text.replace(/ (?=[?!:;»])/g, "\u00a0").replace(/« /g, "«\u00a0").replace(/(\d) (?=\d{3}(?!\d)|DH|€|%)/g, "$1\u00a0");
