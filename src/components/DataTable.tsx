import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Skeleton from '@mui/material/Skeleton'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TablePagination from '@mui/material/TablePagination'
import TableRow from '@mui/material/TableRow'
import type { ReactNode } from 'react'

export type TableColumn<T> = { header: string; render: (row: T) => ReactNode; align?: 'right' }

export type Pagination = {
  total: number
  page: number
  pageSize: number
  onPageChange: (page: number) => void
  onPageSizeChange: (pageSize: number) => void
}

type Props<T> = {
  label: string
  /** `undefined` mientras carga. */
  rows?: T[]
  columns: TableColumn<T>[]
  emptyText: string
  filters?: ReactNode
  pagination: Pagination
}

const PAGE_ACTIONS = {
  first: 'Primera página',
  previous: 'Página anterior',
  next: 'Página siguiente',
  last: 'Última página'
}

const DataTable = <T extends { id: number }>({ label, rows, columns, emptyText, filters, pagination }: Props<T>) => (
  <Card>
    {filters && <Box sx={{ p: 5, display: 'flex', flexWrap: 'wrap', gap: 4 }}>{filters}</Box>}
    <TableContainer>
      <Table aria-label={label} aria-busy={!rows}>
        <TableHead>
          <TableRow>
            {columns.map(({ header, align }) => (
              <TableCell key={header} align={align}>
                {header}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows?.map(row => (
            <TableRow key={row.id} hover>
              {columns.map(({ header, render, align }) => (
                <TableCell key={header} align={align}>
                  {render(row)}
                </TableCell>
              ))}
            </TableRow>
          ))}
          {!rows?.length && (
            <TableRow>
              <TableCell colSpan={columns.length} align='center' sx={{ py: 8 }}>
                {rows ? emptyText : <Skeleton height={48} />}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableContainer>
    <TablePagination
      component='div'
      count={pagination.total}
      page={pagination.page}
      rowsPerPage={pagination.pageSize}
      rowsPerPageOptions={[10, 25, 50]}
      labelRowsPerPage='Filas'
      labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count}`}
      getItemAriaLabel={action => PAGE_ACTIONS[action]}
      onPageChange={(_event, page) => pagination.onPageChange(page)}
      onRowsPerPageChange={event => pagination.onPageSizeChange(Number(event.target.value))}
    />
  </Card>
)

export default DataTable
