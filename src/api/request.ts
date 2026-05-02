import type { ApiResponse } from '@/types';

const MOCK_DELAY = 300;

function createSuccessResponse<T>(data: T): ApiResponse<T> {
  return {
    success: true,
    data,
    message: '操作成功',
    timestamp: Date.now(),
  };
}

function createErrorResponse<T>(message: string): ApiResponse<T> {
  return {
    success: false,
    data: null as T,
    message,
    timestamp: Date.now(),
  };
}

async function mockRequest<T>(
  handler: () => T | Promise<T>,
  options?: { delay?: number }
): Promise<ApiResponse<T>> {
  const delay = options?.delay ?? MOCK_DELAY;
  
  try {
    await new Promise(resolve => setTimeout(resolve, delay));
    const data = await handler();
    return createSuccessResponse(data);
  } catch (error) {
    const message = error instanceof Error ? error.message : '未知错误';
    return createErrorResponse<T>(message);
  }
}

export const request = {
  get: <T>(_url: string, handler: () => T | Promise<T>) => 
    mockRequest(handler),
  
  post: <T>(_url: string, handler: () => T | Promise<T>) => 
    mockRequest(handler),
  
  put: <T>(_url: string, handler: () => T | Promise<T>) => 
    mockRequest(handler),
  
  delete: <T>(_url: string, handler: () => T | Promise<T>) => 
    mockRequest(handler),
};

export { createSuccessResponse, createErrorResponse, mockRequest };
