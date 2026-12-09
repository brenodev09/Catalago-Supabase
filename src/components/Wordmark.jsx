import { Link } from 'react-router-dom';
import { store } from '../mocks/store';

export default function Wordmark({ className, onClick }) {
  const [name, ...signature] = store.name.split(' ');

  return (
    <Link to="/" className={className} onClick={onClick}>
      {name} <em>{signature.join(' ')}</em>
    </Link>
  );
}
