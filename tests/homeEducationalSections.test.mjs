import assert from 'node:assert/strict'
import test from 'node:test'
import React from 'react'
import { renderToResolvedMarkup } from './helpers/renderResolved.mjs'
import { MemoryRouter } from 'react-router'
import { createServer } from './helpers/routeTestServer.mjs'

const text = (markup) =>
  markup
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

test('Home introduces the product with a short hierarchy, working entry links and honest content status', async () => {
  const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  try {
    const { HomePage } = await vite.ssrLoadModule('/src/pages/HomePage.tsx')
    const markup = await renderToResolvedMarkup(
      React.createElement(MemoryRouter, null, React.createElement(HomePage)),
    )
    const headings = [...markup.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/g)].map((match) => ({
      level: Number(match[1]),
      name: text(match[2]),
    }))
    assert.deepEqual(
      headings.filter(({ level }) => level <= 2),
      [
        { level: 1, name: 'Explore Chemistry in a 3D Lab' },
        { level: 2, name: 'What You Can Do' },
        { level: 2, name: 'How the Website Works' },
      ],
    )
    assert.ok(
      headings.every(({ level }, index) => index === 0 || level <= headings[index - 1].level + 1),
    )
    assert.equal((markup.match(/<section\b/g) ?? []).length, 3)
    assert.match(markup, /Student Journey/)

    const links = [...markup.matchAll(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map(
      (match) => ({ to: match[1], name: text(match[2]) }),
    )
    assert.deepEqual(links, [
      { to: '/experiments/preview/lab', name: 'Try the 3D Lab' },
      { to: '/experiments', name: 'Explore Experiments' },
      { to: '/safety', name: 'Start with Safety' },
    ])

    const steps = markup.match(/<ol\b[^>]*>([\s\S]*?)<\/ol>/)?.[1] ?? ''
    assert.equal((steps.match(/<li\b/g) ?? []).length, 3)
    const stepTitles = [...steps.matchAll(/<h3\b[^>]*>([\s\S]*?)<\/h3>/g)].map((match) =>
      text(match[1]),
    )
    assert.deepEqual(stepTitles, ['Review Lab Safety', 'Choose an Experiment', 'Enter the 3D Lab'])
    const copy = text(markup.replace(/<svg\b[\s\S]*?<\/svg>/g, ''))
    assert.ok(copy.split(/\s+/).length < 200, 'Keep Home copy below 200 words')
    assert.match(copy, /secondary school students/)
    assert.match(copy, /salt-dissolution demo/)
    assert.match(copy, /drafts awaiting teacher review/)
    assert.match(copy, /Planned experiments are marked Coming Soon/)
    assert.doesNotMatch(
      copy,
      /Chemistry in Everyday Life|Why Practical Experiments Matter|Calibrated laboratory tools/,
    )
    assert.doesNotMatch(markup, /[\u0600-\u06FF]/)
    assert.match(
      markup,
      /role="img" aria-label="Illustration of laboratory glassware and solutions"/,
    )
    assert.doesNotMatch(markup, /<canvas\b/)
  } finally {
    await vite.close()
  }
})
