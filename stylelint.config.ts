import type { Config } from 'stylelint'

export default {
  extends: ['stylelint-config-standard-scss'],
  ignoreFiles: ['dist/**'],
} satisfies Config
