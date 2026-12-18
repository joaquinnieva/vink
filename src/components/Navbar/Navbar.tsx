'use client';

import { Dropdown, Label } from '@heroui/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type Key } from 'react';
import { LOGIN, LOGOUT, PROFILE, REGISTER, SAMPLE_IMAGE } from '../../data/constants';
import localAuth from '../../functions/localAuth';
import useAuthStore from '../../store/authStore';
import VinkIcon from '../VinkIcon/VinkIcon';
import './Navbar.css';

interface NavbarProps {
  top?: boolean;
  home?: boolean;
}

function Navbar({ top, home }: NavbarProps) {
  const user = useAuthStore((state) => state.session);
  const logout = useAuthStore((state) => state.logout);
  const router = useRouter();
  const [imageError, setImageError] = useState(false);

  const logoutButton = () => {
    logout();
    localAuth('logout');
  };

  const handleAction = (key: Key) => {
    if (key === 'profile' && user) {
      router.push(`/user/${user.username}`);
    } else if (key === 'logout') {
      logoutButton();
    }
  };

  const navIsHome = 'fixed top-0 z-50 w-full border-b border-white/10 bg-ink-950/75 backdrop-blur-xl';
  const navIsProfile =
    'fixed bottom-0 z-50 w-full border-t border-white/10 bg-ink-950/80 backdrop-blur-xl';

  useEffect(() => {
    setImageError(false);
  }, [user ? user.image : undefined]);

  return (
    <nav className={home ? navIsHome : navIsProfile}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative flex h-16 items-center justify-between">
          <div className="flex justify-start">
            <div className="flex shrink-0 items-center">
              <Link href="/" className="block h-10 w-auto md:hidden">
                <VinkIcon height={40} width={120} />
              </Link>
              <Link href="/" className="hidden h-9 w-auto md:block">
                <VinkIcon height={40} width={130} />
              </Link>
            </div>
          </div>
          <div className="flex items-center">
            {user ? (
              <Dropdown>
                <Dropdown.Trigger className="h-9 w-9 min-w-9 overflow-hidden rounded-full border-2 border-vink-400/60 bg-ink-800 p-0 focus:outline-hidden focus:ring-2 focus:ring-vink-300/70 focus:ring-offset-2 focus:ring-offset-ink-950">
                  {user.image && user.image !== SAMPLE_IMAGE && !imageError ? (
                    <img
                      className="h-full w-full rounded-full object-cover"
                      src={user.image}
                      alt="perfil"
                      onError={() => setImageError(true)}
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center bg-linear-to-br from-vink-500 to-secondary-600 text-sm font-bold text-white">
                      {(user.name || user.username || 'V').charAt(0).toUpperCase()}
                    </span>
                  )}
                </Dropdown.Trigger>
                <Dropdown.Popover
                  className="w-48 rounded-2xl border border-white/10 bg-ink-800 p-1 text-vink-100 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)]"
                  placement={top ? 'bottom end' : 'top end'}
                >
                  <Dropdown.Menu onAction={handleAction}>
                    <Dropdown.Item id="profile" textValue={PROFILE}>
                      <Label>{PROFILE}</Label>
                    </Dropdown.Item>
                    <Dropdown.Item id="logout" textValue={LOGOUT}>
                      <Label>{LOGOUT}</Label>
                    </Dropdown.Item>
                  </Dropdown.Menu>
                </Dropdown.Popover>
              </Dropdown>
            ) : (
              <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/5 p-1.5">
                <Link
                  href="/login"
                  className="rounded-full bg-vink-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-vink-500"
                >
                  {LOGIN}
                </Link>
                <Link
                  href="/register"
                  className="hidden rounded-full px-5 py-2 text-sm font-semibold text-vink-100 transition hover:bg-white/10 sm:block"
                >
                  {REGISTER}
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
