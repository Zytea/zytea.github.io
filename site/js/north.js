/* How the sky stands: which part of it is above the pole right now, for somebody who looks north on the meridian of UTC+8,
   in degrees of right ascension. And the same for the star map of Suzhou, which was drawn when the pole was elsewhere:
   its 28 lines are the borders of the lodges, whose widths were measured from 1078 to 1085. Jiao, the first one, begins
   at Spica, and from there one can tell which of its lines belongs to which part of the sky. */
import { mod } from './draw.js';

export const northAt = ms => mod(280.46062 + 360.98564737 * (ms - 946728e6) / 864e5 + 120, 360);
const JIAO = 141.8, SPICA = 201.65;                       // its line in the print, clockwise from the right; Spica today
export const mapAt = ms => mod(270 - JIAO + SPICA - northAt(ms), 360);
