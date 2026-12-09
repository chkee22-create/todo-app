// toBeInTheDocument() 같은 화면 검사용 함수를 추가하고, 테스트마다 화면을 정리합니다.
import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

afterEach(() => {
  cleanup();
});
