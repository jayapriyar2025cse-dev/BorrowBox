// High-quality local 3D renders + curated sports photo URL
export const HERO_IMAGE = '/images/hero-3d.jpg'
export const AUTH_IMAGE = '/images/auth-3d.jpg'

export const SPORTS_IMAGE =
  'https://images.unsplash.com/photo-1519861531473-9200262188bf?auto=format&fit=crop&w=1000&q=85'

export const CATEGORY_OPTIONS = [
  { value: 'Books', label: 'Books', image: '/images/cat-books.jpg' },
  { value: 'Electronics', label: 'Electronics', image: '/images/cat-electronics.jpg' },
  { value: 'Sports', label: 'Sports', image: SPORTS_IMAGE },
  { value: 'Tools', label: 'Tools', image: '/images/cat-tools.jpg' },
  { value: 'others', label: 'Others', image: '/images/cat-others.jpg' },
]

export const CONDITION_OPTIONS = ['Good', 'Fair', 'Bad']

export const AVAILABILITY_OPTIONS = ['Available', 'Not Available', 'Borrowed']

export const CATEGORY_FALLBACK_MAP = {
  Books: '/images/cat-books.jpg',
  Electronics: '/images/cat-electronics.jpg',
  Sports: SPORTS_IMAGE,
  Tools: '/images/cat-tools.jpg',
  others: '/images/cat-others.jpg',
  Others: '/images/cat-others.jpg',
}

// Curated distinct fallback images for items without an image URL
const EXTRA_FALLBACKS = {
  Books: [
    '/images/cat-books.jpg',
    'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=80',
  ],
  Electronics: [
    '/images/cat-electronics.jpg',
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=80',
  ],
  Sports: [
    SPORTS_IMAGE,
    'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=900&q=80',
  ],
  Tools: [
    '/images/cat-tools.jpg',
    'https://images.unsplash.com/photo-1581147036324-c1c89c2c8b5c?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=900&q=80',
  ],
  others: [
    '/images/cat-others.jpg',
    'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80',
  ],
}

export function getCategoryLabel(category) {
  if (!category) return 'Others'
  if (category.toLowerCase() === 'others') return 'Others'
  return category
}

function hashString(str) {
  let hash = 0
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) % 1000
  }
  return Math.abs(hash)
}

export function getFallbackImage(category, seed = '') {
  const key = category === 'Others' ? 'others' : category
  const list = EXTRA_FALLBACKS[key] || EXTRA_FALLBACKS.others
  if (!seed) return list[0]
  return list[hashString(String(seed)) % list.length]
}

export function getItemImage(item) {
  if (item && typeof item.image === 'string') {
    const trimmed = item.image.trim()
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('/')) {
      return trimmed
    }
  }
  return getFallbackImage(item?.category, item?._id || item?.name || '')
}
