import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router'
import {
  ArrowDown, ArrowLeft, ArrowUpLeft, AudioLines, BookOpen, CirclePlay,
  GraduationCap, Guitar, Headphones, Mail, Menu, Piano, Search, ShoppingBag, UserRound, X,
} from 'lucide-react'
import { articles, courses, image, instruments, number, questions, santurCredits } from './content.js'
import { ArticleCard, CourseCard, FaqList, FeedbackForm } from './components.jsx'
import { DialogContent, SiteDialog, readLocal, writeLocal } from './interactions.jsx'
import { instrumentLink } from './links.js'

const navigation = [
  ['خانه', '/'],
  ['دوره‌های آموزشی', '/courses'],
  ['مجلهٔ موسیقی', '/journal'],
  ['سوالات متداول', '/faq'],
]

const benefits = [
  { icon: GraduationCap, title: 'یادگیری قدم‌به‌قدم', text: 'از اولین نت تا اجرای قطعه' },
  { icon: CirclePlay, title: 'آموزش ویدیویی', text: 'تمرین در زمان دلخواه شما' },
  { icon: Headphones, title: 'راهنمای مسیر یادگیری', text: 'برای انتخاب ساز و دوره' },
  { icon: BookOpen, title: 'مجلهٔ آموزشی رایگان', text: 'راهنمای ساز، تمرین و نت‌خوانی' },
]

function scrollKey({ key, pathname, search, hash }) {
  return key === 'default' ? `${pathname}${search}${hash}` : key
}

function Brand({ footer = false }) {
  return (
    <Link className="brand inline-flex items-center gap-3" to="/">
      <span className="brand-mark"><AudioLines size={25} strokeWidth={1.9} /></span>
      <span className="brand-name">{footer ? 'آموزشگاه شهرآوا' : 'شهرآوا'}</span>
    </Link>
  )
}

function Header({ count, open }) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="site-header" id="home">
      <div className="site-width header-row flex items-center justify-between gap-5">
        <Brand />
        <nav className="desktop-nav flex items-center" aria-label="منوی اصلی">
          {navigation.map(([label, href]) => <NavLink key={href} to={href} end={href === '/'}>{label}</NavLink>)}
        </nav>
        <div className="header-actions flex items-center gap-2">
          <button type="button" className="icon-button" aria-label="جستجو" onClick={() => open('search')}><Search size={20} /></button>
          <button type="button" className="icon-button cart-button" aria-label={count ? `سبد دوره‌ها، ${number.format(count)} دوره` : 'سبد دوره‌ها'} onClick={() => open('basket')}>
            <ShoppingBag size={20} />
            {count > 0 && <span className="cart-count" aria-hidden="true">{number.format(count)}</span>}
          </button>
          <button type="button" className="button header-account" aria-label="حساب کاربری" onClick={() => open('profile')}>
            <UserRound size={17} /> <span>حساب کاربری</span>
          </button>
          <button type="button" className="icon-button mobile-menu-button" aria-label={menuOpen ? 'بستن منو' : 'باز کردن منو'} aria-expanded={menuOpen} aria-controls="mobile-nav" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>
      <nav id="mobile-nav" className="mobile-nav site-width" aria-label="منوی موبایل" hidden={!menuOpen}>
        {navigation.map(([label, href]) => <NavLink key={href} to={href} end={href === '/'} onClick={() => setMenuOpen(false)}>{label}</NavLink>)}
      </nav>
    </header>
  )
}

function Hero() {
  return (
    <section className="hero hero-width" aria-labelledby="hero-title">
      <div className="hero-photo">
        <img src={image('hero')} srcSet={`${image('hero-small')} 820w, ${image('hero')} 1370w`} sizes="(max-width: 720px) 100vw, 75vw" alt="" width="1370" height="702" fetchPriority="high" />
      </div>
      <div className="hero-inner site-width">
        <div className="hero-copy">
          <p className="hero-label"><span /> آموزشگاه آنلاین موسیقی شهرآوا</p>
          <h1 id="hero-title">موسیقی را از<br /><strong>همین‌جا شروع کن</strong></h1>
          <p className="hero-description">از اولین نت تا قطعه‌ای که همیشه دوست داشتی بنوازی. با دوره‌های شهرآوا، به ریتم خودت یاد بگیر.</p>
          <div className="hero-actions flex flex-wrap items-center gap-3">
            <Link className="button button-apricot" to="/courses">مشاهدهٔ دوره‌ها <ArrowLeft size={17} /></Link>
            <a className="button button-glass" href="#guide">راهنمای انتخاب ساز</a>
          </div>
        </div>
      </div>
      <a className="hero-scroll icon-button" href="#benefits" aria-label="برو به ویژگی‌های دوره‌ها"><ArrowDown size={20} /></a>
    </section>
  )
}

function Benefits() {
  return (
    <section className="benefits site-width grid grid-cols-2 lg:grid-cols-4" id="benefits" aria-label="ویژگی‌های دوره‌های شهرآوا">
      {benefits.map(({ icon: Icon, title, text }) => (
        <div className="benefit flex items-center gap-3.5" key={title}>
          <span className="benefit-icon"><Icon size={23} strokeWidth={1.65} /></span>
          <div><h2>{title}</h2><p>{text}</p></div>
        </div>
      ))}
    </section>
  )
}

function InstrumentBanners() {
  return (
    <section className="instruments site-width section-gap" aria-labelledby="instrument-title">
      <div className="section-heading">
        <h2 id="instrument-title">ساز مورد علاقه‌ات را پیدا کن</h2>
        <p>با سازی شروع کن که دلت می‌خواهد صدایش را بشنوی.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:gap-6">
        <Link className="instrument-banner instrument-guitar" to={instrumentLink('guitar')}>
          <img src={image('guitar-basics')} alt="" loading="lazy" width="228" height="152" />
          <div className="instrument-content">
            <Guitar size={25} strokeWidth={1.55} />
            <h3>گیتار</h3>
            <p>از آکوردهای اول تا اجرای قطعه</p>
            <span>دوره‌های گیتار <ArrowUpLeft size={17} /></span>
          </div>
        </Link>
        <Link className="instrument-banner instrument-piano" to={instrumentLink('piano')}>
          <img src={image('piano')} alt="" loading="lazy" width="481" height="230" />
          <div className="instrument-content">
            <Piano size={25} strokeWidth={1.55} />
            <h3>پیانو</h3>
            <p>از نت‌خوانی تا نواختن با دو دست</p>
            <span>دوره‌های پیانو <ArrowUpLeft size={17} /></span>
          </div>
        </Link>
      </div>
    </section>
  )
}

function CourseCatalog() {
  const [selected, choose] = useState('guitar')

  return (
    <section className="site-width section-gap" id="courses" aria-labelledby="course-title">
      <div className="section-heading catalog-heading">
        <div>
          <h2 id="course-title">دوره‌های آموزشی شهرآوا</h2>
          <p>دورهٔ مناسب ساز و سطح نوازندگی‌ات را انتخاب کن.</p>
        </div>
        <div className="filters" role="group" aria-label="فیلتر دوره‌ها بر اساس ساز">
          {instruments.map(({ id, name }) => (
            <button type="button" key={id} aria-pressed={selected === id} onClick={() => choose(id)}>{name}</button>
          ))}
        </div>
      </div>
      <div className="course-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {courses.filter((course) => course.instrument === selected).map((course) => <CourseCard key={course.id} course={course} />)}
      </div>
      <Link className="browse-link" to="/courses">همهٔ دوره‌های آموزشی <ArrowLeft size={17} /></Link>
    </section>
  )
}

function Newsletter() {
  const [status, setStatus] = useState('')

  function subscribe(event) {
    event.preventDefault()
    const form = event.currentTarget
    const email = new FormData(form).get('email').trim().toLowerCase()
    const subscriptions = readLocal('newsletter', [])

    if (subscriptions.includes(email)) {
      setStatus('این ایمیل قبلاً در همین دستگاه ذخیره شده است.')
      return
    }

    if (writeLocal('newsletter', [...subscriptions, email])) {
      form.reset()
      setStatus('ایمیل شما برای خبرنامه در این دستگاه ذخیره شد.')
    } else {
      setStatus('ذخیرهٔ ایمیل ممکن نشد. تنظیمات ذخیره‌سازی مرورگر را بررسی کنید.')
    }
  }

  return (
    <section className="newsletter site-width section-gap" aria-labelledby="newsletter-title">
      <img className="newsletter-photo" src={image('strings')} alt="" loading="lazy" width="1171" height="293" />
      <div className="newsletter-copy">
        <span className="newsletter-icon"><Mail size={23} strokeWidth={1.6} /></span>
        <div>
          <h2 id="newsletter-title">خبرنامهٔ شهرآوا</h2>
          <p>برای خبر دوره‌های تازه و مطالب آموزشی عضو شو.</p>
        </div>
      </div>
      <form className="newsletter-form" onSubmit={subscribe}>
        <label htmlFor="newsletter-email">آدرس ایمیل</label>
        <div className="newsletter-field">
          <input id="newsletter-email" name="email" type="email" placeholder="name@example.com" autoComplete="email" dir="ltr" required />
          <button className="button button-apricot">عضویت در خبرنامه</button>
        </div>
        <p className="form-status" role="status">{status}</p>
      </form>
    </section>
  )
}

function Support() {
  return (
    <section className="site-width section-gap" id="support" aria-labelledby="support-title">
      <div className="section-heading">
        <h2 id="support-title">سوالات متداول</h2>
        <p>پاسخ چند سوال رایج پیش از شروع تمرین.</p>
      </div>
      <div className="support-grid">
        <div>
          <FaqList questions={questions} name="home-questions" firstOpen />
          <Link className="browse-link" to="/faq">همهٔ سوالات متداول <ArrowLeft size={17} /></Link>
        </div>
        <FeedbackForm />
      </div>
    </section>
  )
}

function Guide({ open }) {
  return (
    <section className="guide site-width section-gap" id="guide" aria-labelledby="guide-title">
      <img src={image('guide')} alt="" loading="lazy" width="1050" height="948" />
      <div className="guide-copy">
        <h2 id="guide-title">با کدام ساز شروع کنم؟</h2>
        <p>گیتار، پیانو، ویولن و سنتور را مقایسه کن و ببین کدام به سلیقه و شرایط تمرینت نزدیک‌تر است.</p>
        <button type="button" className="button button-dark" onClick={() => open('guide')}>مقایسهٔ سازها <ArrowLeft size={17} /></button>
      </div>
    </section>
  )
}

function Journal() {
  return (
    <section className="site-width section-gap journal" id="journal" aria-labelledby="journal-title">
      <div className="section-heading">
        <h2 id="journal-title">مجلهٔ موسیقی شهرآوا</h2>
        <p>راهنمای انتخاب و نگهداری ساز، تمرین نوازندگی و خواندن نت.</p>
      </div>
      <div className="journal-grid">
        {articles.map((article, index) => <ArticleCard key={article.id} article={article} layout={index === 0 ? 'featured' : 'compact'} />)}
      </div>
      <Link className="browse-link" to="/journal">همهٔ مقاله‌ها <ArrowLeft size={17} /></Link>
    </section>
  )
}

function Footer({ open }) {
  return (
    <footer className="footer">
      <div className="site-width">
        <div className="footer-main">
          <div>
            <Brand footer />
            <p>دوره‌های آنلاین نوازندگی گیتار، پیانو، ویولن و سنتور.</p>
          </div>
          <nav aria-label="پیوندهای پایین صفحه">
            <Link to="/courses">دوره‌های آموزشی</Link>
            <Link to="/journal">مجلهٔ موسیقی</Link>
            <Link to="/faq#feedback">ثبت نظر</Link>
          </nav>
          <a className="icon-button footer-top" href="#home" aria-label="بازگشت به بالای صفحه"><ArrowDown size={20} /></a>
        </div>
        <div className="footer-bottom">
          <span>تمام حقوق برای شهرآوا محفوظ است.</span>
          <button type="button" onClick={() => open('credits', santurCredits)}>منابع تصاویر</button>
        </div>
      </div>
    </footer>
  )
}

export function Home({ open }) {
  useEffect(() => {
    document.title = 'شهرآوا | آموزشگاه موسیقی آنلاین'
  }, [])

  return (
    <>
      <Hero />
      <Benefits />
      <div className="mid-page">
        <InstrumentBanners />
        <CourseCatalog />
      </div>
      <Newsletter />
      <Support />
      <Guide open={open} />
      <Journal />
    </>
  )
}

export default function App() {
  const { pathname, hash } = useLocation()
  const currentPath = useRef(pathname)
  const main = useRef(null)
  const [modal, setModal] = useState(null)
  const [basket, setBasket] = useState(() => {
    const ids = readLocal('basket', [])
    return courses.filter((course) => ids.includes(course.id))
  })

  function open(type, item) {
    setModal({ type, item })
  }

  function updateBasket(next) {
    setBasket(next)
    writeLocal('basket', next.map((course) => course.id))
  }

  useEffect(() => {
    if (currentPath.current !== pathname) {
      currentPath.current = pathname
      if (!hash) main.current.focus({ preventScroll: true })
    }
  }, [pathname, hash])

  return (
    <>
      <a className="skip-link" href="#main">رفتن به محتوای اصلی</a>
      <Header key={pathname} open={open} count={basket.length} />
      <main id="main" ref={main} tabIndex={-1}>
        <Outlet context={{ open, basket, updateBasket }} />
      </main>
      <Footer open={open} />
      {modal && (
        <SiteDialog type={modal.type} onClose={() => setModal(null)}>
          {(close) => <DialogContent key={modal.type} modal={modal} close={close} basket={basket} updateBasket={updateBasket} />}
        </SiteDialog>
      )}
      <ScrollRestoration getKey={scrollKey} />
    </>
  )
}
