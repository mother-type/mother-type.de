import '../css/components/ColorPicker.css';

const SWATCHES = [
  { id: 'default', label: 'Default Ink', value: 'var(--ink)', preview: 'var(--ink)' },
  { id: 'green', label: 'Green', value: '#00D03B', preview: '#00D03B' },
  { id: 'red', label: 'Red', value: '#FF4141', preview: '#FF4141' },
  { id: 'blue', label: 'Blue', value: '#6066FF', preview: '#6066FF' },
  { id: 'periwinkle', label: 'Periwinkle', value: '#9DBEFF', preview: '#9DBEFF' },
];

function ColorPicker({ onColorChange, selectedColor, text }) {
  return (
    <div className="ColorPicker__field">
      {text && <span className="ColorPicker__label">{text}</span>}
      <div className="ColorPicker" role="group" aria-label={text || 'Text color'}>
        {SWATCHES.map((swatch) => {
          const isSelected = selectedColor === swatch.value;
          return (
            <button
              key={swatch.id}
              type="button"
              title={swatch.label}
              aria-label={swatch.label}
              aria-pressed={isSelected}
              className={`ColorPicker__option${isSelected ? ' is-selected' : ''}`}
              style={{ backgroundColor: swatch.preview }}
              onClick={() => onColorChange(swatch.value)}
            />
          );
        })}
      </div>
    </div>
  );
}

export default ColorPicker;
