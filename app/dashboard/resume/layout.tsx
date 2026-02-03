import { Lato, Roboto, EB_Garamond, Montserrat, Merriweather, Playfair_Display, Source_Sans_3, IBM_Plex_Sans } from 'next/font/google';

// Professional resume fonts - Scoped to Resume Builder
const lato = Lato({
    subsets: ['latin'],
    weight: ['400', '700'],
    variable: '--font-lato',
    display: 'swap',
});

const roboto = Roboto({
    subsets: ['latin'],
    weight: ['400', '500', '700'],
    variable: '--font-roboto',
    display: 'swap',
});

const garamond = EB_Garamond({
    subsets: ['latin'],
    variable: '--font-garamond',
    display: 'swap',
});

const montserrat = Montserrat({
    subsets: ['latin'],
    variable: '--font-montserrat',
    display: 'swap',
});

// Corporate Fonts
const merriweather = Merriweather({
    subsets: ['latin'],
    weight: ['300', '400', '700', '900'],
    variable: '--font-merriweather',
    display: 'swap',
});

const playfair = Playfair_Display({
    subsets: ['latin'],
    variable: '--font-playfair',
    display: 'swap',
});

const sourceSans = Source_Sans_3({
    subsets: ['latin'],
    variable: '--font-source-sans',
    display: 'swap',
});

const ibmPlex = IBM_Plex_Sans({
    subsets: ['latin'],
    weight: ['300', '400', '500', '700'],
    variable: '--font-ibm-plex',
    display: 'swap',
});

export default function ResumeLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className={`${lato.variable} ${roboto.variable} ${garamond.variable} ${montserrat.variable} ${merriweather.variable} ${playfair.variable} ${sourceSans.variable} ${ibmPlex.variable}`}>
            {children}
        </div>
    );
}
