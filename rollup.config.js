import typescript from '@rollup/plugin-typescript';
import resolve from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import terser from '@rollup/plugin-terser';

const production = process.env.NODE_ENV === 'production';

export default [
  // ESM build
  {
    input: 'src/index.ts',
    output: {
      file: 'dist/urlify.esm.js',
      format: 'es',
      sourcemap: true
    },
    plugins: [
      resolve(),
      commonjs(),
      typescript({ tsconfig: './tsconfig.json' }),
      production && terser()
    ].filter(Boolean)
  },
  // CJS build
  {
    input: 'src/index.ts',
    output: {
      file: 'dist/urlify.cjs.js',
      format: 'cjs',
      sourcemap: true,
      exports: 'named'
    },
    plugins: [
      resolve(),
      commonjs(),
      typescript({ tsconfig: './tsconfig.json' }),
      production && terser()
    ].filter(Boolean)
  },
  // UMD build
  {
    input: 'src/index.ts',
    output: {
      file: 'dist/urlify.umd.js',
      format: 'umd',
      name: 'URLify',
      exports: 'named',
      sourcemap: true
    },
    plugins: [
      resolve(),
      commonjs(),
      typescript({ tsconfig: './tsconfig.json' }),
      production && terser()
    ].filter(Boolean)
  }
];
