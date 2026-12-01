const { withAppBuildGradle } = require('@expo/config-plugins');

const cmakePathLimitArgument = 'arguments "-DCMAKE_OBJECT_PATH_MAX=240"';

module.exports = function withWindowsCmakePathLimit(config) {
  return withAppBuildGradle(config, (config) => {
    let contents = config.modResults.contents;

    if (contents.includes(cmakePathLimitArgument)) {
      return config;
    }

    const defaultConfigPattern = /(defaultConfig\s*\{)/;
    if (!defaultConfigPattern.test(contents)) {
      throw new Error('Could not find defaultConfig in android/app/build.gradle.');
    }

    contents = contents.replace(
      defaultConfigPattern,
      `$1\n        externalNativeBuild {\n            cmake {\n                ${cmakePathLimitArgument}\n            }\n        }`,
    );
    config.modResults.contents = contents;
    return config;
  });
};
