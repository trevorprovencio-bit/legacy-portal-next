// The spirit wear store. `shape` is the drawing that stands in for a product photo.
import type { StoreItem } from '../types';

const TEE = 'M36 22 18 32l7 17 9-4v41h52V45l9 4 7-17-18-10c-3 7-9 10-24 10s-21-3-24-10z';
const HOOD = 'M42 24c2-12 34-12 36 0l18 10 6 46-13 2-3-28v36H34V54l-3 28-13-2 6-46zM42 24c4 14 32 14 36 0M48 62h24l5 14H43z';
export const storeItems: StoreItem[] = [
  { id: 'tee', name: 'Cedar Grove T-shirt', price: 18, sizes: ['Youth S', 'Youth M', 'Youth L', 'Adult S', 'Adult M', 'Adult L', 'Adult XL'], color: '#5266eb', shape: TEE },
  { id: 'field', name: 'Field day T-shirt', price: 16, sizes: ['Youth S', 'Youth M', 'Youth L', 'Adult M', 'Adult L'], color: '#0f8a6a', shape: TEE },
  { id: 'hoodie', name: 'Cedar Grove hoodie', price: 36, sizes: ['Youth M', 'Youth L', 'Adult S', 'Adult M', 'Adult L', 'Adult XL'], color: '#2e2466', shape: HOOD },
  { id: 'cap', name: 'Baseball cap', price: 20, sizes: ['One size'], color: '#171a33', shape: 'M24 66c0-22 14-36 34-36s32 14 32 34l16 8c-6 6-20 6-30 2-16-6-34-6-52-2zM58 30v-4' },
  { id: 'tote', name: 'Canvas tote', price: 14, sizes: ['One size'], color: '#c28a1f', shape: 'M30 46h60l6 44H24zM44 46c0-26 32-26 32 0' },
  { id: 'bottle', name: 'Water bottle', price: 15, sizes: ['One size'], color: '#7c4dcc', shape: 'M52 18h16v10H52zM48 30h24c6 4 6 8 6 14v42c0 4-3 6-6 6H48c-3 0-6-2-6-6V44c0-6 0-10 6-14z' },
];
