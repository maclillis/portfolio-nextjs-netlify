// src/app/layout.js
import React from 'react';
import '/styles/globals.scss'; // Ensure you have a global CSS file or adjust accordingly

export const metadata = {
  title: 'Marcus Liljehammar - Webbutvecklare & UX/UI Designer',
};

export default function RootLayout({ children }) {
  return (
    <html lang="sv">
      <body>{children}</body>
    </html>
  );
}