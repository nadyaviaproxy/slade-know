import './globals.css';

export const metadata = {
  title: 'slade/know',
  description: 'Interactive knowledge base prototype for slade/know',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
