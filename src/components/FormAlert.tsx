import Alert from '@mui/material/Alert'

/** Error general de un formulario. */
const FormAlert = ({ message }: { message?: string }) => (message ? <Alert severity='error'>{message}</Alert> : null)

export default FormAlert
