import fs from 'fs';
import { parse } from 'acorn';

try {
  const code = fs.readFileSync('./src/features/customer/CustomerForm.jsx', 'utf8');
  parse(code, { ecmaVersion: 2022, sourceType: 'module' });
  console.log('Valid JavaScript Syntax');
} catch (e) {
  console.error(e);
}
