import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, BookOpen, Check, CirclePlay, Music2, Search, ShoppingBag, SlidersHorizontal, Trash2, X } from 'lucide-react'
import { articles, courses, image, instruments, number, price } from './content.js'

const storagePrefix = 'shahrava:'

export function readLocal(key, fallback) {
  try {
    const stored = JSON.parse(localStorage.getItem(storagePrefix + key))
    return Array.isArray(fallback) && !Array.isArray(stored) ? fallback : stored ?? fallback
  } catch {
    return fallback
  }
}

export function writeLocal(key, value) {
  try {
    localStorage.setItem(storagePrefix + key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

const titles = {
  search: 'جستجو در شهرآوا',
  basket: 'سبد دوره‌ها',
  profile: 'حساب کاربری',
  guide: 'راهنمای انتخاب ساز',
  credits: 'منابع تصاویر',
}

export function SiteDialog({ type, onClose, children }) {
  const ref = useRef(null)
  const closeButton = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => {
      if (dialog.open) dialog.close()
    }
  }, [])

  useEffect(() => {
    const target = ref.current.querySelector('[data-dialog-focus]') ?? closeButton.current
    target.focus()
  }, [type])

  function close() {
    ref.current.close()
  }

  return (
    <dialog
      className="site-dialog"
      ref={ref}
      aria-labelledby="dialog-title"
      onClose={(event) => {
        if (!event.currentTarget.open) onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) close()
      }}
    >
      <div className="dialog-inner">
        <button type="button" ref={closeButton} className="icon-button dialog-close" aria-label="بستن پنجره" onClick={close}><X size={21} /></button>
        {titles[type] && <h2 id="dialog-title">{titles[type]}</h2>}
        {children(close)}
      </div>
    </dialog>
  )
}

function normalize(text) {
  return text.toLowerCase().replaceAll('ي', 'ی').replaceAll('ك', 'ک').replace(/[‌\s]+/g, ' ').trim()
}

function SearchPanel({ open }) {
  const [query, setQuery] = useState('')
  const terms = normalize(query)
  const results = terms ? [
    ...courses.map((item) => ({ item, type: 'course', category: 'دورهٔ آموزشی' })),
    ...articles.map((item) => ({ item, type: 'article', category: item.category })),
  ].filter(({ item, category }) => normalize(`${item.title} ${item.level ?? ''} ${category}`).includes(terms)) : []

  return (
    <>
      <label htmlFor="site-search">نام ساز، دوره یا موضوع</label>
      <div className="search-field">
        <Search size={20} />
        <input id="site-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="مثلاً گیتار" data-dialog-focus />
      </div>
      {terms ? (
        <>
          <p className="dialog-note" role="status">{results.length ? `${number.format(results.length)} نتیجه پیدا شد.` : 'نتیجه‌ای پیدا نشد. یک عبارت کوتاه‌تر را امتحان کنید.'}</p>
          <div className="dialog-list">
            {results.map(({ item, type, category }) => (
              <button type="button" className="dialog-list-link" key={item.id} onClick={() => open(type, item)}>
                <span className="dialog-list-icon">{type === 'course' ? <Music2 size={19} /> : <BookOpen size={19} />}</span>
                <span><strong>{item.title}</strong><small>{category}</small></span>
                <ArrowLeft size={17} />
              </button>
            ))}
          </div>
        </>
      ) : <p className="dialog-note">در دوره‌ها و مقاله‌های آموزشی جستجو کنید.</p>}
    </>
  )
}

function CoursePanel({ course, basket, updateBasket, open }) {
  const inBasket = basket.some(({ id }) => id === course.id)

  return (
    <>
      <img className="dialog-image" src={image(course.image)} alt="" />
      <h2 id="dialog-title">{course.title}</h2>
      <div className="course-meta flex flex-wrap gap-4">
        <span><SlidersHorizontal size={16} />{course.level}</span>
        <span><CirclePlay size={16} />{number.format(course.sessions)} جلسه</span>
      </div>
      <p className="dialog-description">{course.description}</p>
      <h3>سرفصل‌های دوره</h3>
      <ul className="topics">
        {course.topics.map((topic) => <li key={topic}><Check size={17} />{topic}</li>)}
      </ul>
      <div className="dialog-total">
        <strong>{price(course.price)}</strong>
        {inBasket ? (
          <button type="button" className="button button-dark" onClick={() => open('basket')}>مشاهدهٔ سبد دوره‌ها <ArrowLeft size={17} /></button>
        ) : (
          <button type="button" className="button button-copper" onClick={() => updateBasket([...basket, course])}>افزودن به سبد <ShoppingBag size={17} /></button>
        )}
      </div>
      <p className="sr-only" role="status">{inBasket ? 'این دوره در سبد شماست.' : ''}</p>
    </>
  )
}

function BasketPanel({ basket, updateBasket, close }) {
  const [status, setStatus] = useState('')
  const total = basket.reduce((sum, course) => sum + course.price, 0)

  function save() {
    const requests = readLocal('requests', [])
    const request = { ids: basket.map((course) => course.id), total }

    if (writeLocal('requests', [...requests, request])) {
      updateBasket([])
      setStatus('انتخاب شما در این دستگاه ذخیره شد. از حساب کاربری می‌توانید آن را ببینید.')
    } else {
      setStatus('ذخیرهٔ انتخاب ممکن نشد. تنظیمات ذخیره‌سازی مرورگر را بررسی کنید.')
    }
  }

  return (
    <>
      {basket.length ? (
        <>
          <div className="dialog-list">
            {basket.map((course) => (
              <div className="basket-row" key={course.id}>
                <img src={image(course.image)} alt="" width="68" height="51" />
                <span><strong>{course.title}</strong><small>{price(course.price)}</small></span>
                <button type="button" className="icon-button" aria-label={`حذف ${course.title} از سبد`} onClick={() => updateBasket(basket.filter(({ id }) => id !== course.id))}><Trash2 size={18} /></button>
              </div>
            ))}
          </div>
          <div className="dialog-total">
            <strong>مجموع <span>{price(total)}</span></strong>
            <button type="button" className="button button-copper" onClick={save}>ذخیرهٔ انتخاب‌ها <ArrowLeft size={17} /></button>
          </div>
          <p className="dialog-note">این نسخهٔ نمایشی است. انتخاب‌ها در مرورگر شما ذخیره می‌شوند.</p>
        </>
      ) : (
        <div className="basket-empty">
          <ShoppingBag size={28} />
          {!status && <p>هنوز دوره‌ای به سبد اضافه نکرده‌اید.</p>}
          <a className="button button-copper" href="#courses" onClick={close}>مشاهدهٔ دوره‌ها <ArrowLeft size={17} /></a>
        </div>
      )}
      <p className="form-status" role="status">{status}</p>
    </>
  )
}

function ProfilePanel() {
  const [profile, setProfile] = useState(() => readLocal('profile', {}))
  const [status, setStatus] = useState('')
  const requests = readLocal('requests', [])

  function save(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const name = fields.get('name').trim()
    const email = fields.get('email').trim()
    if (!name) {
      setStatus('نام و نام خانوادگی را وارد کنید.')
      return
    }
    if (writeLocal('profile', { name, email })) {
      setProfile({ name, email })
      setStatus('پروفایل شما در همین دستگاه ذخیره شد.')
    } else {
      setStatus('ذخیرهٔ پروفایل ممکن نشد. تنظیمات ذخیره‌سازی مرورگر را بررسی کنید.')
    }
  }

  return (
    <>
      <p className="dialog-note">پروفایل این نسخهٔ نمایشی در همین مرورگر ذخیره می‌شود.</p>
      <form className="form-fields profile-form" onSubmit={save}>
        <label htmlFor="profile-name">نام و نام خانوادگی</label>
        <input id="profile-name" name="name" autoComplete="name" defaultValue={profile.name} maxLength="80" required />
        <label htmlFor="profile-email">آدرس ایمیل</label>
        <input id="profile-email" name="email" type="email" autoComplete="email" dir="ltr" defaultValue={profile.email} required />
        <button className="button button-copper">ذخیرهٔ پروفایل</button>
        <p className="form-status" role="status">{status}</p>
      </form>
      {requests.length > 0 && (
        <>
          <h3>انتخاب‌های ذخیره‌شده</h3>
          <ul className="saved-requests">
            {requests.map((request, index) => (
              <li key={index}>
                {request.ids.map((id) => courses.find((course) => course.id === id)?.title).filter(Boolean).join('، ')}
                <small>{price(request.total)}</small>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  )
}

export function DialogContent({ modal, open, close, choose, basket, updateBasket }) {
  const { type, item } = modal

  switch (type) {
    case 'search':
      return <SearchPanel open={open} />
    case 'course':
      return <CoursePanel course={item} basket={basket} updateBasket={updateBasket} open={open} />
    case 'basket':
      return <BasketPanel basket={basket} updateBasket={updateBasket} close={close} />
    case 'profile':
      return <ProfilePanel />
    case 'article':
      return (
        <article className="article-detail">
          <img className="dialog-image" src={image(item.image)} alt={item.alt} />
          <p className="journal-meta"><span>{item.category}</span><span>{number.format(item.minutes)} دقیقه مطالعه</span></p>
          <h2 id="dialog-title">{item.title}</h2>
          {item.body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </article>
      )
    case 'guide':
      return (
        <div className="dialog-list">
          {instruments.map(({ id, name, detail }) => (
            <a
              key={id}
              href="#courses"
              className="dialog-list-link"
              onClick={() => {
                choose(id)
                close()
              }}
            >
              <span className="dialog-list-icon"><Music2 size={19} /></span>
              <span><strong>{name}</strong><small>{detail}</small></span>
              <ArrowLeft size={17} />
            </a>
          ))}
        </div>
      )
    case 'credits':
      return (
        <>
          <p className="dialog-note">تصاویر سنتور برای نمایش وب تغییر اندازه داده و به WebP تبدیل شده‌اند.</p>
          <ul className="credits-list" lang="en" dir="ltr">
            {item.map(({ image: name, author, source, license, licenseUrl }) => (
              <li key={name}><a href={source}>{name}</a> by {author} · <a href={licenseUrl}>{license}</a></li>
            ))}
          </ul>
        </>
      )
    default:
      return null
  }
}
