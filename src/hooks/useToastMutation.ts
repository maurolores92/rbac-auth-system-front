import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { getErrorMessage } from 'src/services/http'

type Options<TInput, TOutput> = {
  mutationFn: (input: TInput) => Promise<TOutput>
  onSuccess?: (output: TOutput, input: TInput) => unknown
  successMessage?: string
  errorMessage: string
}

/** Mutación que siempre avisa cómo terminó. */
export const useToastMutation = <TInput = void, TOutput = unknown>({
  mutationFn,
  onSuccess,
  successMessage,
  errorMessage
}: Options<TInput, TOutput>) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn,
    onSuccess: async (output, input) => {
      // Cada cambio se refleja también en los totales y en la auditoría.
      await queryClient.invalidateQueries()
      await onSuccess?.(output, input)
      if (successMessage) toast.success(successMessage)
    },
    onError: error => toast.error(getErrorMessage(error, errorMessage))
  })
}
