import Image from "next/image";
import Link from "next/link";
import "./toketuk.css";
import type { CSSProperties } from "react";
import { imageUrl } from "@/lib/images";
import { A, legalLinks } from "./data";
import { anton, manrope, roboto } from "./fonts";
import { ConsentProvider, CookieSettingsLink } from "./Consent";
import { FooterMenu } from "./FooterMenu";
import { Header } from "./Header";
import { LazyBackgrounds } from "./LazyBackgrounds";

/** Header + footer shared by every toketukcanarias.com page. */
const img = (file: string, width: number) => `url("${imageUrl(`${A}/images/${file}`, width)}")`;

/** Background images used from CSS (desktop + mobile sizes), resolved with the base path. */
const imageVars = {
  "--tk-img-hero": img("hero.jpg", 1920),
  // Phones only show a central strip of the hero: a pre-cropped file keeps full detail at a fraction of the weight.
  "--tk-img-hero-m": img("hero-mobile.jpg", 384),
  "--tk-img-electric": img("electric-bg.jpg", 1920),
  "--tk-img-electric-m": img("electric-bg.jpg", 1280),
  "--tk-img-office": img("office.jpg", 1920),
  "--tk-img-office-m": img("office-mobile.jpg", 1280),
  "--tk-img-split": img("gallery-6.jpg", 960),
  "--tk-img-split-m": img("gallery-6.jpg", 640),
} as CSSProperties;

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className={`tk ${manrope.variable} ${roboto.variable} ${anton.variable}`} style={imageVars}>
      <ConsentProvider>
      <Header />
      <LazyBackgrounds />
      <main>{children}</main>
      <footer>
        <section className="tk-split">
          <div className="tk-split__text">
            <h6 className="tk-split__eyebrow">
              Descubre Tenerife &amp; GRAN CANARIA <span aria-hidden="true">🌴</span>
            </h6>
            <h3 className="tk-split__title">Las islas canarias - con mil paisajes y un alma única.</h3>
            <Link prefetch={false} className="tk-split__link" href="/tours/">
              Reservar Online ⟶
            </Link>
          </div>
          <div className="tk-split__img" data-lazy-bg role="img" aria-label="Flota de tuk tuks eléctricos" />
        </section>

        <div className="tk-footer">
          <Link prefetch={false} className="tk-footer__logo" href="/" aria-label="Toke Tuk Canarias">
            <Image src={`${A}/images/logo.png`} alt="" width={675} height={225} sizes="(max-width: 767px) 302px, 276px" />
          </Link>
          <div>
            <h4>Contacto</h4>
            <p className="tk-footer__text">
              Calle Bethencourt y Molina 1. Centro Comercial Nuestra Señora de Africa Local 57 38003 S/C de Tenerife –
              ESPAÑA
              <br />
              Teléfono: <a href="tel:+34671403758">+34 671 40 37 58</a>
            </p>
          </div>
          <div>
            <h4>toke tuk canarias</h4>
            <FooterMenu />
          </div>
          <div>
            <h4>Legal</h4>
            <ul className="tk-footer__links">
              {legalLinks.map((l) => (
                <li key={l.href}>
                  <Link prefetch={false} href={l.href}>{l.label}</Link>
                </li>
              ))}
              <li>
                <CookieSettingsLink />
              </li>
            </ul>
          </div>
        </div>
        <div className="tk-footer__bottom">Toke Tuk Canarias © 2026 – Todos los derechos reservados</div>
      </footer>
      </ConsentProvider>
    </div>
  );
}
