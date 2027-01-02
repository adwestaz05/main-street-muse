import { Html, Head, Main, NextScript } from 'next/document';

// lang="en" on every page (towns are US + St Andrews, Scotland — both
// English; og:locale carries the en_US / en_GB distinction per page).
export default function Document() {
  return (
    <Html lang="en">
      <Head />
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
