// Signs Android release builds with the Play upload key when its Gradle properties are set
// (SCROLLAYAH_UPLOAD_STORE_FILE, _KEY_ALIAS, _STORE_PASSWORD, _KEY_PASSWORD in ~/.gradle/gradle.properties);
// otherwise release builds keep the debug key, as before.
const { withAppBuildGradle } = require('expo/config-plugins');

const RELEASE_CONFIG = `
        release {
            if (project.hasProperty('SCROLLAYAH_UPLOAD_STORE_FILE')) {
                storeFile file(SCROLLAYAH_UPLOAD_STORE_FILE)
                storePassword SCROLLAYAH_UPLOAD_STORE_PASSWORD
                keyAlias SCROLLAYAH_UPLOAD_KEY_ALIAS
                keyPassword SCROLLAYAH_UPLOAD_KEY_PASSWORD
            }
        }`;

module.exports = function withAndroidReleaseSigning(config) {
  return withAppBuildGradle(config, (cfg) => {
    let src = cfg.modResults.contents;
    if (!src.includes('SCROLLAYAH_UPLOAD_STORE_FILE')) {
      src = src.replace(/signingConfigs \{\n(\s*)debug \{/, (m) => m.replace('signingConfigs {', `signingConfigs {${RELEASE_CONFIG}`));
      src = src.replace(
        /(release \{\n\s*\/\/ Caution![^\n]*\n\s*\/\/ see[^\n]*\n\s*)signingConfig signingConfigs\.debug/,
        "$1signingConfig project.hasProperty('SCROLLAYAH_UPLOAD_STORE_FILE') ? signingConfigs.release : signingConfigs.debug",
      );
    }
    cfg.modResults.contents = src;
    return cfg;
  });
};
