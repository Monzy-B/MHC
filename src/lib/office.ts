import { contact } from 'virtual:content';

export const officeAddress = contact.details.location;
export const officeDirections = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(officeAddress)}`;
