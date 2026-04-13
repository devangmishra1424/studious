'use client'

import { useState } from 'react'

interface UseFormSubmitOptions {
  onSuccess?: (data: any) => void
  onError?: (error: Error) => void
}

export function useFormSubmit(options?: UseFormSubmitOptions) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const submit = async (fn: () => Promise<any>) => {
    setLoading(true)
    setError(null)
    setSuccess(false)

    try {
      const data = await fn()
      setSuccess(true)
      setLoading(false)
      options?.onSuccess?.(data)
      return data
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An error occurred'
      setError(message)
      setLoading(false)
      options?.onError?.(err instanceof Error ? err : new Error(message))
      throw err
    }
  }

  const reset = () => {
    setError(null)
    setSuccess(false)
  }

  return { loading, error, success, submit, reset }
}

interface Toast {
  type: 'success' | 'error' | 'info'
  message: string
  duration?: number
}

let toastCallbacks: ((toast: Toast) => void)[] = []

// Direct function to show toast (can be called outside React hooks)
export function showToast(toast: Toast) {
  toastCallbacks.forEach((cb) => cb(toast))
}

export function useToast() {
  const show = (toast: Toast) => {
    showToast(toast)
  }

  return { show }
}

export function subscribe(callback: (toast: Toast) => void) {
  toastCallbacks.push(callback)
  return () => {
    toastCallbacks = toastCallbacks.filter((cb) => cb !== callback)
  }
}
