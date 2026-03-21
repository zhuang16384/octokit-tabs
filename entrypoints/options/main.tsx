import { render } from 'preact';
import App from './App.tsx';
import '@/entrypoints/popup/style.css'; // Reuse existing styles

render(<App />, document.getElementById('root')!);
