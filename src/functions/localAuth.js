function localAuth(option, info) {
  if (typeof window === 'undefined') {
    return null;
  }
  if (option === 'login') {
    return localStorage.setItem('sesion', JSON.stringify(info));
  } else if (option === 'logout') {
    return localStorage.removeItem('sesion');
  } else {
    return localStorage.getItem('sesion');
  }
}
export default localAuth;
