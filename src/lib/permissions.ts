import type { Permission, PermissionSlug, Role } from 'src/types'

export type PermissionGroup = { name: string; permissions: Permission[] }

export const groupPermissions = (permissions: Permission[]): PermissionGroup[] =>
  [...Map.groupBy(permissions, ({ group }) => group)].map(([name, items]) => ({ name, permissions: items }))

const isView = (slug: PermissionSlug) => slug.startsWith('view-')

/**
 * Marca o desmarca un permiso cuidando que el rol tenga sentido: para editar usuarios hay que poder
 * verlos, así que otorgar cualquier permiso suma el de ver, y quitar el de ver quita todo el grupo.
 */
export const togglePermission = (
  selected: PermissionSlug[],
  slug: PermissionSlug,
  { permissions }: PermissionGroup
): PermissionSlug[] => {
  if (selected.includes(slug)) {
    const removed = isView(slug) ? permissions.map(permission => permission.slug) : [slug]

    return selected.filter(current => !removed.includes(current))
  }
  const view = permissions.find(permission => isView(permission.slug) && permission.grantable)

  return [...new Set([...selected, ...(view ? [view.slug] : []), slug])]
}

/** Marca todos los permisos del grupo que se pueden otorgar o, si ya estaban, los quita. */
export const toggleGroup = (selected: PermissionSlug[], { permissions }: PermissionGroup): PermissionSlug[] => {
  const slugs = permissions.filter(({ grantable }) => grantable).map(({ slug }) => slug)

  return slugs.every(slug => selected.includes(slug))
    ? selected.filter(slug => !slugs.includes(slug))
    : [...new Set([...selected, ...slugs])]
}

const MEMBER_ROLE = 'usuario'

/** Roles que se le pueden dar a alguien: el global de usuario y los del equipo, sin permisos que no tengas. */
export const getAssignableRoles = (roles: Role[], mine: PermissionSlug[] = []) =>
  roles.filter(
    ({ isGlobal, slug, permissions }) =>
      (!isGlobal || slug === MEMBER_ROLE) && permissions.every(permission => mine.includes(permission))
  )
