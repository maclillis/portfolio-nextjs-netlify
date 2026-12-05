import { useMemo } from 'react';

const pushClick = (buttonName) => {
  if (window.dataLayer) {
    window.dataLayer.push({
      event: 'button_click',
      button_name: buttonName,
    });
  }
};

// Hooks can't be called in a loop, so build all handlers in one memo instead.
const useGTMClickHandlers = (buttonNames) => {
  const key = buttonNames.join('|');
  return useMemo(
    () => Object.fromEntries(key.split('|').map((name) => [name, () => pushClick(name)])),
    [key]
  );
};

export default useGTMClickHandlers;
