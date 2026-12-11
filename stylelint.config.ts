import type { Config } from 'stylelint'

export default {
  extends: ['stylelint-config-standard-scss'],
  ignoreFiles: ['dist/**'],
  rules: {
    'selector-class-pattern': [
      '^[a-z][a-z0-9]*(-[a-z0-9]+)*(__[a-z0-9]+(-[a-z0-9]+)*)?(--[a-z0-9]+(-[a-z0-9]+)*)?$',
      { message: 'Expected BEM class name' },
    ],
  },
} satisfies Config
