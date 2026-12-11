import "./globals.css";

export const metadata = { title: "WhatsPro - WhatsApp Business Automation", description: "Automate customer replies, bookings and broadcasts on WhatsApp." };

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: "try{document.documentElement.dataset.theme=localStorage.theme||''}catch(e){}" }} /></head>
      <body>{children}</body>
    </html>
  );
}
