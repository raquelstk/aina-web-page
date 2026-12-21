// Genera el HTML de la página en cada idioma al preparar la web (npm run build),
// para que los buscadores reciban el contenido sin tener que ejecutar JavaScript.
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';
import { I18nProvider } from './i18n';
import { getSiteContent, type Locale } from './config';

export function render(locale: Locale) {
  return renderToString(
    <StrictMode>
      <I18nProvider initialLocale={locale}>
        <App />
      </I18nProvider>
    </StrictMode>,
  );
}

export function getSiteConfig(locale: Locale) {
  return getSiteContent(locale).siteConfig;
}
