import { useEffect } from 'react';

const setMeta = (attribute, key, content, changes) => {
  if (!content) {
    return;
  }
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`);
  const created = !element;
  if (created) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  const previousContent = created ? null : element.getAttribute('content');
  element.setAttribute('content', content);
  changes.push({ element, created, previousContent });
};

function Meta({ title, description, image, url }) {
  useEffect(() => {
    const previousTitle = document.title;
    const changes = [];

    if (title) {
      document.title = title;
    }
    setMeta('name', 'description', description, changes);
    setMeta('property', 'og:image', image, changes);
    setMeta('property', 'og:url', url, changes);

    return () => {
      document.title = previousTitle;
      changes.forEach(({ element, created, previousContent }) => {
        if (created) {
          element.remove();
        } else if (previousContent === null) {
          element.removeAttribute('content');
        } else {
          element.setAttribute('content', previousContent);
        }
      });
    };
  }, [title, description, image, url]);

  return null;
}

export default Meta;
