import i18next from 'i18next';
import Backend from 'i18next-fs-backend';
import * as middleware from 'i18next-http-middleware';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

await i18next
    .use(Backend)
    .use(middleware.LanguageDetector)
    .init({
        fallbackLng: 'en',
        backend: {
            loadPath: path.join(__dirname, '../i18n/locales/{{lng}}/{{ns}}.json'),
        },
        ns: ['common'],
        defaultNS: 'common',
        preload: ['en', 'ur'],
        detection: { order: ['header', 'querystring', 'cookie'] },
        initImmediate: false,
    });

export const i18nMiddleware = middleware.handle(i18next);
export { i18next };
