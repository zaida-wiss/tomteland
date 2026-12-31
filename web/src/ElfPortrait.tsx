import { useId } from 'react'
import { childBands, holeFor, portraitBands, imageHeight, imageUrl, imageWidth, photoFrame, viewBoxFor, type View } from './elfHole'

// Pannluggen har samma färg som håret på bilden, annars motsäger den ledtrådarna om hår (#1391). N18 och N26 har inget hår.
const LUGG: Record<string, string> = Object.fromEntries([
  ['#c9a05c', 'N01 N03 N05 N12 N14 N15 N16 N17 N19 N20 N22 N23 N25 N29'],
  ['#a4491f', 'N04 N07 N09 N21 N24 N28 N30'],
  ['#713e27', 'N02 N06 N08 N10 N11 N13 N27']
].flatMap(([farg, ids]) => ids!.split(' ').map(id => [id, farg])))

// Nissen är en färdig bild med ett hål. Fotot (eller ett illustrerat ansikte) ritas under bilden och syns genom hålet.
// view 'full' visar hela nissen, 'face' zoomar från axlarna upp till luvspetsen.
// `child` ritar ett barns nisse mindre när hela figuren syns (#590).
export function ElfPortrait({ id, face, photo, view = 'face', crop, child }: { id: string, face?: 'smile', photo?: string, view?: View, crop?: 'left' | 'right', child?: boolean }) {
  // Fem pannluggar, tre glasögonval och två fräkningsmönster.
  const index = Number(id.slice(1)) - 1
  const fringe = index % 5
  const glasses = Math.floor(index / 5) % 3
  const uid = useId()
  const hole = holeFor(id)
  // crop: bara en remsa av nissens vänstra eller högra sida, till grannen i svepet (#246).
  const whole = viewBoxFor(id, view)
  const box = crop ? { ...whole, x: whole.x + whole.width * (crop === 'left' ? .18 : .62), width: whole.width * .2 } : whole
  // Klippet är något större än hålet; bildens täta kant döljer överlappet.
  const clip = { ...hole, rx: hole.rx * 1.03, ry: hole.ry * 1.03 }
  const frame = photoFrame(clip)
  const { cx, cy, rx, ry } = hole
  const small = child && (view === 'full' || view === 'stand')
  const image = <image href={imageUrl(id)} x="0" y="0" width={imageWidth} height={imageHeight(id)}/>
  const picture = (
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
          <g data-features="" transform={`translate(${cx} ${cy}) scale(${rx / 100} ${ry / 100})`}>
            {LUGG[id] && <path fill={LUGG[id]} d={[
              'M-95 -100H95V-58Q30 -80 -55 -42L-43 -60L-95 -34Z',
              'M-95 -100H95V-30Q55 -40 0 -76Q-35 -43 -95 -36Z',
              'M-95 -100H95V-45Q62 -21 38 -54Q0 -17 -31 -52Q-58 -24 -95 -45Z',
              'M-95 -100H95V-33L45 -56L54 -35Q-5 -81 -95 -49Z',
              'M-95 -100H95V-60L60 -39L40 -54L20 -37L0 -53L-20 -37L-40 -54L-60 -39L-95 -60Z'
            ][fringe]}/>}
            {glasses > 0 && <path fill="none" stroke="#432939" strokeWidth="5" d="M-11 -10Q0 -16 11 -10"/>}
            {[-1, 1].map(side => <path key={side} transform={`scale(${side} 1)`} fill="none" stroke="#432939" strokeWidth="5" strokeLinecap="round"
              d={glasses === 1 ? 'M11 -10a25 25 0 1 0 50 0a25 25 0 1 0 -50 0M61 -10L90 -18'
                : glasses === 2 ? 'M11 -10V-27H64V8H11ZM64 -15L90 -22'
                : 'M25 -30Q37 -37 49 -29'}/>)}
            {index >= 15 && <path stroke="#98452b" strokeWidth="6" strokeLinecap="round" d="M38 24h1M49 32h1M58 21h1M-38 24h-1M-49 32h-1M-58 21h-1"/>}
          </g>
        </>
      )}
    </g>
  )
  return (
    <svg viewBox={`${box.x} ${box.y} ${box.width} ${box.height}`} width="100%" aria-hidden="true" focusable="false" data-nisse={id} data-view={view}>
      <defs>
        <clipPath id={uid + 'photo'}><ellipse cx={cx} cy={cy} rx={clip.rx} ry={clip.ry}/></clipPath>
        <radialGradient id={uid + 'skin'} cx=".4" cy=".35" r=".7">
          <stop stopColor="#ffe7bd"/><stop offset=".6" stopColor="#f7b981"/><stop offset="1" stopColor="#c07a52"/>
        </radialGradient>
      </defs>
      {small || view === 'portratt' ? (small ? childBands(id) : portraitBands(id)).map((band, i) => {
        const sy = band.height / (band.to - band.from)
        return (
          <g key={band.from} data-barn={small && i === 0 ? '' : undefined} clipPath={`url(#${uid}band${i})`}
            transform={`translate(${cx - cx * band.sx} ${band.y - band.from * sy}) scale(${band.sx} ${sy})`}>
            {/* En pixel överlapp döljer skarven mellan banden. */}
            <clipPath id={`${uid}band${i}`}><rect x="0" y={band.from} width={imageWidth} height={band.to - band.from + 1}/></clipPath>
            {i === 0 && picture}
            {image}
          </g>
        )
      }) : <>{picture}{image}</>}
    </svg>
  )
}
