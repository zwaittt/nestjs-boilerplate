const { abvc } = require('@pixocial/eslint-config-abvc');

/** @type {import("eslint").Linter.Config[]} */
module.exports = [
  ...abvc({
    ts: true, // enables typescript
    node: true, // enables node
  }),
  {
    rules: {
      "unused-imports/no-unused-imports": "warn",

      'style/no-multiple-empty-lines': 'warn',

      'style/no-trailing-spaces': ['warn', {
        skipBlankLines: false,
      }],
    }
  }
]
