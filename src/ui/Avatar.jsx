import React, { useMemo } from 'react';
import { composeAvatar } from './avatar-pixels.js';

export { composeAvatar };

export default function Avatar({ avatar, size = 64, anim = 'none', flip = false, title }) {
  const rects = useMemo(() => composeAvatar(avatar), [JSON.stringify(avatar)]);
  return (
    <svg viewBox="-1.5 -1.5 19 25" width={size === 'fill' ? '100%' : size * (19 / 25)} height={size === 'fill' ? '100%' : size} shapeRendering="crispEdges"
      className={'avatar-svg ' + anim} style={{ transform: flip ? 'scaleX(-1)' : undefined }} role="img" aria-label={title || '내 캐릭터'}>
      <ellipse cx="8" cy="21.6" rx="6" ry="1.2" fill="#000" opacity=".15" shapeRendering="auto" />
      {rects.map((r, i) => <rect key={i} x={r.x} y={r.y} width={r.w} height={1.02} fill={r.c} />)}
    </svg>
  );
}
