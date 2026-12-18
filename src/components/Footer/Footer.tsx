import Link from 'next/link';
import VinkIcon from '../VinkIcon/VinkIcon';

interface FooterProps {
  position?: 'bottom' | 'top';
}

function Footer({ position = 'bottom' }: FooterProps) {
  return (
    <nav
      className={`w-full ${
        position === 'bottom' ? 'hidden' : 'fixed top-0 z-50 border-b border-white/10 bg-ink-950/75 backdrop-blur-xl'
      }`}
    >
      <div className="px-2 mx-auto max-w-7xl sm:px-6 lg:px-8">
        <div
          className={`relative flex items-center h-16 m-2 ${
            position === 'bottom' ? 'justify-center' : 'justify-start'
          }`}
        >
          <div className="flex justify-start">
            <div className="flex items-center shrink-0">
              <Link href="/" className="block w-auto h-10">
                <VinkIcon className="drop-shadow-2xl" height={40} width={120} text logo />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Footer;
