'use client';

/* eslint-disable react-hooks/exhaustive-deps */
import { Share2 } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import Popup from 'reactjs-popup';
import 'reactjs-popup/dist/index.css';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';
import CopyIcon from '@/src/components/CopyIcon/CopyIcon';
import Editicon from '@/src/components/EditIcon/EditIcon';
import FormEdit from '@/src/components/Form/Form';
import Loader from '@/src/components/Loader/Loader';
import Navbar from '@/src/components/Navbar/Navbar';
import Toast from '@/src/components/Toast/Toast';
import VinkIcon from '@/src/components/VinkIcon/VinkIcon';
import { COPY_SUCCESS, EDIT_PROFILE, IN_LOAD, SAMPLE_BG, SAMPLE_IMAGE } from '@/src/data/constants';
import { getUser } from '@/src/functions/apiService';
import { getProfileTheme } from '@/src/functions/profileTheme';
import useAuthStore from '@/src/store/authStore';
import type { UserLink, UserProfile } from '@/src/types/user';
import './profile.css';

interface ProfileViewProps {
  username: string;
}

const ProfileView = ({ username }: ProfileViewProps) => {
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [backgroundError, setBackgroundError] = useState(false);
  const userLogged = useAuthStore((state) => state.session);
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<UserProfile | null>(null);
  const fetchedUsernameRef = useRef<string | null>(null);
  const requestIdRef = useRef(0);
  const mountedRef = useRef(true);
  const userOptions = user?.options?.[0];
  const profileTheme = getProfileTheme(userOptions);
  const imageSrc = user?.image && user.image !== SAMPLE_IMAGE ? user.image : '';
  const backgroundSrc =
    user?.background && user.background !== SAMPLE_BG ? user.background : '';

  const getDataUser = async () => {
    const requestId = ++requestIdRef.current;
    setUser(null);
    setImageError(false);
    setBackgroundError(false);
    setLoading(true);
    const res = await getUser(username);
    if (!mountedRef.current || requestId !== requestIdRef.current) {
      return;
    }
    const userInfo = res?.[0];
    if (userInfo) {
      setUser(userInfo);
      setLoading(false);
    } else {
      router.replace('/');
    }
  };

  const handleCopy = (link: UserLink) => {
    navigator.clipboard.writeText(link.link);
    setNotification(true);
    setTimeout(() => {
      setNotification(false);
    }, 3500);
  };

  const handleCopyProfile = () => {
    navigator.clipboard.writeText(`https://vink.vercel.app${pathname}`);
    setNotification(true);
    setTimeout(() => {
      setNotification(false);
    }, 3500);
  };

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (fetchedUsernameRef.current === username) {
      return;
    }
    fetchedUsernameRef.current = username;
    getDataUser();
  }, [username]);

  return (
    <section
      className="relative min-h-screen w-full overflow-x-hidden"
      style={{ background: profileTheme.color }}
    >
      {/* Loader */}
      {loading && (
        <div className="flex min-h-screen items-center justify-center gap-3 text-vink-100">
          <Loader className="h-9 w-9 text-vink-300" />
          <span className="text-sm font-medium">{IN_LOAD}</span>
        </div>
      )}

      {/* Noti */}
      {notification && (
        <div className="fixed left-1/2 top-5 z-60 flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 justify-center">
          <Toast msg={COPY_SUCCESS} action={() => setNotification(false)} />
        </div>
      )}

      {user && (
        <div className="flex w-full justify-center">
          <div
            className={`relative w-full ${userLogged ? 'min-h-screen pb-24' : 'min-h-screen'}`}
            style={{ background: profileTheme.color }}
          >
            {/* Background */}
            <div className="relative h-48 w-full overflow-hidden sm:h-56">
              {backgroundSrc && !backgroundError ? (
                <img
                  className="h-full w-full object-cover"
                  src={backgroundSrc}
                  alt={`Portada de ${user.name || user.username}`}
                  onError={() => setBackgroundError(true)}
                />
              ) : (
                <div className="relative h-full w-full bg-linear-to-br from-vink-800 via-ink-800 to-secondary-800">
                  <div className="absolute -left-10 top-0 h-48 w-48 rounded-full bg-vink-400/20 blur-3xl" />
                  <div className="absolute right-10 top-4 h-40 w-40 rounded-full bg-secondary-500/20 blur-3xl" />
                  <div className="absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-black/35 to-transparent" />
                </div>
              )}
            </div>

            <div className="mx-auto w-full max-w-3xl px-5 sm:px-8">
              {/* Profile Photo and button */}
              <header className="relative -mt-12 flex flex-col sm:-mt-14">
                {userLogged && user.username === userLogged.username && (
                  <Popup
                    trigger={
                      <button
                        type="button"
                        className="absolute right-0 top-0 z-10 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-ink-950/55 px-4 py-2 text-xs font-semibold text-white shadow-lg backdrop-blur-md transition hover:border-vink-300/50 hover:bg-vink-600/80 sm:text-sm"
                      >
                        {EDIT_PROFILE}
                        <Editicon />
                      </button>
                    }
                    modal
                    nested
                  >
                    {((close: () => void) => (
                      <div className="modal">
                        <FormEdit data={user} close={close} onSaved={getDataUser} />
                      </div>
                    )) as unknown as ReactNode}
                  </Popup>
                )}

                <div
                  style={{ background: profileTheme.color }}
                  className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-ink-950/80 p-1 shadow-[0_18px_45px_-15px_rgba(0,0,0,0.7)] sm:h-28 sm:w-28"
                >
                  {imageSrc && !imageError ? (
                    <img
                      style={{ background: profileTheme.color }}
                      className="h-full w-full rounded-full object-cover"
                      src={imageSrc}
                      alt={user.name || user.username}
                      onError={() => setImageError(true)}
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center rounded-full bg-linear-to-br from-vink-500 to-secondary-600 text-3xl font-bold text-white">
                      {(user.name || user.username || 'V').charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>

                {/* Name */}
                <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
                  <p
                    style={{ color: profileTheme.textColor }}
                    className="text-2xl font-bold tracking-tight sm:text-3xl"
                  >
                    {user.name || user.username}
                  </p>
                  <p
                    style={{ color: profileTheme.textColor, opacity: 0.6 }}
                    className="text-base sm:text-lg"
                  >
                    @{user.username}
                  </p>
                  <button
                    type="button"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/10 text-vink-100 backdrop-blur transition hover:bg-white/20"
                    onClick={handleCopyProfile}
                    aria-label="Copiar enlace del perfil"
                  >
                    <Share2 className="h-5 w-5" />
                  </button>
                </div>
              </header>

              {/* Descripcion */}
              {user.description && (
                <div
                  className="markdown mt-8"
                  style={{ color: profileTheme.textColor }}
                >
                  <ReactMarkdown
                    rehypePlugins={[rehypeRaw]}
                    remarkPlugins={[remarkGfm]}
                  >
                    {user.description}
                  </ReactMarkdown>
                </div>
              )}

              {/* Links */}
              <div className={user.description ? 'mt-8' : 'mt-6'}>
                <div className="flex flex-col gap-3">
                  {user.links?.map((link, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <a
                        href={link.link}
                        rel="noreferrer"
                        target="_blank"
                        className={`flex-1 px-5 py-3 text-center font-medium shadow-[0_10px_30px_-15px_rgba(0,0,0,0.5)] transition hover:-translate-y-0.5 hover:brightness-110 ${
                          profileTheme.buttonRadius
                        }`}
                        style={{
                          background: profileTheme.buttonColor,
                          color: profileTheme.buttonText,
                        }}
                      >
                        {link.title}
                      </a>
                      <button
                        type="button"
                        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 backdrop-blur transition hover:bg-white/20"
                        style={{ color: profileTheme.textColor }}
                        onClick={() => handleCopy(link)}
                        aria-label={`Copiar enlace ${link.title}`}
                      >
                        <CopyIcon className="h-5 w-5 text-current" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {userLogged ? (
        <Navbar />
      ) : (
        <div className="relative flex w-full justify-center pb-6">
          <Link
            href="/"
            className="inline-flex h-auto w-auto items-center justify-center rounded-full border border-white/10 bg-ink-950/40 px-5 py-2 backdrop-blur-sm transition hover:bg-ink-950/60"
          >
            <VinkIcon
              colour={profileTheme.textColor}
              className="my-2 drop-shadow-2xl"
              height={40}
              width={120}
            />
          </Link>
        </div>
      )}
    </section>
  );
};

export default ProfileView;
