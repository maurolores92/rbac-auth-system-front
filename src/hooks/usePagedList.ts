import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import type { Page, PageParams } from 'src/types'

type Options<T, F> = { key: string; fetch: (params: F & PageParams) => Promise<Page<T>>; filters: F }

/** Lista con filtros y páginas resueltos por la API. */
export const usePagedList = <T, F extends object>({ key, fetch, filters: initialFilters }: Options<T, F>) => {
  const [params, setParams] = useState<F & PageParams>({ ...initialFilters, page: 0, pageSize: 10 })
  const { data, error, refetch } = useQuery({
    queryKey: [key, params],
    queryFn: () => fetch(params),
    placeholderData: keepPreviousData
  })

  // Al eliminar lo último de una página se vuelve a la anterior.
  const lastPage = data ? Math.max(0, Math.ceil(data.total / params.pageSize) - 1) : params.page
  if (params.page > lastPage) setParams({ ...params, page: lastPage })

  return {
    rows: data?.items,
    error,
    refetch,
    filters: params as F,
    /** Cambiar un filtro vuelve a la primera página. */
    setFilters: (changes: Partial<F>) => setParams(current => ({ ...current, ...changes, page: 0 })),
    pagination: {
      total: data?.total ?? 0,
      page: params.page,
      pageSize: params.pageSize,
      onPageChange: (page: number) => setParams(current => ({ ...current, page })),
      onPageSizeChange: (pageSize: number) => setParams(current => ({ ...current, pageSize, page: 0 }))
    }
  }
}
