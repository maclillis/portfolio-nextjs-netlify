// The embedded Sanity Studio makes this an App Router project too, and then Next.js
// serves every 404 (also notFound from pages/) from here instead of pages/404.js.
import Link from 'next/link';

export const metadata = {
  title: '404 - Sidan hittades inte | Marcus Liljehammar - Webbutvecklare & UX/UI Designer',
  description: 'Sidan du sökte hittades inte. Antingen finns sidan inte eller så har den flyttats.',
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className="container m-auto h-full">
      <main className="w-full px-6 pt-24 pb-24 lg:max-w-5xl m-auto">
        <h1 className="page_title">Ojdå, sidan du sökte hittades inte</h1>
        <section className="policy_content px-0 lg:px-32 pt-6">
          <h2>Antingen finns inte sidan eller så har den flyttats. :(</h2>
          <p>
            Var säker på att du skrivit in rätt adress och försök igen, skulle problemet kvarstå kan du kontakta mig så kollar jag på det.{' '}
            <Link href="/kontakt">Kontaktformulär finner du på den här sidan</Link>.
          </p>
          <p>Statuskod: 404</p>
          <Link href="/">Gå tillbaka till startsidan</Link>
        </section>
      </main>
    </div>
  );
}
