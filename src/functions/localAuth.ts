import type { AuthSession } from '@/src/types/user';

function localAuth(option: 'login', info: AuthSession): void;
function localAuth(option: 'logout'): void;
function localAuth(): string | null;
function localAuth(option?: 'login' | 'logout', info?: AuthSession): string | null | void {
  if (typeof window === 'undefined') {
    return null;
  }
  if (option === 'login' && info) {
    localStorage.setItem('sesion', JSON.stringify(info));
    return;
  } else if (option === 'logout') {
    localStorage.removeItem('sesion');
    return;
  } else {
    return localStorage.getItem('sesion');
  }
}

export default localAuth;
