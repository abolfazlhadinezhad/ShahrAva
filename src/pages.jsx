import { useEffect } from 'react'
import { Link, useOutletContext, useParams, useSearchParams } from 'react-router'
import { ArrowLeft, ChevronLeft, Headphones, ListMusic, Search, ShoppingBag } from 'lucide-react'
import { articles, courses, faqGroups, image, instruments, number } from './content.js'
import { ArticleCard, ArticleMeta, CourseCard, CourseMeta, CoursePrice, FaqList, FeedbackForm } from './components.jsx'
import { categoryLink, instrumentLink, matchesSearch, normalizeSearch } from './links.js'

function usePageTitle(title) {
  useEffect(() => {
    document.title = `${title} | شهرآوا`
  }, [title])
}

function PageIntro({ title, children, appearance, photo }) {
  return (
    <header className={`site-width page-intro page-intro-${appearance}`}>
      {photo && <img src={image(photo)} alt="" width="1171" height="293" />}
      <div>
        <h1>{title}</h1>
        <p>{children}</p>
      </div>
    </header>
  )
}

function Breadcrumbs({ parent, current }) {
  return (
    <nav className="breadcrumbs" aria-label="مسیر صفحه">
      <ol>
        <li><Link to="/">خانه</Link><ChevronLeft size={14} /></li>
        <li><Link to={parent.href}>{parent.label}</Link><ChevronLeft size={14} /></li>
        <li aria-current="page">{current}</li>
      </ol>
    </nav>
  )
}

function useFilters() {
  const [params, setParams] = useSearchParams()

  function setFilter(name, value, replace = false) {
    const next = new URLSearchParams(params)
    if (value) next.set(name, value)
    else next.delete(name)
    setParams(next, { replace, preventScrollReset: true })
  }

  return { params, setFilter }
}

function FilterButtons({ label, all, options, value, onChange }) {
  return (
    <div className="filters" role="group" aria-label={label}>
      <button type="button" aria-pressed={!value} onClick={() => onChange('')}>{all}</button>
      {options.map(([id, name]) => (
        <button type="button" key={id} aria-pressed={value === id} onClick={() => onChange(id)}>{name}</button>
      ))}
    </div>
  )
}

function ArchiveSearch({ id, label, query, onChange }) {
  return (
    <div className="archive-field archive-search">
      <label htmlFor={id}>{label}</label>
      <div className="search-field">
        <Search size={19} />
        <input id={id} type="search" value={query} onChange={(event) => onChange(event.target.value)} />
      </div>
    </div>
  )
}

function EmptyResults({ message, to }) {
  return (
    <div className="empty-results">
      <Search size={27} strokeWidth={1.6} />
      <p>{message}</p>
      <Link to={to} className="button button-dark" preventScrollReset>حذف فیلترها</Link>
    </div>
  )
}

const instrumentOptions = instruments.map(({ id, name }) => [id, name])
const levels = [...new Set(courses.map((course) => course.level))]
const sorters = {
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  sessions: (a, b) => b.sessions - a.sessions,
}

export function CoursesPage() {
  const { params, setFilter } = useFilters()
  const query = params.get('q') ?? ''
  const instrument = instrumentOptions.find(([id]) => id === params.get('instrument'))?.[0] ?? ''
  const level = levels.find((name) => name === params.get('level')) ?? ''
  const sort = Object.keys(sorters).find((key) => key === params.get('sort')) ?? ''

  const filtered = courses.filter((course) => (
    (!instrument || course.instrument === instrument)
    && (!level || course.level === level)
    && matchesSearch(query, course.title, course.description, course.level)
  ))
  if (sort) filtered.sort(sorters[sort])

  usePageTitle('دوره‌های آموزشی')

  return (
    <div className="inner-page">
      <PageIntro title="دوره‌های آموزشی" appearance="courses" photo="strings">
        ساز، سطح و سرفصل دوره‌ها را مقایسه کن و مسیر نوازندگی‌ات را انتخاب کن.
      </PageIntro>
      <section className="site-width archive-section" aria-labelledby="course-results">
        <div className="archive-tools">
          <FilterButtons label="فیلتر بر اساس ساز" all="همهٔ سازها" options={instrumentOptions} value={instrument} onChange={(id) => setFilter('instrument', id)} />
          <div className="archive-fields">
            <ArchiveSearch id="course-search" label="جست‌وجوی دوره" query={query} onChange={(value) => setFilter('q', value, true)} />
            <div className="archive-field">
              <label htmlFor="course-level">سطح نوازندگی</label>
              <select id="course-level" value={level} onChange={(event) => setFilter('level', event.target.value)}>
                <option value="">همهٔ سطح‌ها</option>
                {levels.map((name) => <option key={name}>{name}</option>)}
              </select>
            </div>
            <div className="archive-field">
              <label htmlFor="course-sort">مرتب‌سازی</label>
              <select id="course-sort" value={sort} onChange={(event) => setFilter('sort', event.target.value)}>
                <option value="">ترتیب پیش‌فرض</option>
                <option value="price-asc">کمترین قیمت</option>
                <option value="price-desc">بیشترین قیمت</option>
                <option value="sessions">بیشترین جلسات</option>
              </select>
            </div>
          </div>
        </div>
        <div className="results-heading">
          <h2 id="course-results">{instrument ? `دوره‌های ${instruments.find(({ id }) => id === instrument).name}` : 'همهٔ دوره‌ها'}</h2>
          <p role="status">{number.format(filtered.length)} دوره</p>
        </div>
        {filtered.length ? (
          <div className="course-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {filtered.map((course) => <CourseCard key={course.id} course={course} />)}
          </div>
        ) : <EmptyResults message="دوره‌ای با این جست‌وجو و فیلترها پیدا نشد." to="/courses" />}
      </section>
    </div>
  )
}

const categories = [...new Set(articles.map((article) => article.category))]
const articleOptions = categories.map((category) => [category, category])

export function JournalPage() {
  const { params, setFilter } = useFilters()
  const query = params.get('q') ?? ''
  const category = categories.find((name) => name === params.get('category')) ?? ''
  const filtered = articles.filter((article) => (
    (!category || article.category === category)
    && matchesSearch(query, article.title, article.excerpt, article.category)
  ))
  const showFeature = !category && !normalizeSearch(query)

  usePageTitle('مجلهٔ موسیقی')

  return (
    <div className="inner-page">
      <PageIntro title="مجلهٔ موسیقی شهرآوا" appearance="journal">
        دربارهٔ انتخاب و نگهداری ساز، تمرین نوازندگی و خواندن نت بخوان.
      </PageIntro>
      <section className="site-width archive-section" aria-labelledby="journal-results">
        <div className="archive-tools archive-tools-inline">
          <FilterButtons label="فیلتر بر اساس موضوع" all="همهٔ موضوع‌ها" options={articleOptions} value={category} onChange={(name) => setFilter('category', name)} />
          <ArchiveSearch id="journal-search" label="جست‌وجوی مقاله" query={query} onChange={(value) => setFilter('q', value, true)} />
        </div>
        <div className="results-heading">
          <h2 id="journal-results">{category || 'همهٔ مقاله‌ها'}</h2>
          <p role="status">{number.format(filtered.length)} مقاله</p>
        </div>
        {filtered.length ? (
          <div className="article-grid">
            {filtered.map((article, index) => <ArticleCard key={article.id} article={article} layout={showFeature && index === 0 ? 'lead' : 'tile'} />)}
          </div>
        ) : <EmptyResults message="مقاله‌ای با این موضوع و عبارت پیدا نشد." to="/journal" />}
      </section>
    </div>
  )
}

export function FaqPage() {
  const { params, setFilter } = useFilters()
  const query = params.get('q') ?? ''
  const groups = faqGroups.map((group) => ({
    ...group,
    questions: group.questions.filter(([question, answer]) => matchesSearch(query, question, answer, group.title)),
  })).filter((group) => group.questions.length)
  const count = groups.reduce((sum, group) => sum + group.questions.length, 0)

  usePageTitle('سوالات متداول')

  return (
    <div className="inner-page">
      <PageIntro title="سوالات متداول" appearance="faq">
        پاسخ پرسش‌ها دربارهٔ انتخاب ساز، تمرین، دوره‌ها و سبد خرید.
      </PageIntro>
      <div className="site-width detail-columns faq-columns">
        <div className="faq-groups">
          <div className="archive-tools">
            <ArchiveSearch id="faq-search" label="جست‌وجو در سوالات" query={query} onChange={(value) => setFilter('q', value, true)} />
            <p className="results-count" role="status">{number.format(count)} پرسش</p>
          </div>
          {groups.map((group) => (
            <section key={group.id} aria-labelledby={`faq-${group.id}`}>
              <h2 id={`faq-${group.id}`}>{group.title}</h2>
              <FaqList questions={group.questions} name={group.id} />
            </section>
          ))}
          {!groups.length && <EmptyResults message="پرسشی با این عبارت پیدا نشد." to="/faq" />}
        </div>
        <aside className="detail-aside faq-aside">
          <FeedbackForm heading="h2" />
          <Link className="browse-link" to="/#guide">راهنمای انتخاب ساز <ArrowLeft size={17} /></Link>
        </aside>
      </div>
    </div>
  )
}

export function CoursePage() {
  const { id } = useParams()
  const { basket, open, updateBasket } = useOutletContext()
  const course = courses.find((item) => item.id === id)
  usePageTitle(course?.title ?? 'دوره پیدا نشد')
  if (!course) return <NotFound type="course" />

  const inBasket = basket.some((item) => item.id === course.id)
  const instrument = instruments.find((item) => item.id === course.instrument)
  const related = courses.filter((item) => item.instrument === course.instrument && item.id !== course.id).slice(0, 3)

  return (
    <div className="site-width inner-page">
      <Breadcrumbs parent={{ href: '/courses', label: 'دوره‌های آموزشی' }} current={course.title} />
      <article className="detail-columns course-detail">
        <header className="detail-heading">
          <Link className="topic-link" to={instrumentLink(instrument.id)}>{instrument.name}</Link>
          <h1>{course.title}</h1>
          <CourseMeta course={course} />
          <p>{course.description}</p>
        </header>
        <img className="course-cover" src={image(course.image)} alt="" width="600" height="360" fetchPriority="high" />
        <aside className="detail-aside purchase-aside" aria-labelledby="purchase-title">
          <div className="purchase-panel">
            <div className="purchase-heading">
              <span><ShoppingBag size={21} strokeWidth={1.7} /></span>
              <h2 id="purchase-title">انتخاب دوره</h2>
            </div>
            <p className="purchase-title">{course.title}</p>
            <CoursePrice course={course} />
            <button type="button" className={`button ${inBasket ? 'button-dark' : 'button-copper'}`} onClick={() => inBasket ? open('basket') : updateBasket([...basket, course])}>
              {inBasket ? 'مشاهدهٔ سبد دوره‌ها' : 'افزودن به سبد'} <ArrowLeft size={17} />
            </button>
            <p className="purchase-status" role="status">{inBasket ? 'این دوره در سبد شماست.' : 'انتخاب‌ها در همین مرورگر ذخیره می‌شوند.'}</p>
          </div>
          <Link className="browse-link" to="/faq"><Headphones size={17} /> سوالات دربارهٔ دوره‌ها</Link>
        </aside>
        <section className="syllabus" aria-labelledby="syllabus-title">
          <h2 id="syllabus-title">سرفصل‌های دوره</h2>
          <ol>
            {course.topics.map((topic, index) => (
              <li key={topic}><span aria-hidden="true">{number.format(index + 1)}</span>{topic}</li>
            ))}
          </ol>
        </section>
      </article>
      <section className="related-section" aria-labelledby="related-courses">
        <div className="results-heading">
          <h2 id="related-courses">دوره‌های دیگر {instrument.name}</h2>
          <Link className="browse-link" to={instrumentLink(instrument.id)}>همهٔ دوره‌های {instrument.name} <ArrowLeft size={17} /></Link>
        </div>
        <div className="course-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((item) => <CourseCard key={item.id} course={item} />)}
        </div>
      </section>
    </div>
  )
}

export function ArticlePage() {
  const { id } = useParams()
  const article = articles.find((item) => item.id === id)
  usePageTitle(article?.title ?? 'مقاله پیدا نشد')
  if (!article) return <NotFound type="article" />

  return (
    <div className="site-width inner-page">
      <Breadcrumbs parent={{ href: '/journal', label: 'مجلهٔ موسیقی' }} current={article.title} />
      <article className="reading-page">
        <header className="detail-heading reading-heading">
          <ArticleMeta article={article}><Link to={categoryLink(article.category)}>{article.category}</Link></ArticleMeta>
          <h1>{article.title}</h1>
          <p>{article.excerpt}</p>
        </header>
        <img className="reading-cover" src={image(article.image)} alt={article.alt} width="980" height="440" fetchPriority="high" />
        <div className="reading-columns">
          <nav className="reading-index" aria-label="فهرست مقاله">
            <h2><ListMusic size={19} /> در این مقاله</h2>
            <ul>
              {article.body.map(([heading], index) => <li key={heading}><a href={`#section-${index + 1}`}>{heading}</a></li>)}
            </ul>
          </nav>
          <div className="reading-body">
            {article.body.map(([heading, paragraph], index) => (
              <section key={heading} id={`section-${index + 1}`}>
                <h2>{heading}</h2>
                <p>{paragraph}</p>
              </section>
            ))}
            {article.instrument && <Link className="browse-link" to={instrumentLink(article.instrument)}>مشاهدهٔ دوره‌های {article.category} <ArrowLeft size={17} /></Link>}
          </div>
        </div>
      </article>
      <section className="related-section" aria-labelledby="related-articles">
        <div className="results-heading">
          <h2 id="related-articles">از مجله بیشتر بخوان</h2>
          <Link className="browse-link" to="/journal">همهٔ مقاله‌ها <ArrowLeft size={17} /></Link>
        </div>
        <div className="article-grid">
          {articles.filter((item) => item.id !== article.id).map((item) => <ArticleCard key={item.id} article={item} />)}
        </div>
      </section>
    </div>
  )
}

function NotFound({ type }) {
  const subject = type === 'course' ? 'دوره' : type === 'article' ? 'مقاله' : 'صفحه'
  const to = { course: '/courses', article: '/journal' }[type] ?? '/'

  return (
    <div className="site-width inner-page not-found">
      <h1>{subject} پیدا نشد</h1>
      <p>آدرس را بررسی کن یا از طریق لینک زیر ادامه بده.</p>
      <Link className="button button-dark" to={to}>بازگشت به {type ? `فهرست ${subject}‌ها` : 'خانه'} <ArrowLeft size={17} /></Link>
    </div>
  )
}

export function NotFoundPage() {
  usePageTitle('صفحه پیدا نشد')
  return <NotFound />
}
