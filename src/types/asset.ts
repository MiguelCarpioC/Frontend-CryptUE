/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Asset {
  id: string;
  name: string;
  symbol: string;
  price: number;
  change24h: number;
  icon?: string;
  color?: string;
}
