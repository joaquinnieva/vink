/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect } from 'react';
import localAuth from '../functions/localAuth';
import useAuthStore from '../store/authStore';
import Router from './router';

function App() {
  const login = useAuthStore((state) => state.login);
  const stateLocalstorage = () => {
    const localstorage = localAuth();
    if (localstorage) {
      const data = JSON.parse(localstorage);
      login(data);
    }
  };
  useEffect(() => {
    stateLocalstorage();
  }, []);
  return <Router />;
}

export default App;
