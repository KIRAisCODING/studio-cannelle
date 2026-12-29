/*
 * Which event a clicked link stands for, judged by its address. Only the event's name and the page
 * are ever reported, never the address itself: it can hold a phone number, an email or a message.
 */
export function linkEvent(href: string): 'whatsapp_click' | 'phone_click' | 'email_click' | 'instagram_click' | null {
  if (href.startsWith('tel:')) return 'phone_click';
  if (href.startsWith('mailto:')) return 'email_click';
  if (/^whatsapp:|^https?:\/\/(wa\.me|(api|web|chat)\.whatsapp\.com)\//i.test(href)) return 'whatsapp_click';
  if (/^https?:\/\/(www\.)?instagram\.com(\/|$)/i.test(href)) return 'instagram_click';
  return null;
}
