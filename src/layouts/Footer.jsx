import '../css/elements/grid.css';
import '../css/index.css';
import MenuItem from './MenuItem.jsx';

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <MenuItem href="/" color="black" text="Mother" logo={true} isActive={false} />
        <MenuItem href="/about" color="green" text="About" />
        <MenuItem href="mailto:itsprinterscanner@gmail.com" color="red" text="Mail" />
        <MenuItem href="https://www.are.na/printer-scanner" color="blue" text="Are.na" rightText="↗" />
        <MenuItem href="https://www.github.com/mother-type" color="gray" text="GitHub" rightText="↗" />
        <MenuItem href="https://printerscanner.net" color="black" text="Printer Scanner" rightText="↗" />
      </div>
    </footer>
  );
}

export default Footer;
