import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { Helmet } from 'react-helmet-async'
import { useSearchParams } from 'react-router-dom'
import { cardImage, fetchPosts, imageUrl, isConfigured, type PostListItem } from '../lib/sanity'
import { FeaturedPostCard, PostCard } from '../components/PostCard'
import { PostCardSkeleton } from '../components/Skeleton'
import { ArrowDownIcon, CloseIcon, SearchIcon } from '../components/Icons'
import { filterPosts, topicsOf } from '../lib/blog-filters'
import { takeInitialData } from '../lib/initial-data'
import { SITE_URL } from '../lib/base'
import { BRAND, ORGANIZATION } from '../lib/seo'
import contours from '../../../client/public/images/home-v2/cta-topographic.svg?url'

const TITLE = `NRI Tax and Indian Passport Guides for the USA | ${BRAND}`
const DESCRIPTION =
  'Guides for Indians in the U.S. on NRI taxes, FBAR, the India-U.S. tax treaty, Indian passport renewal, and equity and business taxes, by tax experts.'

/** The blog and its articles, newest first, plus Home > Blog breadcrumbs. */
function blogJsonLd(posts: PostListItem[]) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Blog',
        '@id': `${SITE_URL}#blog`,
        name: `${BRAND} Blog`,
        url: SITE_URL,
        description: DESCRIPTION,
        publisher: ORGANIZATION,
        inLanguage: 'en-US',
        blogPost: posts.map((p) => {
          // The same picture as the post's card on this page.
          const image = imageUrl(cardImage(p), 1200, 630)
          return {
            '@type': 'BlogPosting',
            headline: p.title,
            url: `${SITE_URL}/${p.slug}`,
            datePublished: p.publishedAt,
            dateModified: p._updatedAt || p.publishedAt,
            ...(p.author?.name
              ? {
                  // A post credited to the company itself names the organization, not a person.
                  author:
                    p.author.name === BRAND
                      ? { '@type': 'Organization', '@id': ORGANIZATION['@id'], name: BRAND }
                      : { '@type': 'Person', name: p.author.name },
                }
              : {}),
            ...(image ? { image } : {}),
          }
        }),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://lesser.tax/' },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: SITE_URL },
        ],
      },
    ],
  }
}

/** Guides shown in the grid before "Show more", and how many each click adds. */
const PAGE_SIZE = 6
const SIGN_UP = 'https://lesser.tax/app/auth/sign-up?utm_source=blog&utm_medium=blog_list'

function capture(event: string, props: Record<string, unknown>) {
  try {
    ;(window as { posthog?: { capture: (e: string, p?: Record<string, unknown>) => void } }).posthog?.capture(event, props)
  } catch {
    /* analytics must never break the page */
  }
}

// false while React hydrates the prerendered HTML (and on the server), true after.
const noSubscribe = () => () => {}
const useHydrated = () =>
  useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false
  )

const pillButton =
  'inline-flex items-center gap-2 rounded-full border px-[calc(20*var(--fx))] py-2.5 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'
const INK = 'text-[#1d2826]'

export function BlogList() {
  const seeded = useMemo(() => takeInitialData('/'), [])
  const [posts, setPosts] = useState<PostListItem[] | null>(seeded?.posts ?? null)
  const [error, setError] = useState(false)

  useEffect(() => {
    if (seeded?.posts) return
    fetchPosts().then(setPosts).catch(() => setError(true))
  }, [seeded])

  // The filters live in the URL (/blog?q=fbar&topic=tax-planning) so a filtered
  // view can be shared. They are read only after hydration: the prerendered
  // HTML is the unfiltered page (every guide, for crawlers), and the first
  // browser render has to match it.
  const [params, setParams] = useSearchParams()
  const hydrated = useHydrated()

  const topics = useMemo(() => topicsOf(posts ?? []), [posts])
  const query = hydrated ? (params.get('q') ?? '') : ''
  const topicParam = hydrated ? (params.get('topic') ?? '') : ''
  const topic = topics.find((t) => t.slug === topicParam) ?? null
  const filtering = Boolean(query.trim() || topic)

  const results = useMemo(
    () => filterPosts(posts ?? [], { query, topic: topic?.slug ?? '' }),
    [posts, query, topic]
  )
  // Unfiltered, the newest guide is featured on its own and the grid holds the rest.
  const featured = !filtering ? (posts?.[0] ?? null) : null
  const grid = filtering ? results : (posts?.slice(1) ?? [])

  // "Show more" reveals PAGE_SIZE more each click, counted per filter so a new
  // search or topic starts again at the first PAGE_SIZE.
  const filterKey = `${query}|${topic?.slug ?? ''}`
  const [extra, setExtra] = useState({ key: '', count: 0 })
  const shown = PAGE_SIZE + (extra.key === filterKey ? extra.count : 0)

  function setFilter(next: { q?: string; topic?: string }, { replace }: { replace: boolean }) {
    const p = new URLSearchParams(params)
    for (const [key, value] of Object.entries(next)) {
      if (value) p.set(key, value)
      else p.delete(key)
    }
    setParams(p, { replace, preventScrollReset: true })
  }

  function pickTopic(slug: string) {
    setFilter({ topic: slug }, { replace: false })
    if (slug) capture('blog_topic_selected', { topic: slug })
  }

  // What readers search for, and which searches find nothing, shows which
  // guides are missing. Sent once the reader stops typing.
  const resultCount = results.length
  useEffect(() => {
    const q = query.trim()
    if (!q) return
    const timer = window.setTimeout(
      () => capture('blog_search', { query: q, results: resultCount, topic: topic?.slug ?? null }),
      1200
    )
    return () => window.clearTimeout(timer)
  }, [query, topic, resultCount])

  const countLine = filtering
    ? `${resultCount} ${resultCount === 1 ? 'guide' : 'guides'}${query.trim() ? ` for "${query.trim()}"` : ''}${topic ? ` in ${topic.title}` : ''}`
    : `${posts?.length ?? 0} guides, newest first`

  return (
    <main className="w-full pb-[clamp(60px,6.25vw,120px)]">
      <Helmet>
        <title>{TITLE}</title>
        <meta name="description" content={DESCRIPTION} />
        <link rel="canonical" href={SITE_URL} />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESCRIPTION} />
        <meta property="og:url" content={SITE_URL} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content={BRAND} />
        <meta property="og:image" content="https://lesser.tax/og-nri.jpg" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={TITLE} />
        <meta name="twitter:description" content={DESCRIPTION} />
        {posts?.length ? <script type="application/ld+json">{JSON.stringify(blogJsonLd(posts))}</script> : null}
      </Helmet>

      <section className="blog-archive-container pb-[clamp(32px,3.125vw,60px)] pt-[calc(48*var(--fx))] sm:pt-[calc(64*var(--fx))] lg:pt-[clamp(64px,7.292vw,140px)]">
        <p className="text-sm font-extrabold leading-6 text-[#167c6e]">The {BRAND} blog</p>
        <h1
          className="font-parafina mt-[clamp(16px,1.667vw,32px)] max-w-[calc(1100*var(--fx))] text-[clamp(36px,4.167vw,80px)] leading-[1.2] !text-[#1d2826] lg:leading-[1.5]"
        >
          Tax and passport guides <br className="hidden lg:block" />
          for Indians in the U.S.
        </h1>
        <p className={`mt-[clamp(20px,1.667vw,32px)] text-sm font-bold leading-7 sm:text-base sm:leading-8 ${INK}`}>
          Plain-English guides to NRI taxes, FBAR, the India-U.S. tax treaty, Indian passport renewal, and equity and
          business taxes for founders, from the tax team at {BRAND}.
        </p>

        <div className="mt-[clamp(32px,3.125vw,60px)] flex flex-col gap-[calc(20*var(--fx))] lg:flex-row lg:items-center lg:justify-between lg:gap-[calc(32*var(--fx))]">
          {topics.length > 0 ? (
            <div
              role="group"
              aria-label="Filter by topic"
              className="-mx-[calc(20*var(--fx))] flex gap-2 overflow-x-auto px-[calc(20*var(--fx))] py-1 [scrollbar-width:none] sm:-mx-[calc(32*var(--fx))] sm:px-[calc(32*var(--fx))] lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0 lg:py-0"
            >
              {[{ slug: '', title: 'All guides' }, ...topics].map((t) => {
                const active = (topic?.slug ?? '') === t.slug
                return (
                  <button
                    key={t.slug || 'all'}
                    type="button"
                    aria-pressed={active}
                    onClick={() => pickTopic(t.slug)}
                    className={`inline-flex h-[calc(44*var(--fx))] shrink-0 items-center rounded-full px-[calc(20*var(--fx))] text-sm font-bold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:h-[calc(56*var(--fx))] lg:px-[clamp(20px,1.667vw,32px)] lg:text-base ${
                      active ? 'bg-[#07695c] text-white' : 'bg-[#ecfffc] text-[#07695c] hover:bg-[#d9f5ef]'
                    }`}
                  >
                    {t.title}
                  </button>
                )
              })}
            </div>
          ) : (
            <span />
          )}

          <form role="search" className="relative w-full shrink-0 lg:w-[calc(240*var(--fx))]" onSubmit={(e) => e.preventDefault()}>
            <label htmlFor="blog-search" className="sr-only">
              Search the guides
            </label>
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-[#61717d]" />
            <input
              id="blog-search"
              type="search"
              value={query}
              onChange={(e) => setFilter({ q: e.target.value }, { replace: true })}
              placeholder="Search"
              autoComplete="off"
              enterKeyHint="search"
              className="h-[calc(48*var(--fx))] w-full border-b border-[#e5e7eb] bg-transparent pr-[calc(36*var(--fx))] pl-[calc(44*var(--fx))] text-sm font-semibold text-[#1d2826] outline-none transition-colors placeholder:text-[#61717d] focus:border-[#07695c] lg:h-[calc(53*var(--fx))] lg:text-base [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => setFilter({ q: '' }, { replace: true })}
                className="absolute right-0 top-1/2 flex h-[calc(32*var(--fx))] w-[calc(32*var(--fx))] -translate-y-1/2 items-center justify-center rounded-full text-[#6b7280] hover:bg-muted hover:text-foreground"
                aria-label="Clear search"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            )}
          </form>
        </div>
      </section>

      <div className="blog-archive-container">
        {error && (
          <p className="text-muted-foreground">
            {isConfigured
              ? "Couldn't load articles right now. Please refresh in a moment."
              : 'The blog is not connected to Sanity yet: set VITE_SANITY_PROJECT_ID in the deployment environment variables.'}
          </p>
        )}

        {!error && posts?.length === 0 && <p className="text-muted-foreground">New articles coming soon.</p>}

        <h2 className="sr-only" aria-live="polite">
          {countLine}
        </h2>

        {filtering && (
          <div className="mb-[calc(32*var(--fx))] flex flex-wrap items-center justify-between gap-4">
            <p className={`text-base font-bold ${INK}`}>{countLine}</p>
            <button
              type="button"
              onClick={() => setFilter({ q: '', topic: '' }, { replace: false })}
              className={`${pillButton} border-[#d5dcd9] bg-white text-[#1d2826] hover:border-[#0a5c4f]`}
            >
              <CloseIcon className="h-4 w-4" />
              Clear filters
            </button>
          </div>
        )}

        {featured && (
          <section aria-label="Latest guide" className="mb-[clamp(36px,3.125vw,60px)]">
            <FeaturedPostCard post={featured} />
          </section>
        )}

        <section aria-label="Guides">
          {filtering && resultCount === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#d5dcd9] px-[calc(24*var(--fx))] py-[calc(56*var(--fx))] text-center">
              <p className={`text-lg font-semibold ${INK}`}>
                No guides match &ldquo;{query.trim()}&rdquo;{topic ? ` in ${topic.title}` : ''}.
              </p>
              <p className="mx-auto mt-2 max-w-md text-muted-foreground">
                Try a shorter word or another topic, or ask our tax team about your situation.
              </p>
              <div className="mt-[calc(24*var(--fx))] flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setFilter({ q: '', topic: '' }, { replace: false })}
                  className={`${pillButton} border-[#d5dcd9] bg-white text-[#1d2826] hover:border-[#0a5c4f]`}
                >
                  Show all guides
                </button>
                <a href={SIGN_UP} className={`${pillButton} border-[#0a5c4f] bg-[#0a5c4f] text-white hover:bg-[#08493f]`}>
                  Ask a CPA
                </a>
              </div>
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-x-[clamp(24px,3.125vw,60px)] gap-y-[clamp(40px,3.125vw,60px)] sm:grid-cols-2 lg:grid-cols-3">
              {posts === null && !error ? (
                <>
                  <PostCardSkeleton />
                  <PostCardSkeleton />
                  <PostCardSkeleton />
                </>
              ) : (
                grid.map((post, i) => <PostCard key={post._id} post={post} hidden={i >= shown} />)
              )}
            </ul>
          )}

          {grid.length > shown && (
            <div className="mt-[clamp(32px,3.125vw,60px)] flex justify-center">
              <button
                type="button"
                onClick={() => setExtra({ key: filterKey, count: shown })}
                className={`${pillButton} border-[#0a5c4f] bg-white px-[calc(28*var(--fx))] py-3 text-[#0a5c4f] hover:bg-[#e3f7f0]`}
              >
                Show more guides <span className="text-[#6b7280]">({grid.length - shown})</span>
                <ArrowDownIcon className="h-4 w-4" />
              </button>
            </div>
          )}
        </section>

        <section
          aria-labelledby="blog-cta-heading"
          className="relative isolate mt-[clamp(60px,7.292vw,140px)] flex flex-col items-center justify-center overflow-hidden rounded-[calc(32*var(--fx))] bg-[#25312f] px-[clamp(24px,6.25vw,120px)] py-[calc(64*var(--fx))] text-center text-white lg:min-h-[clamp(480px,38.23vw,734px)]"
        >
          <img
            src={contours}
            alt=""
            width={821}
            height={1071}
            loading="lazy"
            aria-hidden="true"
            className="pointer-events-none absolute top-[-13.96%] right-[-3.45%] -z-10 h-full w-auto max-w-none lg:h-[145.7%] lg:w-[48.8%]"
          />
          <h2 id="blog-cta-heading" className="font-parafina text-[clamp(34px,4.167vw,80px)] leading-[1.2] !text-white [text-wrap:balance] lg:leading-[1.5]">
            Have a question a guide can&rsquo;t answer?
          </h2>
          <p className="mt-[calc(20*var(--fx))] self-start text-base font-medium leading-8 sm:text-lg sm:leading-9 lg:text-left">
            A Big Four-trained CPA can look at your own situation: NRI income, FBAR, RSUs, your India tax return or your
            Indian passport renewal.
          </p>
          <div className="mt-[clamp(32px,3.125vw,60px)] flex flex-wrap justify-center gap-[calc(20*var(--fx))]">
            <a
              href={SIGN_UP}
              className="inline-flex h-[calc(52*var(--fx))] items-center gap-2 rounded-full bg-white px-[calc(32*var(--fx))] text-sm font-extrabold text-[#07695c] transition-colors hover:bg-[#ecfffc] lg:px-[calc(40*var(--fx))]"
            >
              Get started <span aria-hidden="true">&rarr;</span>
            </a>
            <a
              href="/nris"
              className="inline-flex h-[calc(52*var(--fx))] items-center gap-2 rounded-full border border-white px-[calc(32*var(--fx))] text-sm font-extrabold text-white transition-colors hover:bg-white/10 lg:px-[calc(40*var(--fx))]"
            >
              See NRI tax services <span aria-hidden="true">&rarr;</span>
            </a>
          </div>
        </section>
      </div>
    </main>
  )
}
