/** Loose matching between a stack label and the tags stored on a project. */
export function projectUsesSkill(project, skillName) {
  if (!skillName) return false
  const skill = skillName.toLowerCase()
  if (skill.includes('pec') || skill.includes('wiring') || skill.includes('solar')) return false
  if (skill.includes('electrical') || skill.includes('diagnostic')) return false
  if (skill.includes('git')) return true
  if (skill.includes('postman')) return false

  return project.tech.some((tech) => {
    const value = tech.toLowerCase()
    if (value === skill) return true
    if (skill === 'react') return value.includes('react')
    if (skill === 'java') return value === 'java'
    if (skill === 'php') return value === 'php' || value.includes('php')
    return value.includes(skill)
  })
}

export function projectsForSkill(projects, skillName) {
  return projects.filter((project) => projectUsesSkill(project, skillName))
}
