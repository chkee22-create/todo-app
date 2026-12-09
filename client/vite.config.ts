/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // 프론트에서 /api 로 보내는 요청을 백엔드(3000번 포트)로 넘겨 줍니다.
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
  test: {
    environment: 'jsdom', // 브라우저 흉내를 내는 가짜 환경에서 테스트
    setupFiles: ['./src/setupTests.ts'],
  },
});
