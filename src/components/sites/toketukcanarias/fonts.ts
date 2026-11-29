import localFont from "next/font/local";

// Fonts self-hosted from the source site (variable woff2, latin subset).
export const manrope = localFont({
  src: "../../../../public/sites/toketukcanarias/fonts/manrope.woff2",
  weight: "200 800",
  variable: "--tk-font-manrope",
  display: "swap",
});
export const roboto = localFont({
  src: "../../../../public/sites/toketukcanarias/fonts/roboto.woff2",
  weight: "100 900",
  variable: "--tk-font-roboto",
  display: "swap",
});
export const anton = localFont({
  src: "../../../../public/sites/toketukcanarias/fonts/anton.woff2",
  weight: "400",
  variable: "--tk-font-anton",
  display: "swap",
});
