/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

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
