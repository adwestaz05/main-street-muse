import BusinessPage from './business/[slug]';

// Shell for business slugs created after the last build: prerendered
// pages cover every slug known at build time, and
// functions/business/[slug].js serves this shell (which loads live data
// client-side from the URL slug) only when no prerendered file exists.
// A literal '[slug]' getStaticPaths entry conflicts with the dynamic
// route itself, hence this separate route. robots.txt disallows
// /business-shell/ itself; the business URLs it serves are unaffected.
export default function BusinessShell() {
  return <BusinessPage />;
}
