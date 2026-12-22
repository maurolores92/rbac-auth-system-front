import type { AppPage } from 'src/types/page'
import AuditView from 'src/views/audit/AuditView'

const AuditPage: AppPage = () => <AuditView />

AuditPage.permission = 'view-audit'
AuditPage.title = 'Auditoría'

export default AuditPage
