/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface User {
  id: string;
  name: string;
  email: string;
  location: string;
  memberSince: string;
  level: string;
  bio?: string;
  avatar?: string;
  country?: string;
  currency?: string;
}

export interface Asset {
  id: string;
  name: string;
  symbol: string;
  price: number;
  change24h: number;
  icon?: string;
  color?: string;
}

export interface Article {
  id: string;
  title: string;
  subtitle?: string;
  desc: string;
  label: string;
  quote?: string;
  action?: string;
  category: string;
  imageUrl?: string;
  time?: string;
}

export interface Course {
  id: string;
  title: string;
  level: string;
  modules: number;
  progress: number;
  imageUrl: string;
  color?: string;
  description?: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
}

export interface Position {
  id: string;
  asset: string;
  symbol: string;
  type: 'long' | 'short';
  size: number;
  entryPrice: number;
  actualPrice: number;
  pnl: number;
  pnlPercent: number;
}
