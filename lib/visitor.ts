/** What proxy.ts asks of a request before sending a visitor on to their language. */

/** An address ending in a file name, or one of the share pictures Next serves under its own name. */
export const isFile = (pathname: string) =>
  /\.[a-z0-9]{2,5}$/i.test(pathname) || /\/(opengraph|twitter)-image(\/|$)/.test(pathname);

/** Search engines and the bots that draw link previews in chat apps and social feeds. */
export const isCrawler = (userAgent: string | null) =>
  !!userAgent &&
  /bot\b|bot\/|crawler|spider|slurp|facebookexternalhit|meta-externalagent|whatsapp\/|linespider|skypeuripreview|embedly|vkshare|bingpreview|google-inspectiontool/i.test(
    userAgent,
  );
