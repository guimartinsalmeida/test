import axios from 'axios';
import { useAppStore } from '@/stores/useAppStore';  // Add this import


function objectToFormData(obj: any, form = new FormData(), ns = ''): FormData {
  if (obj == null) return form;
  Object.entries(obj).forEach(([key, value]) => {
    const formKey = ns ? `${ns}[${key}]` : key;
    if (value instanceof Date) {
      form.append(formKey, value.toISOString());
    } else if (value instanceof File || value instanceof Blob) {
      form.append(formKey, value, (value as File).name || 'blob');
    } else if (Array.isArray(value)) {
      value.forEach((v, i) => {
        const k = `${formKey}[${i}]`;
        if (typeof v === 'object' && v !== null && !(v instanceof File) && !(v instanceof Blob)) {
          objectToFormData(v, form, k);
        } else {
          form.append(k, v as any);
        }
      });
    } else if (typeof value === 'object' && value !== null) {
      objectToFormData(value, form, formKey);
    } else if (value !== undefined) {
      form.append(formKey, value as any);
    }
  });
  return form;
}

interface RequestOptions {
  type?: 'json' | 'formdata' | 'auto';
  headers?: Record<string, string>;
  params?: any;
}

class Api {
  private static instance: Api | null = null;
  private client: any = null;
  private baseURL = import.meta.env.VITE_API_DOMAIN;
  private timeout = parseInt(import.meta.env.VITE_API_TIME_OUT || '30000');
  private headers = {
    Accept: 'application/json',
  };

  constructor() {
    if (Api.instance) {
      return Api.instance;
    }

    this.client = axios.create({
      baseURL: this.baseURL,
      timeout: this.timeout,
      headers: this.headers,
    });

    this.initAxios();
    Api.instance = this;
  }

  private initAxios() {
    this.client.interceptors.request.use((config: any) => {
      // Aquí agregar lógica de autenticación
      return config;
    });

    this.client.interceptors.response.use(
      (response: any) => response,
      (error: any) => Promise.reject(error)
    );
  }

  async request<T>(method: string, endpoint: string, data: any = null, options: RequestOptions = {}): Promise<T | null> {
    try {
      const m = (method || 'get').toLowerCase();
      const url = endpoint;
      const {
        type = 'json',
        headers = {},
        params = undefined,
        ...rest
      } = options;

      let body = data;
      let hdrs = { ...headers };

      let resolvedType = type;
      if (resolvedType === 'auto') {
        if (data instanceof FormData) {
          resolvedType = 'formdata';
        } else if (
          data &&
          (data instanceof File ||
            data instanceof Blob ||
            (typeof data === 'object' &&
              Object.values(data).some((v) => v instanceof File || v instanceof Blob)))
        ) {
          resolvedType = 'formdata';
        } else if (data && typeof data === 'object') {
          resolvedType = 'json';
        } else {
          resolvedType = 'json';
        }
      }

      if (resolvedType === 'formdata') {
        body = data instanceof FormData ? data : objectToFormData(data || {});
        if (hdrs['Content-Type']) delete hdrs['Content-Type'];
      } else if (resolvedType === 'json') {
        hdrs = { 'Content-Type': 'application/json', ...hdrs };
      }

      // Inject token into the body if available and not a GET request
      const token = useAppStore.getState().authToken;
      console.log('🔑 Using auth token:', token);
      if (token && m !== 'get' && body != null) {
        if (body instanceof FormData) {
          body.append('token', token);
        } else if (typeof body === 'object' && body !== null) {
          body.token = token;
        }
      }

      const config = {
        method: m,
        url,
        headers: hdrs,
        params,
        ...rest,
      };

      if (m === 'get') {
        const response = await this.client.request({
          ...config,
          params: params ?? data ?? undefined,
        });
        return response.data;
      }
      if (m === 'delete') {
        const response = await this.client.delete(url, body != null ? { ...config, data: body } : config);
        return response.data;
      }

      const response = await (this.client as any)[m](url, body, config);
      return response.data;
    } catch (error: any) {
      console.error(
        `Error @ ${(method || '').toUpperCase()} ${endpoint}:`,
        error?.response?.data || error.message
      );
      return null;
    }
  }

  error(title: string, text = 'Request error') {
    console.error(`Error @ ${title}: ${text}`);
  }

  // Convenience methods (JSON by default)
  get<T>(url: string, params?: any, config: RequestOptions = {}) {
    return this.request<T>('get', url, null, { ...config, params });
  }

  delete<T>(url: string, data: any = null, config: RequestOptions = {}) {
    return this.request<T>('delete', url, data, { ...config });
  }

  post<T>(url: string, data: any, config: RequestOptions = {}) {
    return this.request<T>('post', url, data, { type: 'json', ...config });
  }

  put<T>(url: string, data: any, config: RequestOptions = {}) {
    return this.request<T>('put', url, data, { type: 'json', ...config });
  }

  patch<T>(url: string, data: any, config: RequestOptions = {}) {
    return this.request<T>('patch', url, data, { type: 'json', ...config });
  }

  // Form-data helpers
  postForm<T>(url: string, data: any, config: RequestOptions = {}) {
    return this.request<T>('post', url, data, { type: 'formdata', ...config });
  }

  upload<T>(url: string, formData: FormData, config: RequestOptions = {}) {
    return this.request<T>('post', url, formData, { type: 'formdata', ...config });
  }
}

const apiInstance = new Api();
export default apiInstance;