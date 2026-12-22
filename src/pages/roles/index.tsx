import type { AppPage } from 'src/types/page'
import RolesView from 'src/views/roles/RolesView'

const RolesPage: AppPage = () => <RolesView />

RolesPage.permission = 'view-roles'
RolesPage.title = 'Roles y permisos'

export default RolesPage
