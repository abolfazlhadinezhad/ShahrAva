export const courseLink = (course) => `/courses/${course.id}`
export const articleLink = (article) => `/journal/${article.id}`
export const instrumentLink = (id) => `/courses?${new URLSearchParams({ instrument: id })}`
export const categoryLink = (category) => `/journal?${new URLSearchParams({ category })}`

export function normalizeSearch(text) {
  return text.toLowerCase().replaceAll('ي', 'ی').replaceAll('ك', 'ک').replace(/[‌\s]+/g, ' ').trim()
}

export function matchesSearch(query, ...fields) {
  const text = normalizeSearch(fields.join(' '))
  return normalizeSearch(query).split(' ').every((word) => text.includes(word))
}
