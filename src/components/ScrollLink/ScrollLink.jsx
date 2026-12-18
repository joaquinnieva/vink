'use client';

function ScrollLink({ to, offset = 0, className, children, ...props }) {
  const handleClick = (event) => {
    event.preventDefault();
    const target = document.getElementById(to);
    if (!target) {
      return;
    }
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
    window.history.replaceState(null, '', `#${to}`);
  };

  return (
    <a href={`#${to}`} onClick={handleClick} className={className} {...props}>
      {children}
    </a>
  );
}

export default ScrollLink;
