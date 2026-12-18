interface ToastProps {
  msg: string;
  action: () => void;
}

function Toast({ msg, action }: ToastProps) {
  return (
    <div
      className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-2xl border border-vink-400/25 bg-ink-800/95 p-4 text-vink-100 shadow-[0_20px_60px_-20px_rgba(139,92,246,0.75)] backdrop-blur-xl"
      role="alert"
    >
      <div className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-vink-500/15 text-vink-300">
        <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
          <path
            fillRule="evenodd"
            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
            clipRule="evenodd"
          />
        </svg>
      </div>
      <div className="text-sm font-medium">{msg}</div>
      <button
        onClick={action}
        type="button"
        className="ml-auto inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-vink-200/60 transition hover:bg-white/10 hover:text-white"
      >
        <span className="sr-only">Close</span>
        <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
          <path
            fillRule="evenodd"
            d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
            clipRule="evenodd"
          />
        </svg>
      </button>
    </div>
  );
}

export default Toast;
