/* A ring in space, seen from very far away: no perspective, so a circle always stays a true ellipse. Everything on the
   page Sky that turns or lies in a plane asks here for its place on the screen.

     const at = orbit({ cx, cy, r,      its middle and its radius, in px
                        inc,            how far we look down on it: 0 from the side, 90 degrees from above
                        roll })         how far it leans: a positive angle lifts its right side
     at(a, up, out)  ->  [x, y, near]   a: the angle on the ring, 0 in front, a quarter turn to the right; up: height
                                        above the ring; out: distance from its middle, in radii. near: more than 0
                                        in front of the middle, less behind it */
export function orbit({ cx, cy, r, inc, roll }) {
  const ci = Math.cos(inc), si = Math.sin(inc), cr = Math.cos(roll), sr = Math.sin(roll);
  return (a, up = 0, out = 1) => {
    const X = Math.sin(a) * out, Z = Math.cos(a) * out, y = up * ci - Z * si;
    return [cx + (X * cr - y * sr) * r, cy - (X * sr + y * cr) * r, up * si + Z * ci];
  };
}
