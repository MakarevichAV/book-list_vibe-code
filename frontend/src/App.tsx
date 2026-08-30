import { Route, Routes } from 'react-router-dom';
import { ListPage } from './routes/ListPage';
import { AddBookPage } from './routes/AddBookPage';

export function App() {
  return (
    <Routes>
      <Route path="/" element={<ListPage />} />
      <Route path="/add" element={<AddBookPage />} />
    </Routes>
  );
}
