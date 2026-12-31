import axios from 'axios';
import { API_URL } from '../lib/constants';

export const apiClient = axios.create({
  baseURL: `${API_URL}`,
  timeout: 30000,

  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});