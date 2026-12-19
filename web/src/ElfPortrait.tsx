import { useId } from 'react'
import { holeFor, photoFrame, portraitBox } from './elfHole'

// N01–N30 follow the wardrobe in docs/design/CHARACTERS.md.
const colors = {
  red: '#a72829', pine: '#275c44', gold: '#da9830',
  snow: '#f5e1b5', wood: '#754326', night: '#244576'
}
const { red, pine, gold, snow, wood, night } = colors
const wardrobe = [
  [red,snow], [pine,snow], [gold,wood], [snow,night], ['#832035',snow],
  [wood,red], [gold,snow], [night,snow], [pine,gold], [wood,snow],
  [red,gold], [snow,pine], [pine,wood], [gold,wood], [night,gold],
  [wood,red], [red,snow], [pine,gold], [snow,gold], [night,wood],
  [red,wood], [pine,snow], [wood,gold], [night,gold], [snow,red],
  [pine,red], [gold,night], [night,snow], [snow,wood], [red,pine]
]

export function ElfPortrait({ id, face, photo }: { id: string, face?: 'smile', photo?: string }) {
  const uid = useId()
  const n = Number(id.slice(1))
  const [cap, trim] = wardrobe[n - 1] ?? wardrobe[0]
  const hair = ['#612e21', '#ce7332', '#4b2922', '#a24825', '#dfac56', '#39231e'][n % 6]
  const skin = face ? '#cc845e' : ['#f7b981', '#ec9f70', '#a75e3f', '#ffcca0'][n % 4]
  const glow = (key: string) => 'url(#' + uid + key + ')'
  const plaits = [4,9,14,18,29].includes(n)
  const curls = [1,5,10,11,22,23,27,30].includes(n)
  const hole = holeFor(id)
  const frame = photoFrame(hole)
  const mirror = n % 2 ? 'translate(120 0) scale(-1 1)' : undefined
  return (
    <svg viewBox={`0 0 ${portraitBox.width} ${portraitBox.height}`} width="100%" aria-hidden="true" focusable="false" data-nisse={id}>
      <defs>
        <radialGradient id={uid+'skin'} cx=".4" cy=".35" r=".68">
          <stop stopColor="#ffe7bd"/><stop offset=".58" stopColor={skin}/>
          <stop offset="1" stopColor="#834026"/>
        </radialGradient>
        <linearGradient id={uid+'cap'} x2=".95" y2=".24">
          <stop stopColor="#411c22"/><stop offset=".27" stopColor={cap}/>
          <stop offset=".46" stopColor={cap}/><stop offset="1" stopColor="#301921"/>
        </linearGradient>
        <linearGradient id={uid+'trim'} x2="0" y2="1">
          <stop stopColor="#fff5ce"/><stop offset=".38" stopColor={trim}/>
          <stop offset="1" stopColor={trim}/>
        </linearGradient>
        <mask id={uid+'hole'}>
          <rect width={portraitBox.width} height={portraitBox.height} fill="white"/>
          <ellipse cx={hole.cx} cy={hole.cy} rx={hole.rx} ry={hole.ry} fill="black"/>
        </mask>
        <clipPath id={uid+'photo'}><ellipse cx={hole.cx} cy={hole.cy} rx={hole.rx} ry={hole.ry}/></clipPath>
      </defs>
      {/* Under nissen: det som syns genom hålet (foto, eller platshållarens ansikte). Nissen ritas över med ett hål. */}
      {photo ? (
        <image href={photo} x={frame.x} y={frame.y} width={frame.width} height={frame.height} preserveAspectRatio="xMidYMid slice" clipPath={glow('photo')}/>
      ) : (
        <g clipPath={glow('photo')}>
          <ellipse cx={hole.cx} cy={hole.cy} rx={hole.rx} ry={hole.ry} fill={glow('skin')}/>
          {[47,73].map(x => (
            <g key={x}>
              <circle cx={x < 60 ? 42 : 78} cy="86" r="6" fill="#ce443b" opacity=".34"/>
              <path d={`M${x-6} 69 q6 -5 12 -1`} stroke={hair} strokeWidth="3" strokeLinecap="round" fill="none"/>
              <ellipse cx={x} cy="77" rx="4" ry="5" fill="#251922"/>
              <circle cx={x-1} cy="75" r="1.6" fill="white"/>
            </g>
          ))}
          <path d={face ? 'M50 90Q60 106 70 90Z' : 'M53 91Q60 97 67 91'} fill={face ? '#832035' : 'none'} stroke="#6c2c26" strokeWidth="2.4" strokeLinecap="round"/>
          <ellipse cx="60" cy="84" rx="6" ry="4.5" fill="#cc6949"/>
          <ellipse cx="58" cy="82" rx="3" ry="1.4" fill="#ffc297"/>
        </g>
      )}
      <g mask={glow('hole')}>
      <ellipse cx="60" cy="125" rx="43" ry="5" fill="#4a261e" opacity=".22"/>
      <path d="M20 121Q25 84 60 87Q95 84 100 121Q60 133 20 121" fill={glow('cap')}/>
      <path d="M32 98Q60 120 88 98L82 89H38Z" fill={trim}/>
      <circle cx="60" cy="117" r="4" fill="#edb946"/><circle cx="59" cy="116" r="1.5" fill="#fff3cd"/>
      {[0,1].map(side => (
        <g key={side} transform={side ? 'translate(120 0) scale(-1 1)' : undefined}>
          <path d="M28 66Q3 45 9 68Q16 88 32 83" fill={skin} stroke="#9d5037" strokeWidth="2"/>
          <path d="M14 64L26 74L22 78Z" fill="#b75842"/>
          <ellipse cx="32" cy="72" rx="13" ry={curls ? 26 : 18} fill={hair}/>
          {(plaits || curls) && [0,1,2].map(i =>
            <circle key={i} cx={24+3*(i%2)} cy={80+i*9} r={plaits ? 7 : 10-i} fill={hair}/>)}
          {plaits && <path d="M17 101L31 109V99L17 107Z" fill={cap}/>}
        </g>
      ))}
      <ellipse cx="60" cy="72" rx="36" ry="32" fill={glow('skin')}/>
      <path d="M24 72Q23 40 60 43Q98 43 96 73Q83 68 78 54Q72 64 48 62L53 56Q33 67 24 72" fill={hair} transform={mirror}/>
      <g transform={mirror}>
        <path d="M22 51Q36 -10 85 10Q98 16 104 36L83 25Q93 32 98 52Z" fill={glow('cap')}/>
        <path d="M38 31Q56 8 79 15" stroke="#fff1bc" opacity=".25" strokeWidth="5" strokeLinecap="round" fill="none"/>
        {[6,10,17,28].includes(n) && <path d="M32 34Q60 24 90 38" stroke={trim} strokeWidth="5" strokeDasharray={n===28?'2 8':'none'} fill="none"/>}
        <path d="M19 48Q59 34 100 48Q106 55 98 63Q60 50 21 63Q14 56 19 48" fill={glow('trim')} stroke="#623721" strokeWidth="1.4"/>
        <circle cx="104" cy="35" r="10" fill={glow('trim')}/>
        <path d="M99 32Q100 29 104 29" stroke="white" opacity=".7" strokeWidth="3" strokeLinecap="round"/>
        {n===24 ? <path d="M41 43A9 9 0 1 0 50 56A9 9 0 0 1 41 43" fill={gold}/> :
          <path d="M39 41L42 49L50 51L42 54L39 62L36 54L28 51L36 49Z" fill={trim===gold ? red : '#ffca55'} stroke="#8c4c21" strokeWidth="1"/>}
      </g>
      </g>
    </svg>
  )
}
