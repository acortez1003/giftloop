import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import MyLists from './pages/MyLists';
import ViewList from './pages/ViewList';
import ViewGroup from './pages/ViewGroup';

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<MyLists />} />
        <Route path="/lists/:token" element={<ViewList />} />
        <Route path="/groups/:token" element={<ViewGroup />} />
      </Route>
    </Routes>
  );
}

export default App;