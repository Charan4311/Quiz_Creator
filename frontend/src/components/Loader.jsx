import '../styles/global.css';

const Loader = ({ text = 'Loading...' }) => (
  <div className="loader-overlay">
    <div className="spinner" style={{ width: 52, height: 52 }}></div>
    <p>{text}</p>
  </div>
);

export default Loader;
