export default function Logo({ light = false }) {
  return (
    <div className={`brand ${light ? 'brand--light' : ''}`}>
      <div className="brand-mark"><span>〰</span></div>
      <div>
        <strong>Sushiyang</strong>
        <small>すしやん</small>
      </div>
    </div>
  )
}
