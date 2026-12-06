/** Marshals' flags. Used for results (chequered), errors (red) and caveats (yellow). */
export default function Flag({ kind, size = 28 }: { kind: 'chequered' | 'red' | 'yellow' | 'green'; size?: number }) {
  const h = (size * 20) / 28
  if (kind === 'chequered') {
    const cells = []
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) cells.push((r + c) % 2 === 0)
    return (
      <svg width={size} height={h} viewBox="0 0 28 20" role="img" aria-label="Chequered flag">
        <g transform="skewY(-6) translate(0 3)">
          {cells.map((dark, i) => (
            <rect key={i} x={(i % 6) * 4.4 + 0.6} y={Math.floor(i / 6) * 4.2} width="4.4" height="4.2" fill={dark ? '#111' : '#fff'} />
          ))}
        </g>
        <rect x="0" y="0" width="1.6" height="20" fill="#9aa0a6" />
      </svg>
    )
  }
  const fill = { red: '#E10600', yellow: '#FFD12E', green: '#2DD36F' }[kind]
  return (
    <svg width={size} height={h} viewBox="0 0 28 20" role="img" aria-label={`${kind} flag`}>
      <path d="M2 2 C8 0 14 5 26 2 L26 16 C14 19 8 14 2 17 Z" fill={fill} />
      <rect x="0" y="0" width="1.8" height="20" fill="#9aa0a6" />
    </svg>
  )
}
