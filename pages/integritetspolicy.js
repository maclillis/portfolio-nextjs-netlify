import React from "react";
import Header from '@components/header/Header';
import Head from 'next/head'
import Footer from '@components/footer/Footer';
import {Breadcrumbs, BreadcrumbItem, Link} from "@heroui/react";
import styles from './cookie-policy.module.scss';

export default function IntegritetsPolicy() {

    const baseURL = process.env.NEXT_PUBLIC_BASE_URL;


    return(
        <div className="container m-auto h-full">
            <Head>
                <title>Integritetspolicy | Marcus Liljehammar - Webbutvecklare & UX/UI Designer</title>
                <link rel="canonical" href={`${baseURL}/integritetspolicy/`} />
                <meta name="description" content="Denna integritetspolicy förklarar hur Jag samlar in, använder, och skyddar din information när du besöker min webbplats." />
            </Head>
            <Header />
            <main className={`${styles.blog_cookie}  w-full px-6 pt-24 flex items-start justify-start lg:max-w-5xl m-auto`}>
                <section>
                    <h1 className="page_title">Integritetspolicy</h1>

                    <Breadcrumbs separator="/" itemClasses={{separator: "px-2 text-base"}} className="py-2 breadcrumbs_wrap lg:pt-1 lg:pb-5">
                        <BreadcrumbItem>
                            <Link href="/">Hem</Link>
                        </BreadcrumbItem>
                        <BreadcrumbItem>Integritetspolicy</BreadcrumbItem>
                    </Breadcrumbs>
                </section>
                <section className="policy_content px-0 lg:px-32">
                    <h2>1. Introduktion</h2>

                    <p>Jag värnar om din integritet och skyddar dina personuppgifter. Denna integritetspolicy förklarar hur jag samlar in, använder och skyddar din information när du besöker min webbplats eller kontaktar mig via den.</p>

                    <p>Personuppgiftsansvarig är Marcus Liljehammar, som driver webbplatsen marcusliljehammar.se som privatperson.</p>

                    <p><em>Senast uppdaterad: 5 december 2026.</em></p>

                    <h2>2. Vilka uppgifter jag samlar in</h2>

                    <p>När du besöker min webbplats kan jag samla in följande typer av uppgifter:</p>

                    <ol>
                        <li><strong>Uppgifter du lämnar i kontaktformuläret:</strong> ditt namn, din e-postadress, valt ärende och ditt meddelande. Jag får bara de uppgifter du själv skriver in.</li>
                        <li><strong>Uppgifter för skydd mot spam:</strong> när du skickar kontaktformuläret används Google reCAPTCHA för att avgöra om det är en människa eller ett automatiserat program som skickar. reCAPTCHA laddas först när du skickar formuläret och kan då behandla bland annat din IP-adress och information om din webbläsare och hur du använder sidan.</li>
                        <li><strong>Tekniska uppgifter:</strong> webbplatsens servrar behandlar din IP-adress för att kunna leverera sidorna och för att begränsa hur många meddelanden som kan skickas från samma adress inom en viss tid.</li>
                        <li><strong>Automatiskt insamlad information (med ditt samtycke):</strong> jag använder Google Analytics och Hotjar för att samla in anonymiserad data om hur besökare använder min webbplats. De här cookies sätts bara om du har godkänt dem, och de hjälper mig att förstå vilka sidor som är mest och minst populära och hur besökare rör sig på webbplatsen.</li>
                    </ol>

                    <h2>3. Hur jag använder insamlade uppgifter</h2>

                    <p>Jag använder den information jag samlar in för att:</p>

                    <ol>
                        <li>Läsa, besvara och följa upp det du skriver till mig via kontaktformuläret.</li>
                        <li>Skydda kontaktformuläret mot spam och missbruk.</li>
                        <li>Förstå hur min webbplats används och förbättra din upplevelse.</li>
                        <li>Analysera besöksstatistik med hjälp av verktyg som Google Analytics.</li>
                        <li>Hantera och spåra taggar och skript på webbplatsen via Google Tag Manager.</li>
                        <li>Få insikt i användarnas beteende och förbättra användarupplevelsen genom värmekartor och sessioninspelningar med Hotjar.</li>
                    </ol>

                    <h2>4. Cookies och liknande teknologier</h2>

                    <p>Jag använder cookies och liknande teknologier för att spåra din aktivitet på min webbplats och spara vissa inställningar. Du kan välja att acceptera eller avvisa icke-nödvändiga cookies via mina <Link href="/cookie-installningar">cookie-inställningar</Link>. Läs mer om hur jag använder cookies i min <Link href="/cookie-policy">cookie-policy</Link>.</p>

                    <h2>5. Tredjepartsleverantörer</h2>

                    <p>Jag använder följande leverantörer, som behandlar uppgifter för min räkning:</p>

                    <ol>
                        <li><strong>Netlify:</strong> driftar webbplatsen och servern som tar emot kontaktformuläret.</li>
                        <li><strong>Resend:</strong> skickar meddelanden från kontaktformuläret vidare till min e-post och behandlar dem bara för att kunna leverera dem.</li>
                        <li><strong>Google (Gmail):</strong> min e-postinkorg, där meddelanden från kontaktformuläret tas emot och sparas.</li>
                        <li><strong>Google reCAPTCHA:</strong> skyddar kontaktformuläret mot spam. Användningen omfattas av Googles <Link href="https://policies.google.com/privacy" isExternal>integritetspolicy</Link> och <Link href="https://policies.google.com/terms" isExternal>användarvillkor</Link>.</li>
                        <li><strong>Slack:</strong> jag får en notis i Slack när ett nytt meddelande kommit in. Om utskicket via e-post skulle misslyckas skickas meddelandet i stället dit, så att det inte går förlorat.</li>
                        <li><strong>Google Analytics:</strong> samlar, med ditt samtycke, in anonymiserad information om hur besökare använder min webbplats.</li>
                        <li><strong>Google Tag Manager:</strong> hanterar och laddar taggar och skript på webbplatsen, till exempel Google Analytics och Hotjar.</li>
                        <li><strong>Hotjar:</strong> ger mig, med ditt samtycke, insikter om hur webbplatsen används genom värmekartor och inspelningar. Hotjar samlar in anonymiserade data.</li>
                    </ol>

                    <p>Flera av leverantörerna, bland annat Google, Resend, Netlify och Slack, är amerikanska företag, och uppgifter kan därför överföras till och behandlas i USA. Sådana överföringar sker med stöd av EU:s och USA:s ramverk för dataskydd (EU-U.S. Data Privacy Framework) eller EU-kommissionens standardavtalsklausuler.</p>

                    <h2>6. Rättslig grund för behandling</h2>

                    <p>Min behandling av dina personuppgifter baseras på:</p>

                    <ol>
                        <li><strong>Samtycke:</strong> för analys- och statistikverktyg som Google Analytics och Hotjar, som bara används om du har godkänt dem. Du kan när som helst ta tillbaka ditt samtycke via <Link href="/cookie-installningar">cookie-inställningarna</Link>.</li>
                        <li><strong>Berättigat intresse:</strong> för att kunna besvara och följa upp det du skriver till mig via kontaktformuläret, och för att skydda formuläret och webbplatsen mot spam och missbruk.</li>
                    </ol>

                    <h2>7. Dina rättigheter</h2>

                    <p>Du har rätt att:</p>

                    <ol>
                        <li>Få tillgång till dina personuppgifter som jag behandlar.</li>
                        <li>Begära rättelse av felaktiga eller ofullständiga uppgifter.</li>
                        <li>Begära radering av dina personuppgifter (”rätten att bli bortglömd”).</li>
                        <li>Begränsa behandlingen av dina personuppgifter under vissa omständigheter.</li>
                        <li>Invända mot behandlingen av dina personuppgifter.</li>
                        <li>Begära en kopia av dina personuppgifter i ett strukturerat, vanligt förekommande och maskinläsbart format (dataportabilitet).</li>
                    </ol>

                    <p>För att utöva dina rättigheter är du välkommen att kontakta mig via <Link href="/kontakt">kontaktformuläret</Link>.</p>

                    <p>Om du anser att jag behandlar dina personuppgifter felaktigt har du också rätt att lämna klagomål till Integritetsskyddsmyndigheten (<Link href="https://www.imy.se" isExternal>IMY</Link>).</p>

                    <h2>8. Lagring av uppgifter</h2>

                    <p>Meddelanden som du skickar via kontaktformuläret sparas i min e-post så länge det behövs för att besvara och följa upp din förfrågan, till exempel under ett samarbete, och raderas därefter. Notiser i Slack raderas när de inte längre behövs.</p>

                    <p>Övriga personuppgifter behåller jag så länge det är nödvändigt för de ändamål som beskrivs i denna policy, eller så länge som krävs enligt lag. Hur länge analysverktygens cookies finns kvar framgår av min <Link href="/cookie-policy">cookie-policy</Link>.</p>

                    <h2>9. Säkerhet</h2>

                    <p>Jag vidtar lämpliga tekniska och organisatoriska åtgärder för att skydda dina personuppgifter mot obehörig åtkomst, förlust, eller förstörelse.</p>

                    <h2>10. Kontaktinformation</h2>

                    <p>Om du har några frågor om denna integritetspolicy eller min behandling av dina personuppgifter är du välkommen att kontakta mig via <Link href="/kontakt">kontaktformuläret</Link>.</p>

                </section>
            </main>
            <Footer />
        </div>
    );
};