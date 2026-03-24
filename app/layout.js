import './globals.css';
import AuthWrapper from './auth-wrapper';

export const metadata = {
  title: 'Práctica de Machine Learning - Clase Virtual',
  description: 'Aprende los fundamentos del machine learning de forma interactiva y práctica.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>
        <AuthWrapper>{children}</AuthWrapper>
      </body>
    </html>
  );
}
