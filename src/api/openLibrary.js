import axios from 'axios'

// Отдельный инстанс для Open Library (у DummyJSON свой инстанс в ./index.js)
export const openLibrary = axios.create({
  baseURL: 'https://openlibrary.org',
  timeout: 15000
})

export const PAGE_SIZE = 12

// Просим у API только нужные поля — ответ становится в разы меньше
const SEARCH_FIELDS = 'key,title,author_name,cover_i,first_publish_year'

export function coverUrl(coverId, size = 'M') {
  return coverId ? `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg` : null
}

// Приводим ответ поиска к одному формату, с которым работают компоненты
function normalizeSearchDoc(doc) {
  return {
    id: doc.key.replace('/works/', ''),
    title: doc.title,
    authors: doc.author_name || [],
    cover: coverUrl(doc.cover_i),
    year: doc.first_publish_year || null
  }
}

/**
 * Поиск книг.
 * searchBy: 'all' | 'title' | 'author'
 * category: 'all' или subject из Open Library (fantasy, history, ...)
 */
export async function searchBooks({ query = '', searchBy = 'all', category = 'all', page = 1 }, signal) {
  const params = { page, limit: PAGE_SIZE, fields: SEARCH_FIELDS }
  const text = query.trim()

  if (text) {
    if (searchBy === 'title') params.title = text
    else if (searchBy === 'author') params.author = text
    else params.q = text
  }

  if (category !== 'all') {
    params.subject = category
  }

  // Ни запроса, ни категории — показываем самые популярные книги
  if (!text && category === 'all') {
    params.q = 'language:eng'
    params.sort = 'readinglog'
  }

  const { data } = await openLibrary.get('/search.json', { params, signal })

  return {
    total: data.numFound,
    books: data.docs.map(normalizeSearchDoc)
  }
}

/**
 * Подробная информация о книге: сама книга + рейтинг + имена авторов.
 * Запросы, которые не зависят друг от друга, выполняем параллельно.
 */
export async function getBookDetails(id) {
  const [workRes, ratingRes] = await Promise.allSettled([
    openLibrary.get(`/works/${id}.json`),
    openLibrary.get(`/works/${id}/ratings.json`)
  ])

  // Без самой книги показывать нечего — пробрасываем ошибку дальше
  if (workRes.status === 'rejected') throw workRes.reason

  const work = workRes.value.data

  const authorKeys = (work.authors || [])
    .map((a) => a.author?.key)
    .filter(Boolean)
    .slice(0, 3)

  const authorResponses = await Promise.allSettled(
    authorKeys.map((key) => openLibrary.get(`${key}.json`))
  )

  const authors = authorResponses
    .filter((r) => r.status === 'fulfilled')
    .map((r) => r.value.data.name)

  const description =
    typeof work.description === 'string' ? work.description : work.description?.value || ''

  const rating = ratingRes.status === 'fulfilled' ? ratingRes.value.data.summary : null

  return {
    id,
    title: work.title,
    authors,
    description,
    cover: coverUrl(work.covers?.[0], 'L'),
    year: work.first_publish_date || null,
    subjects: (work.subjects || []).slice(0, 12),
    rating: rating?.average ? Number(rating.average.toFixed(1)) : null,
    ratingCount: rating?.count || 0,
    externalUrl: `https://openlibrary.org/works/${id}`
  }
}
