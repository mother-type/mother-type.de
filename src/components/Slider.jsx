import '../css/components/Slider.css';

const Slider = ({ title, value, displayValue, onChange, step, min, max }) => (
  <div className="Slider__field">
    <div className="Slider__header">
      <label className="Slider__label">{title}</label>
      <span className="Slider__value">{displayValue ?? value}</span>
    </div>
    <div className="Slider__container">
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        step={step}
        className="Slider"
        aria-label={title}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  </div>
);

export default Slider;
