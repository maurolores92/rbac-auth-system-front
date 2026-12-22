import Button from '@mui/material/Button'
import Dialog, { type DialogProps } from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Stack from '@mui/material/Stack'
import type { ReactNode, SubmitEventHandler } from 'react'

type Props = {
  title: string
  maxWidth?: DialogProps['maxWidth']
  loading: boolean
  onSubmit: SubmitEventHandler<HTMLFormElement>
  onClose: () => void
  children: ReactNode
}

/** Ventana con un formulario y sus botones de guardar y cancelar. */
const FormDialog = ({ title, maxWidth = 'sm', loading, onSubmit, onClose, children }: Props) => (
  <Dialog open fullWidth maxWidth={maxWidth} onClose={onClose} aria-labelledby='form-dialog-title'>
    <form noValidate autoComplete='off' onSubmit={onSubmit} style={{ display: 'contents' }}>
      <DialogTitle id='form-dialog-title'>{title}</DialogTitle>
      <DialogContent>
        <Stack spacing={4}>{children}</Stack>
      </DialogContent>
      <DialogActions>
        <Button color='secondary' onClick={onClose}>
          Cancelar
        </Button>
        <Button type='submit' variant='contained' loading={loading}>
          Guardar
        </Button>
      </DialogActions>
    </form>
  </Dialog>
)

export default FormDialog
