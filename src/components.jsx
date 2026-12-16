import { useState } from 'react'
import { Link } from 'react-router'
import { ArrowLeft, ChevronDown, CirclePlay, Clock3, SlidersHorizontal } from 'lucide-react'
import { image, number, price } from './content.js'
import { articleLink, courseLink } from './links.js'
import { readLocal, writeLocal } from './interactions.jsx'

export function CourseMeta({ course }) {
  return (
    <div className="course-meta flex flex-wrap gap-x-3 gap-y-1">
      <span><SlidersHorizontal size={15} />{course.level}</span>
      <span><CirclePlay size={15} />{number.format(course.sessions)} جلسه</span>
    </div>
  )
}

export function CoursePrice({ course }) {
  return (
    <div className="course-price">
      {course.original && <del>{price(course.original)}</del>}
      <strong>{number.format(course.price)} <small>تومان</small></strong>
    </div>
  )
}

export function CourseCard({ course }) {
  const discount = course.original && Math.round((1 - course.price / course.original) * 100)

  return (
    <article className="course-card">
      <div className="course-picture">
        <img src={image(course.image)} alt="" loading="lazy" width="272" height="182" />
        {discount && <span className="course-discount">{number.format(discount)}٪ تخفیف</span>}
      </div>
      <div className="course-body">
        <CourseMeta course={course} />
        <h3><Link className="card-trigger" to={courseLink(course)}>{course.title}</Link></h3>
        <div className="course-bottom flex items-center justify-between gap-2">
          <CoursePrice course={course} />
          <span className="icon-button course-link" aria-hidden="true"><ArrowLeft size={19} /></span>
        </div>
      </div>
    </article>
  )
}

export function ArticleMeta({ article, children }) {
  return (
    <p className="journal-meta">
      <span>{children ?? article.category}</span>
      <span><Clock3 size={14} /> {number.format(article.minutes)} دقیقه</span>
    </p>
  )
}

export function ArticleCard({ article, layout = 'tile' }) {
  const compact = layout === 'compact'

  return (
    <article className={`journal-card journal-${layout}`}>
      <img src={image(article.image)} alt={article.alt} loading="lazy" width="276" height="180" />
      <div className="journal-content">
        <ArticleMeta article={article} />
        <h3><Link className="card-trigger" to={articleLink(article)}>{article.title}</Link></h3>
        {!compact && <p className="journal-excerpt">{article.excerpt}</p>}
        <span className="journal-link" aria-hidden="true">
          {!compact && 'خواندن مقاله'} <ArrowLeft size={17} />
        </span>
      </div>
    </article>
  )
}

export function FaqList({ questions, name, firstOpen = false }) {
  return (
    <div className="faq-list">
      {questions.map(([question, answer], index) => (
        <details className="faq" name={name} key={question} open={firstOpen && index === 0}>
          <summary>{question}<ChevronDown size={18} /></summary>
          <p>{answer}</p>
        </details>
      ))}
    </div>
  )
}

export function FeedbackForm({ heading: Heading = 'h3' }) {
  const [status, setStatus] = useState('')

  function sendFeedback(event) {
    event.preventDefault()
    const form = event.currentTarget
    const fields = new FormData(form)
    const name = fields.get('name').trim()
    const message = fields.get('message').trim()

    if (!name || !message) {
      setStatus('نام و متن پیام را وارد کنید.')
      return
    }

    if (writeLocal('feedback', [...readLocal('feedback', []), { name, message }])) {
      form.reset()
      setStatus('پیام شما در همین دستگاه ذخیره شد.')
    } else {
      setStatus('ذخیرهٔ پیام ممکن نشد. تنظیمات ذخیره‌سازی مرورگر را بررسی کنید.')
    }
  }

  return (
    <form className="feedback-form" id="feedback" aria-labelledby="feedback-title" onSubmit={sendFeedback}>
      <Heading id="feedback-title">سوال یا نظری داری؟</Heading>
      <div className="form-fields">
        <label htmlFor="feedback-name">نام و نام خانوادگی</label>
        <input id="feedback-name" name="name" autoComplete="name" maxLength="80" required />
        <label htmlFor="feedback-message">پیام شما</label>
        <textarea id="feedback-message" name="message" rows="3" maxLength="2000" required />
      </div>
      <div className="feedback-actions">
        <button className="button button-copper">ثبت پیام <ArrowLeft size={17} /></button>
        <p className="form-status" role="status">{status}</p>
      </div>
    </form>
  )
}
