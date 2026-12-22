import type { AppPage } from 'src/types/page'
import TeamsView from 'src/views/teams/TeamsView'

const TeamsPage: AppPage = () => <TeamsView />

TeamsPage.permission = 'view-teams'
TeamsPage.title = 'Equipos'

export default TeamsPage
