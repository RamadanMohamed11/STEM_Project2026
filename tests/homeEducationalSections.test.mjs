import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'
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
      { to: '/signup', name: 'Create Account' },
      { to: '/safety', name: 'Read Safety Rules' },
      { to: '/grades', name: 'Browse Curriculum' },
      { to: '/experiments', name: 'Explore Experiments' },
      { to: '/experiments/preview/lab', name: 'Launch 3D Lab' },
      { to: '/experiments/exp-salt-water-001/quiz', name: 'Try Practice Quiz' },
    ])

    const steps = markup.match(/<ol\b[^>]*>([\s\S]*?)<\/ol>/)?.[1] ?? ''
    assert.equal((steps.match(/<li\b/g) ?? []).length, 6)
    const stepTitles = [...steps.matchAll(/<h3\b[^>]*>([\s\S]*?)<\/h3>/g)].map((match) =>
      text(match[1]),
    )
    assert.deepEqual(stepTitles, [
      'Create an Account',
      'Learn Laboratory Safety',
      'Choose Grade and Term',
      'Explore Chemistry Experiments',
      'Use the Virtual Laboratory',
      'Test Your Knowledge',
    ])
    for (const description of [
      'Create your student profile and choose your grade.',
      'Review essential protective equipment (PPE)',
      'Official curriculum links are still under review.',
      'Read learning goals, required equipment, and reaction overviews.',
      'Measure liquids, weigh reagents, transfer chemicals, and stir solutions with live feedback.',
      'Practice scores are not official school grades.',
    ])
      assert.ok(text(steps).includes(description))
    assert.match(steps, /Demonstration Data/)
    assert.match(steps, /Draft Practice/)
    const copy = text(markup.replace(/<svg\b[\s\S]*?<\/svg>/g, ''))
    assert.match(copy, /secondary school students/)
    assert.match(copy, /salt-dissolution demo/)
    assert.match(copy, /drafts awaiting teacher review/)
    assert.match(copy, /Planned experiments are marked Coming Soon/)
    assert.doesNotMatch(
      copy,
      /Chemistry in Everyday Life|Why Practical Experiments Matter|Calibrated laboratory tools/,
    )
    assert.doesNotMatch(markup, /[\u0600-\u06FF]/)
    assert.match(markup, /<figure aria-label="3D lab preview"/)
    assert.match(
      markup,
      /alt="The virtual lab bench with a beaker, graduated cylinder, water bottle and digital balance\."/,
    )
    assert.match(markup, /aria-live="polite"/)
    assert.equal((markup.match(/aria-pressed="true"/g) ?? []).length, 1)
    assert.equal((markup.match(/aria-pressed="false"/g) ?? []).length, 2)
    assert.match(markup, /Images from the salt-dissolution demo\./)
    assert.doesNotMatch(markup, /<canvas\b/)

    // All selectable preview assets must be deployable and stay lightweight.
    const { labPreviews } = await vite.ssrLoadModule('/src/features/home/data/labPreviews.ts')
    let totalBytes = 0
    for (const preview of labPreviews) {
      for (const width of [480, 960]) {
        const asset = await readFile(
          new URL(`../public/images/home/lab-preview-${preview.id}-${width}.webp`, import.meta.url),
        )
        assert.equal(asset.toString('ascii', 0, 4), 'RIFF')
        assert.equal(asset.toString('ascii', 8, 12), 'WEBP')
        totalBytes += asset.length
      }
    }
    assert.ok(totalBytes < 150_000, 'Keep all six preview assets below 150 kB combined')
  } finally {
    await vite.close()
  }
})
