import { PROFILE, PROJECTS, STACK, STACK_GROUPS, TIMELINE, CREDENTIALS, LIVE_PROJECTS } from '../data/content.js'

export const FEATURED_ATS = PROJECTS.filter((project) => project.featured)

/** Plain-text CV, shaped for ATS parsers that read copy-pasted text. */
export function buildAtsText() {
  const lines = []

  lines.push(PROFILE.name.toUpperCase())
  lines.push(PROFILE.role)
  lines.push(`${PROFILE.locationShort} | ${PROFILE.emailAddress} | ${PROFILE.phone}`)
  lines.push(PROFILE.github)
  lines.push('')

  lines.push('PROFESSIONAL SUMMARY')
  lines.push(PROFILE.bio)
  lines.push('')

  lines.push('TECHNICAL SKILLS')
  STACK_GROUPS.forEach((group) => {
    const names = STACK.filter((skill) => skill.group === group).map((skill) => skill.name)
    lines.push(`${group}: ${names.join(', ')}`)
  })
  lines.push('')

  lines.push('LIVE DEPLOYMENTS')
  LIVE_PROJECTS.forEach((project) => {
    lines.push(`${project.title} | ${project.deployHost} | ${project.live}`)
    if (project.impact) lines.push(`- ${project.impact}`)
  })
  lines.push('')

  lines.push('EXPERIENCE')
  TIMELINE.filter((item) => item.kind === 'work').forEach((item) => {
    lines.push(`${item.title} | ${item.org} | ${item.period}`)
    item.duties.forEach((duty) => lines.push(`- ${duty}`))
    lines.push('')
  })

  lines.push('LIVE & SELECTED PROJECTS')
  FEATURED_ATS.forEach((project) => {
    lines.push(`${project.title} | ${project.tech.join(', ')} | ${project.year}`)
    if (project.impact) lines.push(`- ${project.impact}`)
    project.features.slice(0, 3).forEach((feature) => lines.push(`- ${feature}`))
    lines.push('')
  })

  lines.push('EDUCATION & CERTIFICATIONS')
  CREDENTIALS.forEach((item) => {
    lines.push(`${item.title} | ${item.detail}`)
  })

  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim()
}
