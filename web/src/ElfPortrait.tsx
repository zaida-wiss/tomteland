import { useId } from 'react'
import { holeFor, imageHeight, imageUrl, imageWidth, photoFrame, viewBoxFor, type View } from './elfHole'

// Nissen är en färdig bild med ett hål. Fotot (eller ett enkelt platshållaransikte) ritas under bilden och syns genom hålet.
// view 'full' visar hela nissen, 'face' zoomar från axlarna upp till luvspetsen.
export function ElfPortrait({ id, face, photo, view = 'face' }: { id: string, face?: 'smile', photo?: string, view?: View }) {
  const uid = useId()
  const hole = holeFor(id)
  const box = viewBoxFor(id, view)
  // Klippet är något större än hålet; bildens täta kant döljer överlappet.
  const clip = { ...hole, rx: hole.rx * 1.03, ry: hole.ry * 1.03 }
  const frame = photoFrame(clip)
  const { cx, cy, rx, ry } = hole
  return (
    <svg viewBox={`${box.x} ${box.y} ${box.width} ${box.height}`} width="100%" aria-hidden="true" focusable="false" data-nisse={id} data-view={view}>
      <defs>
        <clipPath id={uid + 'photo'}><ellipse cx={cx} cy={cy} rx={clip.rx} ry={clip.ry}/></clipPath>
        <radialGradient id={uid + 'skin'} cx=".4" cy=".35" r=".7">
          <stop stopColor="#ffe7bd"/><stop offset=".6" stopColor="#f7b981"/><stop offset="1" stopColor="#c07a52"/>
        </radialGradient>
      </defs>
      <g clipPath={`url(#${uid}photo)`}>
        {photo ? (
          <image href={photo} x={frame.x} y={frame.y} width={frame.width} height={frame.height} preserveAspectRatio="xMidYMid slice"/>
        ) : (
          <>
            <ellipse cx={cx} cy={cy} rx={clip.rx} ry={clip.ry} fill={`url(#${uid}skin)`}/>
            {[-1, 1].map(side => (
              <g key={side}>
                <ellipse cx={cx + side * rx * .36} cy={cy - ry * .1} rx={rx * .09} ry={ry * .11} fill="#251922"/>
                <circle cx={cx + side * rx * .36 - rx * .025} cy={cy - ry * .15} r={rx * .035} fill="white"/>
                <circle cx={cx + side * rx * .62} cy={cy + ry * .22} r={rx * .13} fill="#ce443b" opacity=".3"/>
              </g>
            ))}
            <ellipse cx={cx} cy={cy + ry * .1} rx={rx * .1} ry={ry * .08} fill="#cc6949"/>
            <path d={face ? `M${cx - rx * .3} ${cy + ry * .36}Q${cx} ${cy + ry * .75} ${cx + rx * .3} ${cy + ry * .36}Z`
              : `M${cx - rx * .25} ${cy + ry * .4}Q${cx} ${cy + ry * .58} ${cx + rx * .25} ${cy + ry * .4}`}
              fill={face ? '#832035' : 'none'} stroke="#6c2c26" strokeWidth={rx * .05} strokeLinecap="round"/>
          </>
        )}
      </g>
      <image href={imageUrl(id)} x="0" y="0" width={imageWidth} height={imageHeight(id)}/>
    </svg>
  )
}
