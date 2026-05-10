const CORS_PROXY = 'https://api.rss2json.com/v1/api.json?rss_url='

const RSS_FEEDS = [
  {
    name: 'ForexFactory',
    url: 'https://www.forexfactory.com/rss',
    category: 'Forex',
  },
  {
    name: 'Investing.com',
    url: 'https://www.investing.com/rss/news.rss',
    category: 'Markets',
  },
  {
    name: 'CoinDesk',
    url: 'https://www.coindesk.com/arc/outboundfeeds/rss/?outputType=xml',
    category: 'Crypto',
  },
  {
    name: 'Yahoo Finance',
    url: 'https://finance.yahoo.com/news/rssindex',
    category: 'Stocks',
  },
  {
    name: 'CNBC',
    url: 'https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=10000664',
    category: 'Economy',
  }
]

function parseRSSItems(items, sourceName, category) {
  const result = []

  items.forEach((entry) => {
    const title = entry.title?.trim() || ''
    const link = entry.link?.trim() || ''
    const pubDate = entry.pubDate?.trim() || ''
    const description = (entry.description || entry.content || '').trim()

    if (title) {
      result.push({
        id: `${sourceName}-${title.slice(0, 30)}`,
        title,
        link,
        pubDate: pubDate ? new Date(pubDate.replace(/-/g, '/')) : new Date(),
        description: stripHtml(description).slice(0, 160),
        source: sourceName,
        category,
      })
    }
  })

  return result
}

function stripHtml(html) {
  const tmp = document.createElement('div')
  tmp.innerHTML = html
  return tmp.textContent || tmp.innerText || ''
}

function timeAgo(date) {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000)
  if (seconds < 60) return 'Just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

export async function fetchMarketNews() {
  const allItems = []

  const fetches = RSS_FEEDS.map(async (feed) => {
    try {
      const response = await fetch(`${CORS_PROXY}${encodeURIComponent(feed.url)}`, {
        signal: AbortSignal.timeout(8000),
      })
      if (!response.ok) return []
      const data = await response.json()
      if (!data.items) return []
      return parseRSSItems(data.items, feed.name, feed.category)
    } catch {
      return []
    }
  })

  const results = await Promise.allSettled(fetches)
  results.forEach((result) => {
    if (result.status === 'fulfilled') allItems.push(...result.value)
  })

  if (allItems.length === 0) {
    return []
  }

  allItems.sort((a, b) => b.pubDate - a.pubDate)

  return allItems.slice(0, 20).map((item) => ({
    ...item,
    timeAgo: timeAgo(item.pubDate),
  }))
}


