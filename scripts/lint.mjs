// Lints the app's JavaScript as the browser runs it: every file in src/js joined into one script, so a
// name used in one file and declared in another is checked properly. Problems are reported against the
// source file and line they came from.
import { ESLint } from 'eslint';
import js from '@eslint/js';
import globals from 'globals';
import { build } from './build.mjs';

const { js: code, map } = build();
const eslint = new ESLint({
  overrideConfigFile: true,
  overrideConfig: [js.configs.recommended, {
    languageOptions: {
      ecmaVersion: 2024, sourceType: 'script',
      globals: { ...globals.browser, claude: 'readonly' }   // window.claude exists when KC runs inside a Claude window
    },
    rules: {
      // the code relies on these on purpose: `catch(e){}` around optional browser features, and `x==null`
      'no-empty': ['error', { allowEmptyCatch: true }],
      'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none', varsIgnorePattern: '^_' }],
      'no-shadow-restricted-names': 'error',
      'no-self-compare': 'error',
      'no-template-curly-in-string': 'error',
      'no-unmodified-loop-condition': 'error',
      'no-use-before-define': ['error', { functions: false, classes: true, variables: false }],
      eqeqeq: ['error', 'smart']
    }
  }]
});
const [res] = await eslint.lintText(code, { filePath: 'app.js' });
const where = l => { const m = map.find(x => l >= x.from && l <= x.to); return m ? `${m.file}:${l - m.from + 1}` : `app.js:${l}`; };
for (const m of res.messages) console.log(`${where(m.line)}:${m.column}  ${m.severity === 2 ? 'error' : 'warn '}  ${m.message}  (${m.ruleId || 'parse'})`);
console.log(res.messages.length ? `${res.errorCount} error(s), ${res.warningCount} warning(s)` : 'No lint problems');
process.exit(res.errorCount ? 1 : 0);
