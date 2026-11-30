/**
 * Karma + Jasmine para las pruebas unitarias del frontend.
 * karma-esbuild compila TypeScript/JSX al vuelo (no requiere webpack).
 * Requiere Google Chrome instalado (o definir CHROME_BIN).
 *   npm test          -> una sola corrida (CI)
 *   npm run test:watch -> modo observador
 */
module.exports = function (config) {
  config.set({
    basePath: '',
    frameworks: ['jasmine'],
    plugins: [
      require('karma-jasmine'),
      require('karma-chrome-launcher'),
      require('karma-esbuild'),
      require('karma-spec-reporter'),
    ],
    files: [{ pattern: 'src/**/*.spec.{ts,tsx}', watched: false }],
    preprocessors: { 'src/**/*.spec.{ts,tsx}': ['esbuild'] },
    esbuild: {
      target: 'es2022',
      jsx: 'automatic',
      sourcemap: 'inline',
    },
    reporters: ['spec'],
    specReporter: { suppressPassed: false, suppressSkipped: true },
    browsers: ['ChromeHeadlessCI'],
    customLaunchers: {
      ChromeHeadlessCI: { base: 'ChromeHeadless', flags: ['--no-sandbox', '--disable-gpu'] },
    },
    client: { jasmine: { random: true } },
    restartOnFileChange: true,
  });
};
